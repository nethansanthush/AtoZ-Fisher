/**
 * A to Z Fisher — Express Server (Phase 1)
 *
 * Serves the responsive PWA frontend and exposes clean REST API endpoints
 * backed by the modular `/services/` layer (currently returning DEMO data).
 * Ready for Render deployment (`process.env.PORT || 3000`, bound to `0.0.0.0`).
 */
const path = require('path');
const express = require('express');

const fishingService = require('./services/fishingService');
const weatherService = require('./services/weatherService');
const marineService = require('./services/marineService');
const meteoService = require('./services/meteoService');
const demoData = require('./data/demo-data');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');

// Basic security & caching headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json());

// Static assets
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0
}));

// Expose central demo-data.js for offline PWA fallback (single source of truth)
app.get('/data/demo-data.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'data', 'demo-data.js'));
});

// --- API Routes (Future Live API Drop-in Ready) ---

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    app: 'A to Z Fisher',
    phase: 2,
    liveWarningsSource: 'Department of Meteorology CAP/RSS',
    liveWarningsFeeds: meteoService.CAP_RSS_FEEDS,
    liveWarningsApiKeyFallbackConfigured: Boolean(process.env.METEO_API_KEY && process.env.METEO_API_KEY.trim()),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/live/warnings', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { lang } = req.query;
  const result = await meteoService.getLiveWarnings(lang);
  res.json(result);
});

app.get('/api/overview', async (req, res, next) => {
  try {
    const [zones, forecast, marine, weather, alerts] = await Promise.all([
      fishingService.getFishingZones(),
      fishingService.getFishForecast(),
      marineService.getMarineConditions(),
      weatherService.getWeatherData(),
      weatherService.getAlerts()
    ]);

    res.json({
      meta: demoData.meta,
      fishingZones: zones,
      fishForecast: forecast,
      marineConditions: marine,
      weatherData: weather,
      alerts
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/fishing-zones', async (req, res, next) => {
  try {
    const { potential, harbor } = req.query;
    const result = await fishingService.getFishingZones({ potential, harbor });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.get('/api/fishing-zones/:id', async (req, res, next) => {
  try {
    const result = await fishingService.getFishingZoneById(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Fishing zone not found' });
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.get('/api/fish-forecast', async (req, res, next) => {
  try {
    const result = await fishingService.getFishForecast();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.get('/api/marine-conditions', async (req, res, next) => {
  try {
    const { station } = req.query;
    const result = await marineService.getMarineConditions(station);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.get('/api/weather', async (req, res, next) => {
  try {
    const result = await weatherService.getWeatherData();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.get('/api/alerts', async (req, res, next) => {
  try {
    const result = await weatherService.getAlerts();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Unknown API routes return clean JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// SPA Page Routes
const appRoutes = [
  '/',
  '/home',
  '/fishing-map',
  '/map',
  '/sea-conditions',
  '/weather',
  '/safety-alerts',
  '/alerts',
  '/safety',
  '/fish-forecast',
  '/forecast',
  '/about'
];

app.get(appRoutes, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Fallback for any other non-file route
app.use((req, res) => {
  if (req.path.includes('.')) {
    return res.status(404).send('Not found');
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`A to Z Fisher (Phase 1 Demo) running at http://${HOST}:${PORT}`);
  });
}

module.exports = app;
