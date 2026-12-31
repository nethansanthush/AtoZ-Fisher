/**
 * Client Weather & Alerts Service (Phase 2 — Live Meteo Warnings + Demo Weather)
 */
(function (global) {
  'use strict';

  const OFFICIAL_WARNINGS_URL = 'https://meteo.gov.lk/warnings';
  const OFFICIAL_SOURCE_NAME = 'Department of Meteorology, Sri Lanka';

  async function fetchJsonWithFallback(url, fallbackFn) {
    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return await response.json();
    } catch (_) {
      return fallbackFn();
    }
  }

  function getWeatherData() {
    return fetchJsonWithFallback('/api/weather', () => ({
      source: 'demo-offline',
      ...global.ATOZ_DEMO_DATA.weatherData
    }));
  }

  function getAlerts() {
    return fetchJsonWithFallback('/api/alerts', () => ({
      source: 'demo-offline',
      ...global.ATOZ_DEMO_DATA.alerts
    }));
  }

  async function getLiveWarnings(lang = 'si') {
    const safeLang = encodeURIComponent(lang || 'si');
    try {
      const response = await fetch(`/api/live/warnings?lang=${safeLang}`, {
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return await response.json();
    } catch (_) {
      return {
        ok: false,
        status: 'DATA_UNAVAILABLE',
        isLive: false,
        lang: lang || 'si',
        reason: 'UPSTREAM_UNAVAILABLE',
        message: 'Live official warning data is temporarily unavailable.',
        lastUpdated: new Date().toISOString(),
        source: {
          name: OFFICIAL_SOURCE_NAME,
          url: OFFICIAL_WARNINGS_URL
        },
        officialFallbackUrl: OFFICIAL_WARNINGS_URL,
        count: 0,
        warnings: []
      };
    }
  }

  global.ATOZ_WEATHER_SERVICE = {
    getWeatherData,
    getAlerts,
    getLiveWarnings
  };
})(window);
