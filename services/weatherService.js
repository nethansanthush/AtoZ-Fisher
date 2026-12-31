/**
 * Weather & Alerts Service (Phase 1 — Demo Data Provider)
 *
 * Future Phase 2 integration point:
 * Connect to Sri Lanka Meteorology Department / Open-Meteo / Stormglass APIs
 * using process.env.WEATHER_API_KEY while preserving the output schema.
 */
const demoData = require('../data/demo-data');

async function getWeatherData() {
  return {
    source: 'demo',
    ...demoData.weatherData
  };
}

async function getAlerts() {
  return {
    source: 'demo',
    ...demoData.alerts
  };
}

module.exports = {
  getWeatherData,
  getAlerts
};
