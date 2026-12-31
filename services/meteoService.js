/**
 * Department of Meteorology, Sri Lanka — Live Warnings Service (Phase 2)
 *
 * Calls official Weather Advisory System API:
 *   GET https://was.meteo.gov.lk/api/warnings?lang={en|si|ta}
 *   Header: X-API-Key: process.env.METEO_API_KEY
 *
 * Never exposes METEO_API_KEY to clients and never throws uncaught errors
 * if upstream is unavailable, timed out, rate-limited, or malformed.
 */

const METEO_API_BASE = 'https://was.meteo.gov.lk/api';
const OFFICIAL_WARNINGS_PAGE = 'https://meteo.gov.lk/warnings';
const OFFICIAL_SOURCE_NAME = 'Department of Meteorology, Sri Lanka';
const SUPPORTED_LANGS = new Set(['en', 'si', 'ta']);
const DEFAULT_TIMEOUT_MS = 8000;

function normalizeLang(lang) {
  const candidate = String(lang || 'si').toLowerCase().trim();
  return SUPPORTED_LANGS.has(candidate) ? candidate : 'si';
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

function normalizeWarningItem(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const title = raw.title || raw.name || raw.warning_label || raw.headline || 'Weather Advisory';
  const level = raw.level || raw.severity || raw.alert_level || raw.warning_label || 'Advisory';
  const issuedTime = raw.issued_at || raw.issuedTime || raw.published_at || raw.created_at || null;
  const validFrom = raw.valid_from || raw.validFrom || raw.start_time || null;
  const validUntil = raw.valid_until || raw.valid_to || raw.validUntil || raw.expires_at || raw.end_time || null;
  const description = raw.description || raw.summary || raw.details || raw.message || '';
  const affectedAreas = normalizeAreas(raw);
  const marineInfo =
    raw.marine_warning ||
    raw.sea_warning ||
    raw.marine_info ||
    raw.matrix_text ||
    (raw.impact ? `Impact: ${raw.impact}${raw.likelihood ? ` • Likelihood: ${raw.likelihood}` : ''}` : null);
  const recommendedAction =
    raw.recommended_action ||
    raw.action ||
    raw.advice ||
    raw.instructions ||
    raw.warning_label ||
    null;

  return {
    id: raw.id || null,
    title: String(title),
    level: String(level),
    warningLabel: raw.warning_label ? String(raw.warning_label) : String(level),
    issuedTime,
    validFrom,
    validUntil,
    description: String(description),
    affectedAreas,
    marineInfo: marineInfo ? String(marineInfo) : null,
    recommendedAction: recommendedAction ? String(recommendedAction) : null,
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

function unavailableResult(reason, { httpStatus = null, lang = 'si', message = null } = {}) {
  return {
    ok: false,
    status: 'DATA_UNAVAILABLE',
    isLive: false,
    lang,
    reason,
    upstreamStatus: httpStatus,
    message: message || 'Live official warning data is temporarily unavailable.',
    lastUpdated: new Date().toISOString(),
    source: {
      name: OFFICIAL_SOURCE_NAME,
      url: OFFICIAL_WARNINGS_PAGE
    },
    officialFallbackUrl: OFFICIAL_WARNINGS_PAGE,
    count: 0,
    warnings: []
  };
}

async function getLiveWarnings(langInput, options = {}) {
  const lang = normalizeLang(langInput);
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.METEO_API_KEY;
  const baseUrl = options.baseUrl || METEO_API_BASE;
  const fetchFn = options.fetchImpl || globalThis.fetch;
  const timeoutMs = Number(options.timeoutMs) || DEFAULT_TIMEOUT_MS;

  if (!apiKey || !String(apiKey).trim()) {
    return unavailableResult('API_KEY_MISSING', { lang });
  }

  if (typeof fetchFn !== 'function') {
    return unavailableResult('FETCH_UNAVAILABLE', { lang });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `${baseUrl}/warnings?lang=${encodeURIComponent(lang)}`;
    const response = await fetchFn(url, {
      method: 'GET',
      headers: {
        'X-API-Key': String(apiKey).trim(),
        Accept: 'application/json'
      },
      signal: controller.signal
    });

    if (response.status === 401 || response.status === 403) {
      return unavailableResult('UNAUTHORIZED', { httpStatus: response.status, lang });
    }
    if (response.status === 429) {
      return unavailableResult('RATE_LIMITED', { httpStatus: 429, lang });
    }
    if (response.status >= 500) {
      return unavailableResult('UPSTREAM_ERROR', { httpStatus: response.status, lang });
    }
    if (!response.ok) {
      return unavailableResult('HTTP_ERROR', { httpStatus: response.status, lang });
    }

    let payload;
    try {
      payload = await response.json();
    } catch (_) {
      return unavailableResult('MALFORMED_RESPONSE', { httpStatus: response.status, lang });
    }

    const rawList = extractWarningsArray(payload);
    if (!rawList) {
      return unavailableResult('MALFORMED_RESPONSE', { httpStatus: response.status, lang });
    }

    const warnings = rawList.map(normalizeWarningItem).filter(Boolean);
    const issuedTimes = warnings.map((w) => w.issuedTime).filter(Boolean);

    return {
      ok: true,
      status: 'LIVE_OFFICIAL_DATA',
      isLive: true,
      lang,
      reason: null,
      upstreamStatus: response.status,
      lastUpdated: issuedTimes[0] || new Date().toISOString(),
      source: {
        name: OFFICIAL_SOURCE_NAME,
        url: OFFICIAL_WARNINGS_PAGE
      },
      officialFallbackUrl: OFFICIAL_WARNINGS_PAGE,
      count: warnings.length,
      warnings
    };
  } catch (err) {
    if (err && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
      return unavailableResult('TIMEOUT', { lang });
    }
    return unavailableResult('UPSTREAM_UNAVAILABLE', { lang });
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  getLiveWarnings,
  normalizeLang,
  METEO_API_BASE,
  OFFICIAL_WARNINGS_PAGE,
  OFFICIAL_SOURCE_NAME
};
