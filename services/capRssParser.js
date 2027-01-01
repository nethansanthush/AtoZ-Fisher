/**
 * Zero-dependency RSS 2.0 & CAP 1.2 XML Parser for
 * Sri Lanka Department of Meteorology Weather Advisory System (WAS) feeds.
 */

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' '
};

function decodeXmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#([0-9]+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&([a-zA-Z]+);/g, (full, name) => (NAMED_ENTITIES[name] !== undefined ? NAMED_ENTITIES[name] : full));
}

function stripTags(str) {
  return decodeXmlEntities(String(str || ''))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractTagText(xml, tagNames) {
  const names = Array.isArray(tagNames) ? tagNames : [tagNames];
  for (const name of names) {
    const safe = escapeRegExp(name);
    const re = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${safe}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[a-zA-Z0-9_-]+:)?${safe}>`, 'i');
    const m = xml.match(re);
    if (m && m[1] !== undefined) {
      const val = stripTags(m[1]);
      if (val) return val;
    }
  }
  return null;
}

function extractAllTagTexts(xml, tagName) {
  const safe = escapeRegExp(tagName);
  const re = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${safe}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[a-zA-Z0-9_-]+:)?${safe}>`, 'gi');
  const results = [];
  let match;
  while ((match = re.exec(xml)) !== null) {
    const val = stripTags(match[1]);
    if (val) results.push(val);
  }
  return results;
}

function extractBlocks(xml, tagName) {
  const safe = escapeRegExp(tagName);
  const re = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${safe}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[a-zA-Z0-9_-]+:)?${safe}>`, 'gi');
  const blocks = [];
  let match;
  while ((match = re.exec(xml)) !== null) {
    blocks.push(match[1]);
  }
  return blocks;
}

function hasMalformedTagBalance(xml) {
  const trimmed = String(xml || '').trim();
  if (!trimmed || !trimmed.startsWith('<')) return true;

  const hasRssOpen = /<rss[\s>]/i.test(trimmed);
  const hasRssClose = /<\/rss\s*>/i.test(trimmed);
  const hasChannelOpen = /<channel[\s>]/i.test(trimmed);
  const hasChannelClose = /<\/channel\s*>/i.test(trimmed);

  if (!hasRssOpen || !hasRssClose || !hasChannelOpen || !hasChannelClose) {
    return true;
  }

  // Detect unclosed <item> tags indicating truncated XML
  const itemOpenCount = (trimmed.match(/<item(?:\s[^>]*)?>/gi) || []).length;
  const itemCloseCount = (trimmed.match(/<\/item\s*>/gi) || []).length;
  if (itemOpenCount !== itemCloseCount) {
    return true;
  }

  return false;
}

function parseDateIso(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function isExpired(expiresIso, nowMs) {
  if (!expiresIso) return false;
  const expMs = Date.parse(expiresIso);
  if (Number.isNaN(expMs)) return false;
  return expMs <= nowMs;
}

/**
 * Parse a CAP 1.2 <alert> XML document for a specific language (or first <info>).
 */
function parseCapAlertXml(xml, preferredLang = 'en') {
  if (!xml || typeof xml !== 'string') return null;
  if (!/<(?:[a-zA-Z0-9_-]+:)?alert(?:\s|>)/i.test(xml)) return null;

  const sent = parseDateIso(extractTagText(xml, 'sent'));
  const identifier = extractTagText(xml, 'identifier');
  const status = extractTagText(xml, 'status');
  const msgType = extractTagText(xml, 'msgType');

  // Ignore non-actual test/draft alerts if status explicitly says Test/Draft
  if (status && /^(test|draft)$/i.test(status)) {
    return { ignored: true };
  }

  const infoBlocks = extractBlocks(xml, 'info');
  if (!infoBlocks.length) return null;

  let chosen = infoBlocks[0];
  if (preferredLang) {
    const langMatch = infoBlocks.find((blk) => {
      const l = extractTagText(blk, 'language');
      return l && l.toLowerCase().startsWith(preferredLang.toLowerCase());
    });
    if (langMatch) chosen = langMatch;
  }

  const areas = extractAllTagTexts(chosen, 'areaDesc');
  return {
    id: identifier,
    msgType,
    title: extractTagText(chosen, ['headline', 'event']),
    description: extractTagText(chosen, 'description'),
    recommendedAction: extractTagText(chosen, 'instruction'),
    severity: extractTagText(chosen, 'severity'),
    urgency: extractTagText(chosen, 'urgency'),
    certainty: extractTagText(chosen, 'certainty'),
    issuedTime: sent,
    effectiveTime: parseDateIso(extractTagText(chosen, ['effective', 'onset'])),
    expiryTime: parseDateIso(extractTagText(chosen, 'expires')),
    affectedAreas: [...new Set(areas)],
    officialLink: extractTagText(chosen, 'web')
  };
}

/**
 * Parse an RSS 2.0 CAP feed XML string into channel metadata and raw items.
 * Throws Error('MALFORMED_XML') on invalid or truncated RSS XML.
 */
function parseCapRssXml(xml) {
  if (typeof xml !== 'string' || hasMalformedTagBalance(xml)) {
    throw new Error('MALFORMED_XML');
  }

  const channelBlocks = extractBlocks(xml, 'channel');
  if (!channelBlocks.length) {
    throw new Error('MALFORMED_XML');
  }

  const channelXml = channelBlocks[0];
  const channelWithoutItems = channelXml.replace(/<item(?:\s[^>]*)?>[\s\S]*?<\/item\s*>/gi, '');

  const channel = {
    title: extractTagText(channelWithoutItems, 'title'),
    link: extractTagText(channelWithoutItems, 'link'),
    language: extractTagText(channelWithoutItems, 'language'),
    pubDate: parseDateIso(extractTagText(channelWithoutItems, ['pubDate', 'lastBuildDate']))
  };

  const itemBlocks = extractBlocks(channelXml, 'item');
  const items = [];

  for (const itemXml of itemBlocks) {
    const title = extractTagText(itemXml, ['title', 'headline', 'event']);
    const description = extractTagText(itemXml, ['description', 'summary']);
    const link = extractTagText(itemXml, 'link');
    const guid = extractTagText(itemXml, 'guid');
    const pubDate = parseDateIso(extractTagText(itemXml, ['pubDate', 'sent', 'dc:date', 'published', 'updated']));
    const effectiveTime = parseDateIso(extractTagText(itemXml, ['effective', 'onset']));
    const expiryTime = parseDateIso(extractTagText(itemXml, ['expires', 'validUntil', 'valid_until']));
    const severity = extractTagText(itemXml, ['severity', 'level']);
    const urgency = extractTagText(itemXml, 'urgency');
    const areaDesc = extractAllTagTexts(itemXml, 'areaDesc');
    const instruction = extractTagText(itemXml, ['instruction', 'recommendedAction']);

    // Require at least a title or description for an RSS item to be valid
    if (!title && !description) {
      continue;
    }

    items.push({
      id: guid || link || null,
      title: title || null,
      description: description || null,
      link: link || null,
      issuedTime: pubDate,
      effectiveTime,
      expiryTime,
      severity: severity || null,
      urgency: urgency || null,
      affectedAreas: areaDesc,
      recommendedAction: instruction || null
    });
  }

  return { channel, items };
}

module.exports = {
  parseCapRssXml,
  parseCapAlertXml,
  isExpired,
  parseDateIso,
  decodeXmlEntities
};
