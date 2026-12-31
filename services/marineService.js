/**
 * Marine Conditions Service (Phase 1 — Demo Data Provider)
 *
 * Future Phase 2 integration point:
 * Connect to Copernicus Marine / NOAA / NARA buoy telemetry using
 * process.env.MARINE_DATA_API_KEY while preserving the output schema.
 */
const demoData = require('../data/demo-data');

async function getMarineConditions(stationId) {
  const data = demoData.marineConditions;
  let selectedStation = null;

  if (stationId) {
    selectedStation = data.stations.find((s) => s.id === stationId.toLowerCase()) || null;
  }

  return {
    source: 'demo',
    ...data,
    selectedStation
  };
}

module.exports = {
  getMarineConditions
};
