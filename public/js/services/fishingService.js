/**
 * Client Fishing Service (Phase 1 — API-ready client layer)
 * Calls Express backend `/api/fishing-zones` & `/api/fish-forecast`
 * with seamless offline fallback to central `ATOZ_DEMO_DATA`.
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

  function getFishingZones(potential = 'all') {
    const query = potential && potential !== 'all' ? `?potential=${encodeURIComponent(potential)}` : '';
    return fetchJsonWithFallback(`/api/fishing-zones${query}`, () => {
      const zones = global.ATOZ_DEMO_DATA.fishingZones;
      const filtered = potential && potential !== 'all'
        ? zones.filter((z) => z.potential === potential)
        : zones;
      return {
        source: 'demo-offline',
        isDemo: true,
        notice: 'Demo Fishing Zone – Not Live Data',
        count: filtered.length,
        zones: filtered
      };
    });
  }

  function getFishForecast() {
    return fetchJsonWithFallback('/api/fish-forecast', () => ({
      source: 'demo-offline',
      ...global.ATOZ_DEMO_DATA.fishForecast
    }));
  }

  global.ATOZ_FISHING_SERVICE = {
    getFishingZones,
    getFishForecast
  };
})(window);
