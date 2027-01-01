const test = require('node:test');
const assert = require('node:assert/strict');

const meteoService = require('../services/meteoService');
const { parseCapRssXml, parseCapAlertXml } = require('../services/capRssParser');

const NOW_MS = Date.parse('2027-01-01T08:00:00Z');

test('1. Valid RSS response with active warning and CAP XML enrichment', async () => {
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Weather Advisory CAP Feed</title>
      <language>en</language>
      <pubDate>Fri, 01 Jan 2027 07:30:00 GMT</pubDate>
      <item>
        <title>Strong Winds &amp; Rough Seas</title>
        <link>https://was.meteo.gov.lk/cap/en/alert-1</link>
        <guid>alert-1</guid>
        <pubDate>Fri, 01 Jan 2027 07:00:00 GMT</pubDate>
        <description>Rough seas expected off southern Sri Lanka.</description>
      </item>
    </channel>
  </rss>`;

  const capXml = `<?xml version="1.0" encoding="UTF-8"?>
  <alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
    <identifier>alert-1</identifier>
    <sent>2027-01-01T07:00:00+00:00</sent>
    <status>Actual</status>
    <msgType>Alert</msgType>
    <info>
      <language>en</language>
      <event>Strong Winds &amp; Rough Seas</event>
      <urgency>Immediate</urgency>
      <severity>Severe</severity>
      <certainty>Likely</certainty>
      <effective>2027-01-01T07:00:00+00:00</effective>
      <expires>2027-01-02T07:00:00+00:00</expires>
      <headline>Strong Winds and Rough Seas Advisory</headline>
      <description>Multi-day fishing boats are advised to remain cautious in southern sea areas.</description>
      <instruction>Avoid venturing into deep southern sea areas until further notice.</instruction>
      <web>https://meteo.gov.lk/warnings</web>
      <area><areaDesc>Galle, Matara, Hambantota sea areas</areaDesc></area>
    </info>
  </alert>`;

  const res = await meteoService.getLiveWarnings('en', {
    now: NOW_MS,
    useCache: false,
    fetchImpl: async (url) => {
      if (url === 'https://was.meteo.gov.lk/cap/en/rss.xml') {
        return { status: 200, ok: true, text: async () => rssXml };
      }
      if (url === 'https://was.meteo.gov.lk/cap/en/alert-1') {
        return { status: 200, ok: true, text: async () => capXml };
      }
      throw new Error('Unexpected URL: ' + url);
    }
  });

  assert.equal(res.ok, true);
  assert.equal(res.status, 'LIVE_OFFICIAL_DATA');
  assert.equal(res.count, 1);
  assert.equal(res.warnings[0].title, 'Strong Winds and Rough Seas Advisory');
  assert.equal(res.warnings[0].severity, 'Severe');
  assert.equal(res.warnings[0].urgency, 'Immediate');
  assert.deepEqual(res.warnings[0].affectedAreas, ['Galle, Matara, Hambantota sea areas']);
  assert.equal(res.warnings[0].source, 'Department of Meteorology, Sri Lanka');
});

test('2. Empty RSS response returns LIVE_OFFICIAL_DATA with 0 warnings', async () => {
  const emptyRss = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>Weather Advisory CAP Feed</title>
      <link>https://was.meteo.gov.lk/cap/en/rss.xml</link>
      <language>en</language>
      <pubDate>Fri, 01 Jan 2027 08:00:00 GMT</pubDate>
    </channel>
  </rss>`;

  const res = await meteoService.getLiveWarnings('en', {
    now: NOW_MS,
    useCache: false,
    fetchImpl: async () => ({ status: 200, ok: true, text: async () => emptyRss })
  });

  assert.equal(res.ok, true);
  assert.equal(res.status, 'LIVE_OFFICIAL_DATA');
  assert.equal(res.count, 0);
  assert.deepEqual(res.warnings, []);
});

test('3. Malformed XML safely returns DATA_UNAVAILABLE', async () => {
  for (const badXml of ['', '<html>502 Bad Gateway</html>', '<rss><channel><item><title>Unclosed', 'not xml at all']) {
    const res = await meteoService.getLiveWarnings('si', {
      now: NOW_MS,
      useCache: false,
      apiKey: '',
      fetchImpl: async () => ({ status: 200, ok: true, text: async () => badXml })
    });
    assert.equal(res.ok, false);
    assert.equal(res.status, 'DATA_UNAVAILABLE');
    assert.equal(res.reason, 'INVALID_XML');
  }
});

test('4. Network timeout safely returns DATA_UNAVAILABLE (TIMEOUT)', async () => {
  const res = await meteoService.getLiveWarnings('ta', {
    now: NOW_MS,
    useCache: false,
    apiKey: '',
    fetchImpl: async () => {
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      throw err;
    }
  });

  assert.equal(res.ok, false);
  assert.equal(res.status, 'DATA_UNAVAILABLE');
  assert.equal(res.reason, 'TIMEOUT');
});

test('5. HTTP error (500 / 404 / 429) safely returns DATA_UNAVAILABLE', async () => {
  for (const code of [404, 429, 500, 503]) {
    const res = await meteoService.getLiveWarnings('en', {
      now: NOW_MS,
      useCache: false,
      apiKey: '',
      fetchImpl: async () => ({ status: code, ok: false, text: async () => '' })
    });
    assert.equal(res.ok, false);
    assert.equal(res.status, 'DATA_UNAVAILABLE');
    assert.equal(res.upstreamStatus, code);
  }
});

test('6. Duplicate warnings in RSS feed are deduplicated', async () => {
  const dupRss = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Weather Advisory CAP Feed</title>
      <item>
        <title>Heavy Rain Advisory</title>
        <guid>dup-guid-1</guid>
        <pubDate>Fri, 01 Jan 2027 07:00:00 GMT</pubDate>
        <description>Heavy rain expected.</description>
      </item>
      <item>
        <title>Heavy Rain Advisory</title>
        <guid>dup-guid-1</guid>
        <pubDate>Fri, 01 Jan 2027 07:00:00 GMT</pubDate>
        <description>Heavy rain expected.</description>
      </item>
    </channel>
  </rss>`;

  const res = await meteoService.getLiveWarnings('en', {
    now: NOW_MS,
    useCache: false,
    fetchCapDetails: false,
    fetchImpl: async () => ({ status: 200, ok: true, text: async () => dupRss })
  });

  assert.equal(res.status, 'LIVE_OFFICIAL_DATA');
  assert.equal(res.count, 1);
});

test('7. Expired warnings are filtered out', async () => {
  const expRss = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Weather Advisory CAP Feed</title>
      <item>
        <title>Old Expired Warning</title>
        <guid>old-1</guid>
        <expires>2026-12-31T08:00:00Z</expires>
        <description>Already expired.</description>
      </item>
      <item>
        <title>Current Active Warning</title>
        <guid>active-1</guid>
        <expires>2027-01-02T08:00:00Z</expires>
        <description>Still active.</description>
      </item>
    </channel>
  </rss>`;

  const res = await meteoService.getLiveWarnings('en', {
    now: NOW_MS,
    useCache: false,
    fetchCapDetails: false,
    fetchImpl: async () => ({ status: 200, ok: true, text: async () => expRss })
  });

  assert.equal(res.status, 'LIVE_OFFICIAL_DATA');
  assert.equal(res.count, 1);
  assert.equal(res.warnings[0].title, 'Current Active Warning');
});

test('8. Language-specific Sinhala, Tamil, and English official feed URLs are used', async () => {
  const requestedUrls = [];
  const makeFeed = (lang, title) => `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><language>${lang}</language>
    <item><title>${title}</title><description>Details</description></item>
    </channel></rss>`;

  const map = {
    'https://was.meteo.gov.lk/cap/si/rss.xml': makeFeed('si', 'තද සුළං අනතුරු ඇඟවීම'),
    'https://was.meteo.gov.lk/cap/ta/rss.xml': makeFeed('ta', 'பலத்த காற்று எச்சரிக்கை'),
    'https://was.meteo.gov.lk/cap/en/rss.xml': makeFeed('en', 'Strong Wind Warning')
  };

  for (const [lang, expectedUrl, expectedTitle] of [
    ['si', 'https://was.meteo.gov.lk/cap/si/rss.xml', 'තද සුළං අනතුරු ඇඟවීම'],
    ['ta', 'https://was.meteo.gov.lk/cap/ta/rss.xml', 'பலத்த காற்று எச்சரிக்கை'],
    ['en', 'https://was.meteo.gov.lk/cap/en/rss.xml', 'Strong Wind Warning']
  ]) {
    const res = await meteoService.getLiveWarnings(lang, {
      now: NOW_MS,
      useCache: false,
      fetchCapDetails: false,
      fetchImpl: async (url) => {
        requestedUrls.push(url);
        return { status: 200, ok: true, text: async () => map[url] };
      }
    });
    assert.equal(res.status, 'LIVE_OFFICIAL_DATA');
    assert.equal(res.lang, lang);
    assert.equal(res.source.feedUrl, expectedUrl);
    assert.equal(res.warnings[0].title, expectedTitle);
  }

  assert.deepEqual(requestedUrls, [
    'https://was.meteo.gov.lk/cap/si/rss.xml',
    'https://was.meteo.gov.lk/cap/ta/rss.xml',
    'https://was.meteo.gov.lk/cap/en/rss.xml'
  ]);
});

test('9. Malformed RSS items missing both title and description are safely skipped without crashing', () => {
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0"><channel><title>Feed</title>
    <item><link>https://was.meteo.gov.lk/cap/en/empty</link></item>
    <item><title>Only Title Warning</title></item>
  </channel></rss>`;

  const parsed = parseCapRssXml(rss);
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].title, 'Only Title Warning');
  assert.equal(parsed.items[0].description, null);
});

test('10. CAP Alert XML parser ignores Test alerts', () => {
  const testAlert = `<alert><status>Test</status><info><headline>Drill</headline></info></alert>`;
  const parsed = parseCapAlertXml(testAlert, 'en');
  assert.deepEqual(parsed, { ignored: true });
});
