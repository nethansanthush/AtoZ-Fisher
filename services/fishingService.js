/**
 * Fishing Service (Phase 1 — Demo Data Provider)
 *
 * Future Phase 2 integration point:
 * Replace the return statements in these async methods with live API calls
 * (e.g. satellite chlorophyll/SST fish potential APIs using process.env keys)
 * without changing the frontend contract.
 */
const demoData = require('../data/demo-data');

async function getFishingZones({ potential, harbor } = {}) {
  let zones = demoData.fishingZones;

  if (potential && potential !== 'all') {
    zones = zones.filter((z) => z.potential === potential.toLowerCase());
  }

  if (harbor) {
    const q = harbor.toLowerCase();
    zones = zones.filter((z) => z.id.toLowerCase() === q);
  }

  return {
    source: 'demo',
    isDemo: true,
    notice: 'Demo Fishing Zone – Not Live Data',
    count: zones.length,
    zones
  };
}

async function getFishingZoneById(id) {
  const zone = demoData.fishingZones.find((z) => z.id === id);
  return zone
    ? { source: 'demo', isDemo: true, zone }
    : null;
}

async function getFishForecast() {
  return {
    source: 'demo',
    ...demoData.fishForecast
  };
}

module.exports = {
  getFishingZones,
  getFishingZoneById,
  getFishForecast
};
