/**
 * Client Marine Conditions Service (Phase 1 — API-ready client layer)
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

  function getMarineConditions(stationId) {
    const query = stationId ? `?station=${encodeURIComponent(stationId)}` : '';
    return fetchJsonWithFallback(`/api/marine-conditions${query}`, () => ({
      source: 'demo-offline',
      ...global.ATOZ_DEMO_DATA.marineConditions
    }));
  }

  global.ATOZ_MARINE_SERVICE = {
    getMarineConditions
  };
})(window);
