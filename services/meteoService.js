/**
 * Department of Meteorology, Sri Lanka — Live Warnings Service
 *
 * Primary Live Source: Official CAP/RSS Feeds (no API key required)
 *   - English: https://was.meteo.gov.lk/cap/en/rss.xml
 *   - Sinhala: https://was.meteo.gov.lk/cap/si/rss.xml
 *   - Tamil:   https://was.meteo.gov.lk/cap/ta/rss.xml
 *
 * Optional Fallback: Official Weather Advisory REST API (when METEO_API_KEY is configured)
 *   - GET https://was.meteo.gov.lk/api/warnings?lang={en|si|ta}
 *
 * Never exposes METEO_API_KEY to browser clients and never falls back to demo warnings.
 */
const { parseCapRssXml, parseCapAlertXml, isExpired, parseDateIso } = require('./capRssParser');

const CAP_RSS_FEEDS = {
  en: 'https://was.meteo.gov.lk/cap/en/rss.xml',
  si: 'https://was.meteo.gov.lk/cap/si/rss.xml',
  ta: 'https://was.meteo.gov.lk/cap/ta/rss.xml'
};

const METEO_API_BASE = 'https://was.meteo.gov.lk/api';
const OFFICIAL_WARNINGS_PAGE = 'https://meteo.gov.lk/warnings';
const OFFICIAL_SOURCE_NAME = 'Department of Meteorology, Sri Lanka';
const SUPPORTED_LANGS = new Set(['en', 'si', 'ta']);
const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_CAP_DETAIL_FETCHES = 6;

const liveCache = new Map();
const inFlightRequests = new Map();

function normalizeLang(lang) {
  const candidate = String(lang || 'si').toLowerCase().trim();
  return SUPPORTED_LANGS.has(candidate) ? candidate : 'si';
}

function getOfficialFeedUrl(lang) {
  return CAP_RSS_FEEDS[normalizeLang(lang)] || CAP_RSS_FEEDS.si;
}

function isAllowedCapUrl(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') return false;
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'https:' && parsed.hostname === 'was.meteo.gov.lk' && parsed.pathname.startsWith('/cap/');
  } catch (_) {
    return false;
  }
}

function normalizeAreas(raw) {
  const source = raw.districts || raw.areas || raw.affected_areas || raw.divisions || [];
  if (Array.isArray(source)) {
    return source
      .map((item) => (typeof item === 'string' ? item : item && (item.name || item.district || item.title)))
      .filter(Boolean);
  }
  if (typeof source === 'string' && source.trim()) {
    return source.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function normalizeApiWarningItem(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const title = raw.title || raw.name || raw.warning_label || raw.headline || null;
  const description = raw.description || raw.summary || raw.details || raw.message || null;
  if (!title && !description) return null;

  return {
    id: raw.id || null,
    title: title ? String(title) : null,
    description: description ? String(description) : null,
    severity: raw.severity ? String(raw.severity) : (raw.level ? String(raw.level) : null),
    urgency: raw.urgency ? String(raw.urgency) : null,
    level: raw.warning_label ? String(raw.warning_label) : (raw.level ? String(raw.level) : null),
    issuedTime: parseDateIso(raw.issued_at || raw.issuedTime || raw.published_at || raw.created_at),
    effectiveTime: parseDateIso(raw.valid_from || raw.validFrom || raw.start_time),
    expiryTime: parseDateIso(raw.valid_until || raw.valid_to || raw.validUntil || raw.expires_at || raw.end_time),
    affectedAreas: normalizeAreas(raw),
    recommendedAction: raw.recommended_action || raw.action || raw.advice || raw.instructions || null,
    officialLink: OFFICIAL_WARNINGS_PAGE,
    source: OFFICIAL_SOURCE_NAME,
    sourceUrl: OFFICIAL_WARNINGS_PAGE
  };
}

function extractWarningsArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.warnings)) return payload.warnings;
    if (Array.isArray(payload.data)) return payload.data;
    if (Array.isArray(payload.results)) return payload.results;
  }
  return null;
}

function unavailableResult(reason, { httpStatus = null, lang = 'si', feedUrl = null } = {}) {
  return {
    ok: false,
    status: 'DATA_UNAVAILABLE',
    isLive: false,
    lang,
    reason,
    upstreamStatus: httpStatus,
    message: 'Official warning data is temporarily unavailable.',
    lastUpdated: new Date().toISOString(),
    source: {
      name: OFFICIAL_SOURCE_NAME,
      url: OFFICIAL_WARNINGS_PAGE,
      feedUrl: feedUrl || getOfficialFeedUrl(lang)
    },
    officialFallbackUrl: OFFICIAL_WARNINGS_PAGE,
    count: 0,
    warnings: []
  };
}

async function fetchWithTimeout(fetchFn, url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function enrichRssItemWithCap(item, lang, fetchFn, timeoutMs) {
  if (!item.link || !isAllowedCapUrl(item.link)) {
    return item;
  }

  try {
    const res = await fetchWithTimeout(
      fetchFn,
      item.link,
      { method: 'GET', headers: { Accept: 'application/cap+xml, application/xml, text/xml' } },
      Math.min(timeoutMs, 5000)
    );
    if (!res.ok) return item;
    const capXml = await res.text();
    const cap = parseCapAlertXml(capXml, lang);
    if (!cap) return item;
    if (cap.ignored) return null;

    return {
      id: cap.id || item.id,
      title: cap.title || item.title,
      description: cap.description || item.description,
      severity: cap.severity || item.severity,
      urgency: cap.urgency || item.urgency,
      level: cap.severity || item.severity,
      issuedTime: cap.issuedTime || item.issuedTime,
      effectiveTime: cap.effectiveTime || item.effectiveTime,
      expiryTime: cap.expiryTime || item.expiryTime,
      affectedAreas: cap.affectedAreas && cap.affectedAreas.length ? cap.affectedAreas : item.affectedAreas,
      recommendedAction: cap.recommendedAction || item.recommendedAction,
      officialLink: cap.officialLink || item.link,
      link: item.link
    };
  } catch (_) {
    return item;
  }
}

function deduplicateAndFilterWarnings(items, nowMs) {
  const seen = new Set();
  const clean = [];

  for (const item of items) {
    if (!item) continue;
    if (!item.title && !item.description) continue;
    if (isExpired(item.expiryTime, nowMs)) continue;

    const dedupeKey = String(
      item.id ||
      item.link ||
      `${(item.title || '').toLowerCase()}|${item.effectiveTime || item.issuedTime || ''}`
    ).trim();

    if (dedupeKey && seen.has(dedupeKey)) continue;
    if (dedupeKey) seen.add(dedupeKey);

    clean.push({
      id: item.id || null,
      title: item.title || null,
      description: item.description || null,
      severity: item.severity || null,
      urgency: item.urgency || null,
      level: item.level || item.severity || null,
      issuedTime: item.issuedTime || null,
      effectiveTime: item.effectiveTime || null,
      expiryTime: item.expiryTime || null,
      affectedAreas: Array.isArray(item.affectedAreas) ? item.affectedAreas : [],
      recommendedAction: item.recommendedAction || null,
      officialLink: item.officialLink || item.link || OFFICIAL_WARNINGS_PAGE,
      source: OFFICIAL_SOURCE_NAME,
      sourceUrl: OFFICIAL_WARNINGS_PAGE
    });
  }

  return clean;
}

async function fetchFromCapRss(lang, options = {}) {
  const feedUrl = options.feedUrl || getOfficialFeedUrl(lang);
  const fetchFn = options.fetchImpl || globalThis.fetch;
  const timeoutMs = Number(options.timeoutMs) || DEFAULT_TIMEOUT_MS;
  const nowMs = options.now instanceof Date ? options.now.getTime() : (typeof options.now === 'number' ? options.now : Date.now());
  const fetchCapDetails = options.fetchCapDetails !== false;

  if (typeof fetchFn !== 'function') {
    return unavailableResult('FETCH_UNAVAILABLE', { lang, feedUrl });
  }

  try {
    const response = await fetchWithTimeout(
      fetchFn,
      feedUrl,
      {
        method: 'GET',
        headers: {
          Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
          'User-Agent': 'AtoZ-Fisher/2.0'
        }
      },
      timeoutMs
    );

    if (response.status === 429) {
      return unavailableResult('RATE_LIMITED', { httpStatus: 429, lang, feedUrl });
    }
    if (response.status >= 500) {
      return unavailableResult('UPSTREAM_ERROR', { httpStatus: response.status, lang, feedUrl });
    }
    if (!response.ok) {
      return unavailableResult('HTTP_ERROR', { httpStatus: response.status, lang, feedUrl });
    }

    const xml = await response.text();
    let parsed;
    try {
      parsed = parseCapRssXml(xml);
    } catch (_) {
      return unavailableResult('INVALID_XML', { httpStatus: response.status, lang, feedUrl });
    }

    let items = parsed.items;
    if (fetchCapDetails && items.length > 0) {
      const head = items.slice(0, MAX_CAP_DETAIL_FETCHES);
      const tail = items.slice(MAX_CAP_DETAIL_FETCHES);
      const enrichedHead = await Promise.all(
        head.map((item) => enrichRssItemWithCap(item, lang, fetchFn, timeoutMs))
      );
      items = [...enrichedHead, ...tail];
    }

    const warnings = deduplicateAndFilterWarnings(items, nowMs);
    const lastUpdated =
      parsed.channel.pubDate ||
      (warnings[0] && warnings[0].issuedTime) ||
      new Date(nowMs).toISOString();

    return {
      ok: true,
      status: 'LIVE_OFFICIAL_DATA',
      isLive: true,
      lang,
      reason: null,
      upstreamStatus: response.status,
      feedType: 'CAP_RSS',
      lastUpdated,
      source: {
        name: OFFICIAL_SOURCE_NAME,
        url: OFFICIAL_WARNINGS_PAGE,
        feedUrl
      },
      officialFallbackUrl: OFFICIAL_WARNINGS_PAGE,
      count: warnings.length,
      warnings
    };
  } catch (err) {
    if (err && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
      return unavailableResult('TIMEOUT', { lang, feedUrl });
    }
    return unavailableResult('UPSTREAM_UNAVAILABLE', { lang, feedUrl });
  }
}

async function fetchFromPhase2ApiFallback(lang, options = {}) {
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.METEO_API_KEY;
  if (!apiKey || !String(apiKey).trim()) {
    return null;
  }

  const baseUrl = options.baseUrl || METEO_API_BASE;
  const fetchFn = options.fetchImpl || globalThis.fetch;
  const timeoutMs = Number(options.timeoutMs) || DEFAULT_TIMEOUT_MS;
  const nowMs = options.now instanceof Date ? options.now.getTime() : (typeof options.now === 'number' ? options.now : Date.now());

  if (typeof fetchFn !== 'function') return null;

  try {
    const url = `${baseUrl}/warnings?lang=${encodeURIComponent(lang)}`;
    const response = await fetchWithTimeout(
      fetchFn,
      url,
      {
        method: 'GET',
        headers: {
          'X-API-Key': String(apiKey).trim(),
          Accept: 'application/json'
        }
      },
      timeoutMs
    );

    if (!response.ok) return null;
    const payload = await response.json();
    const rawList = extractWarningsArray(payload);
    if (!rawList) return null;

    const normalized = rawList.map(normalizeApiWarningItem).filter(Boolean);
    const warnings = deduplicateAndFilterWarnings(normalized, nowMs);

    return {
      ok: true,
      status: 'LIVE_OFFICIAL_DATA',
      isLive: true,
      lang,
      reason: null,
      upstreamStatus: response.status,
      feedType: 'OFFICIAL_API_FALLBACK',
      lastUpdated: (warnings[0] && warnings[0].issuedTime) || new Date(nowMs).toISOString(),
      source: {
        name: OFFICIAL_SOURCE_NAME,
        url: OFFICIAL_WARNINGS_PAGE,
        feedUrl: getOfficialFeedUrl(lang)
      },
      officialFallbackUrl: OFFICIAL_WARNINGS_PAGE,
      count: warnings.length,
      warnings
    };
  } catch (_) {
    return null;
  }
}

async function getLiveWarnings(langInput, options = {}) {
  const lang = normalizeLang(langInput);
  const useCache = options.useCache !== false && !options.fetchImpl && !options.feedUrl;
  const cacheTtlMs = Number(options.cacheTtlMs) || DEFAULT_CACHE_TTL_MS;

  if (useCache) {
    const cached = liveCache.get(lang);
    if (cached && cached.expiresAt > Date.now()) {
      return { ...cached.data, cached: true };
    }
    if (inFlightRequests.has(lang)) {
      return inFlightRequests.get(lang);
    }
  }

  const runFetch = async () => {
    const rssResult = await fetchFromCapRss(lang, options);
    if (rssResult.ok) {
      if (useCache) {
        liveCache.set(lang, {
          data: rssResult,
          expiresAt: Date.now() + cacheTtlMs
        });
      }
      return rssResult;
    }

    // Optional fallback to Phase 2 authenticated API only if METEO_API_KEY is configured
    const apiFallback = await fetchFromPhase2ApiFallback(lang, options);
    if (apiFallback && apiFallback.ok) {
      if (useCache) {
        liveCache.set(lang, {
          data: apiFallback,
          expiresAt: Date.now() + cacheTtlMs
        });
      }
      return apiFallback;
    }

    return rssResult;
  };

  if (!useCache) {
    return runFetch();
  }

  const promise = runFetch().finally(() => {
    inFlightRequests.delete(lang);
  });
  inFlightRequests.set(lang, promise);
  return promise;
}

function clearLiveWarningsCache() {
  liveCache.clear();
  inFlightRequests.clear();
}

module.exports = {
  getLiveWarnings,
  clearLiveWarningsCache,
  normalizeLang,
  getOfficialFeedUrl,
  CAP_RSS_FEEDS,
  METEO_API_BASE,
  OFFICIAL_WARNINGS_PAGE,
  OFFICIAL_SOURCE_NAME
};
