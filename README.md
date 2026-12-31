# A to Z Fisher

**Smart Marine Information Platform for Sri Lankan Fishermen (Phase 1 Demo)**

> **Important Notice (Phase 1):** All fishing zones, sea conditions, weather data, safety alerts, and fish forecasts currently displayed are **DEMO / SAMPLE data** only. Live external APIs are not connected yet.

## Features
- **Trilingual Support**: Sinhala (`සිංහල`, default), Tamil (`தமிழ்`), and English (`English`).
- **7 Core Sections**: Home, Fishing Map, Sea Conditions, Weather, Safety Alerts, Fish Forecast, and About.
- **Interactive Fishing Map**: Leaflet.js + OpenStreetMap centered on Sri Lanka with 9 sample coastal zones (Galle, Matara, Tangalle, Hambantota, Colombo, Negombo, Trincomalee, Batticaloa, Jaffna), user GPS location button, zoom & reset controls, and zone filtering.
- **Mobile-First & PWA-Ready**: Works cleanly from `320px` up to `1440px+` with a dedicated mobile bottom navigation bar and service worker support.
- **API-Ready Service Layer**: Clean separation between `data/demo-data.js`, `services/`, and frontend rendering so live APIs can be plugged in during Phase 2 without redesigning the UI.

## Project Structure
```text
data/
  demo-data.js               # Central Phase 1 demo dataset (shared source of truth)
services/
  fishingService.js          # Fishing zones & fish forecast service
  weatherService.js          # Weather & safety alerts service
  marineService.js           # Sea conditions & harbor stations service
public/
  index.html                 # App shell & 7 page views
  manifest.json              # PWA manifest
  sw.js                      # Offline-capable service worker
  css/styles.css             # Ocean-inspired responsive CSS
  js/
    app.js                   # Router, UI renderers, & interactions
    i18n.js                  # Sinhala / Tamil / English translations
    map.js                   # Leaflet + OSM map controller
    services/                # Client-side API wrappers with offline fallback
server.js                    # Express server (0.0.0.0, process.env.PORT || 3000)
```

## Quick Start (Local & Render)
```bash
npm install
npm start
```
The server binds to `0.0.0.0` on `process.env.PORT || 3000`.
