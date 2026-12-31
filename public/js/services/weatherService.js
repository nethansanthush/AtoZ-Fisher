/**
 * Client Weather & Alerts Service (Phase 1 — API-ready client layer)
 */
(function (global) {
  'use strict';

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

  global.ATOZ_WEATHER_SERVICE = {
    getWeatherData,
    getAlerts
  };
})(window);
