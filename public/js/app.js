/**
 * A to Z Fisher — Main Frontend Application Controller (Phase 1 Demo)
 */
(function (global) {
  'use strict';

  const ROUTE_TO_PAGE = {
    '/': 'home',
    '/home': 'home',
    '/fishing-map': 'fishing-map',
    '/map': 'fishing-map',
    '/sea-conditions': 'sea-conditions',
    '/weather': 'weather',
    '/safety-alerts': 'safety-alerts',
    '/alerts': 'safety-alerts',
    '/safety': 'safety-alerts',
    '/fish-forecast': 'fish-forecast',
    '/forecast': 'fish-forecast',
    '/about': 'about'
  };

  const PAGE_TO_ROUTE = {
    home: '/',
    'fishing-map': '/fishing-map',
    'sea-conditions': '/sea-conditions',
    weather: '/weather',
    'safety-alerts': '/safety-alerts',
    'fish-forecast': '/fish-forecast',
    about: '/about'
  };

  const state = {
    activePage: 'home',
    selectedHarborId: 'galle',
    userCoords: null,
    zonesData: null,
    marineData: null,
    weatherData: null,
    alertsData: null,
    liveWarningsData: null,
    forecastData: null
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTimestamp(isoString) {
    if (!isoString) return global.ATOZ_I18N.t('status.sampleDataset');
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return String(isoString);
    try {
      return date.toLocaleString('en-LK', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }) + ' IST';
    } catch (_) {
      return date.toISOString();
    }
  }

  function getStatusBadgeHtml(type) {
    const i18n = global.ATOZ_I18N;
    if (type === 'live') {
      return `<span class="status-badge status-badge--live">${i18n.t('status.live')}</span>`;
    }
    if (type === 'official') {
      return `<span class="status-badge status-badge--official">${i18n.t('status.official')}</span>`;
    }
    if (type === 'unavailable') {
      return `<span class="status-badge status-badge--unavailable">${i18n.t('status.unavailable')}</span>`;
    }
    return `<span class="status-badge status-badge--demo">${i18n.t('status.demo')}</span>`;
  }

  function renderMetaBlock(sourceName, sourceUrl, lastUpdatedText) {
    const i18n = global.ATOZ_I18N;
    const safeName = escapeHtml(sourceName);
    const sourceMarkup = sourceUrl
      ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer" class="meta-source-link">${safeName}</a>`
      : `<span>${safeName}</span>`;
    return `
      <div class="data-meta-rows">
        <div><strong>${i18n.t('status.sourceLabel')}</strong> ${sourceMarkup}</div>
        <div><strong>${i18n.t('status.lastUpdatedLabel')}</strong> ${escapeHtml(lastUpdatedText)}</div>
      </div>
    `;
  }

  // ==================== SVG Icon Helpers ====================
  const ICONS = {
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 5-2.5 7.5 0"/><path d="M2 17c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 5-2.5 7.5 0"/></svg>',
    wind: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>',
    thermometer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 13v8m-8-8v8m4-6v8"/><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
    sunrise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/></svg>',
    sunset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/></svg>',
    fish: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-6 11-6c4 0 7 3 9 6-2 3-5 6-9 6-7 0-11-6-11-6z"/><path d="M2 12l-1-3m1 3l-1 3"/><circle cx="16.5" cy="10.5" r="1"/></svg>'
  };

  // ==================== Routing ====================
  function navigateTo(page, pushHistory = true) {
    const validPage = PAGE_TO_ROUTE[page] ? page : 'home';
    state.activePage = validPage;

    document.querySelectorAll('.page-view').forEach((section) => {
      const isMatch = section.getAttribute('data-page') === validPage;
      section.hidden = !isMatch;
      section.classList.toggle('is-active', isMatch);
    });

    // Update desktop nav & mobile bottom nav active states
    document.querySelectorAll('[data-route]').forEach((link) => {
      const routePage = link.getAttribute('data-route');
      if (link.classList.contains('nav-link') || link.classList.contains('bottom-nav-btn')) {
        link.classList.toggle('is-active', routePage === validPage);
      }
    });

    closeMoreDrawer();

    if (pushHistory) {
      const targetUrl = PAGE_TO_ROUTE[validPage];
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({ page: validPage }, '', targetUrl);
      }
    }

    if (validPage === 'fishing-map' && global.ATOZ_MAP) {
      global.ATOZ_MAP.invalidateSize();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    observeReveals();
  }

  function resolveInitialRoute() {
    const path = window.location.pathname.toLowerCase();
    return ROUTE_TO_PAGE[path] || 'home';
  }

  // ==================== Language & Static Text ====================
  function applyTranslations() {
    const i18n = global.ATOZ_I18N;
    document.documentElement.lang = i18n.getLang();

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = i18n.t(key);
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isCurrent = btn.getAttribute('data-lang') === i18n.getLang();
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    });

    renderAllDynamicSections();
    if (global.ATOZ_MAP) {
      global.ATOZ_MAP.refreshLanguage();
    }
  }

  // ==================== Renderers ====================
  function renderHomeBriefing() {
    const grid = document.getElementById('home-briefing-grid');
    if (!grid || !state.zonesData || !state.marineData) return;

    const i18n = global.ATOZ_I18N;
    const zones = state.zonesData.zones || [];
    const activeZone = zones.find((z) => z.id === state.selectedHarborId) || zones[0];
    const summary = state.marineData.summary;
    const highCount = zones.filter((z) => z.potential === 'high').length;
    const sampleDate = i18n.t('status.sampleDataset');

    const locationDisplay = state.userCoords
      ? `${state.userCoords.lat.toFixed(3)}, ${state.userCoords.lng.toFixed(3)}`
      : `${i18n.pick(activeZone.harbor)}`;

    const live = state.liveWarningsData;
    const isLiveWarnings = Boolean(live && live.status === 'LIVE_OFFICIAL_DATA');
    const liveCount = live && typeof live.count === 'number' ? live.count : 0;

    const safetyValue = isLiveWarnings
      ? (liveCount > 0
        ? `${liveCount} Active Warning${liveCount > 1 ? 's' : ''}`
        : i18n.t('alerts.noActiveLive'))
      : i18n.t('alerts.unavailableMsg');

    const cards = [
      {
        tone: 'navy',
        icon: '📍',
        q: i18n.t('home.q1Title'),
        statusType: 'demo',
        value: locationDisplay,
        desc: state.userCoords
          ? `GPS • ${i18n.pick(activeZone.name)}`
          : `${activeZone.harborLat.toFixed(2)}, ${activeZone.harborLng.toFixed(2)} • ~${activeZone.distanceNm} nm`,
        sourceName: state.userCoords ? 'Device GPS + Demo Harbor' : sampleDate,
        sourceUrl: null,
        lastUpdated: sampleDate,
        linkText: i18n.t('home.openMap'),
        route: 'fishing-map'
      },
      {
        tone: 'green',
        icon: '🐟',
        q: i18n.t('home.q2Title'),
        statusType: 'demo',
        value: `${zones.length} Zones • ${highCount} High`,
        desc: 'Demo Fishing Zone – Not Live Data',
        sourceName: sampleDate,
        sourceUrl: null,
        lastUpdated: sampleDate,
        linkText: i18n.t('home.openMap'),
        route: 'fishing-map'
      },
      {
        tone: 'teal',
        icon: '🌊',
        q: i18n.t('home.q3Title'),
        statusType: 'demo',
        value: `${i18n.pick(summary.seaCondition.label)} • ${summary.waveHeight.value}`,
        desc: `🌬️ ${summary.windSpeed.value} (${summary.windSpeed.direction}) • 🌡️ ${summary.seaTemperature.value}`,
        sourceName: sampleDate,
        sourceUrl: null,
        lastUpdated: sampleDate,
        linkText: i18n.t('home.openSea'),
        route: 'sea-conditions'
      },
      {
        tone: isLiveWarnings ? 'safe' : 'unavailable',
        icon: '⚠️',
        q: i18n.t('home.q5Title'),
        statusType: isLiveWarnings ? 'live' : 'unavailable',
        value: safetyValue,
        desc: isLiveWarnings && live.warnings[0] ? escapeHtml(live.warnings[0].title) : '',
        sourceName: 'Department of Meteorology, Sri Lanka',
        sourceUrl: 'https://meteo.gov.lk/warnings',
        lastUpdated: live ? formatTimestamp(live.lastUpdated) : formatTimestamp(new Date().toISOString()),
        linkText: i18n.t('home.openAlerts'),
        route: 'safety-alerts'
      }
    ];

    grid.innerHTML = cards
      .map((card) => `
        <article class="briefing-card briefing-card--${card.tone}">
          <div>
            <div class="briefing-card__top">
              <span class="briefing-card__icon" aria-hidden="true">${card.icon}</span>
              ${getStatusBadgeHtml(card.statusType)}
            </div>
            <div class="briefing-q">${card.q}</div>
            <div class="briefing-val">${card.value}</div>
            ${card.desc ? `<p class="briefing-desc">${card.desc}</p>` : ''}
            ${renderMetaBlock(card.sourceName, card.sourceUrl, card.lastUpdated)}
          </div>
          <a href="${PAGE_TO_ROUTE[card.route]}" class="briefing-link" data-route="${card.route}">${card.linkText}</a>
        </article>
      `)
      .join('');
  }

  function renderMapMarineOverview() {
    const container = document.getElementById('map-marine-overview');
    if (!container || !state.marineData || !state.forecastData) return;

    const i18n = global.ATOZ_I18N;
    const s = state.marineData.summary;
    const topFish = (state.forecastData.species || []).filter((sp) => sp.potential === 'high').length;
    const live = state.liveWarningsData;
    const isLive = Boolean(live && live.status === 'LIVE_OFFICIAL_DATA');
    const safetyHeadline = isLive
      ? (live.count > 0 ? `${live.count} Active` : 'No Active Warning')
      : i18n.t('status.unavailable');

    const cards = [
      { emoji: '🌊', label: i18n.t('map.cardSeaCondition'), value: i18n.pick(s.seaCondition.label), sub: i18n.t('status.demo') },
      { emoji: '🌬️', label: i18n.t('map.cardWind'), value: `${s.windSpeed.value}`, sub: `${s.windSpeed.direction} • ${i18n.t('status.demo')}` },
      { emoji: '🌡️', label: i18n.t('map.cardSeaTemp'), value: s.seaTemperature.value, sub: i18n.t('status.demo') },
      { emoji: '🌊', label: i18n.t('map.cardWaveHeight'), value: s.waveHeight.value, sub: i18n.t('status.demo') },
      { emoji: '⚠️', label: i18n.t('map.cardSafety'), value: safetyHeadline, sub: isLive ? i18n.t('status.live') : 'Department of Meteorology' },
      { emoji: '🐟', label: i18n.t('map.cardFishPotential'), value: `${topFish} High Species`, sub: i18n.t('status.demo') }
    ];

    container.innerHTML = cards
      .map((c) => `
        <article class="map-marine-card">
          <div class="map-marine-card__emoji" aria-hidden="true">${c.emoji}</div>
          <div>
            <div class="map-marine-card__label">${c.label}</div>
            <div class="map-marine-card__value">${c.value}</div>
            <div class="map-marine-card__sub">${c.sub}</div>
          </div>
        </article>
      `)
      .join('');
  }

  function renderOfficialAdvisorySlots() {
    const i18n = global.ATOZ_I18N;
    const html = `
      <div class="official-source-card">
        <div class="official-source-card__head">
          ${getStatusBadgeHtml('official')}
          <span class="official-source-tag">DFAR &amp; NARA</span>
        </div>
        <h3>${i18n.t('advisory.title')}</h3>
        <p>${i18n.t('advisory.desc')}</p>
        <div class="official-source-actions">
          <a href="https://www.fisheries.gov.lk/" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            ${i18n.t('advisory.dfarBtn')} ↗
          </a>
          <a href="https://www.nara.ac.lk/" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            ${i18n.t('advisory.naraBtn')} ↗
          </a>
        </div>
      </div>
    `;

    ['map-official-advisory', 'forecast-official-advisory'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    });
  }

  function renderSeaConditions() {
    const cardsEl = document.getElementById('sea-conditions-cards');
    const stationsEl = document.getElementById('sea-stations-grid');
    const officialEl = document.getElementById('sea-official-sources');
    if (!cardsEl || !stationsEl || !state.marineData) return;

    const i18n = global.ATOZ_I18N;
    const s = state.marineData.summary;
    const sampleDate = i18n.t('status.sampleDataset');

    const metrics = [
      { icon: ICONS.wave, label: i18n.t('sea.waveHeight'), value: s.waveHeight.value, detail: i18n.pick(s.waveHeight.detail) },
      { icon: ICONS.wind, label: i18n.t('sea.windSpeed'), value: s.windSpeed.value, detail: i18n.pick(s.windSpeed.detail) },
      { icon: ICONS.thermometer, label: i18n.t('sea.seaTemp'), value: s.seaTemperature.value, detail: i18n.pick(s.seaTemperature.detail) },
      { icon: ICONS.compass, label: i18n.t('sea.seaCondition'), value: i18n.pick(s.seaCondition.label), detail: i18n.pick(s.seaCondition.detail) },
      { icon: ICONS.eye, label: i18n.t('sea.visibility'), value: i18n.pick(s.visibility.label), detail: i18n.pick(s.visibility.detail) }
    ];

    cardsEl.innerHTML = metrics
      .map((m) => `
        <article class="metric-card">
          <div class="metric-card__icon" aria-hidden="true">${m.icon}</div>
          <div>
            ${getStatusBadgeHtml('demo')}
            <div class="metric-card__label">${m.label}</div>
            <div class="metric-card__value">${m.value}</div>
            <div class="metric-card__detail">${m.detail}</div>
            ${renderMetaBlock(sampleDate, null, sampleDate)}
          </div>
        </article>
      `)
      .join('');

    if (officialEl) {
      officialEl.innerHTML = `
        <article class="official-source-card">
          <div class="official-source-card__head">
            ${getStatusBadgeHtml('official')}
            <span class="official-source-tag">Department of Meteorology, Sri Lanka</span>
          </div>
          <h3>${i18n.t('sea.officialForecastTitle')}</h3>
          <p>${i18n.t('sea.officialForecastDesc')}</p>
          <div class="official-source-actions">
            <a href="https://meteo.gov.lk/marine" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
              ${i18n.t('sea.officialForecastBtn')} ↗
            </a>
          </div>
        </article>

        <article class="official-source-card">
          <div class="official-source-card__head">
            ${getStatusBadgeHtml('official')}
            <span class="official-source-tag">NARA / Lanka Marine</span>
          </div>
          <h3>${i18n.t('sea.officialOceanTitle')}</h3>
          <p>${i18n.t('sea.officialOceanDesc')}</p>
          <div class="official-source-actions">
            <a href="https://sofdc.aquadata.nara.ac.lk/" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
              ${i18n.t('sea.officialOceanBtn')} ↗
            </a>
          </div>
        </article>
      `;
    }

    stationsEl.innerHTML = (state.marineData.stations || [])
      .map((st) => `
        <article class="station-card">
          <h3>${i18n.pick(st.name)}</h3>
          <div class="station-card__row"><span>Wave</span><strong>${st.wave}</strong></div>
          <div class="station-card__row"><span>Wind</span><strong>${st.wind}</strong></div>
          <div class="station-card__row"><span>Sea Temp</span><strong>${st.temp}</strong></div>
          <div class="station-card__row"><span>Status</span><strong>${st.condition}</strong></div>
        </article>
      `)
      .join('');
  }

  function renderWeather() {
    const cardsEl = document.getElementById('weather-cards-grid');
    const hourlyEl = document.getElementById('weather-hourly-grid');
    if (!cardsEl || !hourlyEl || !state.weatherData) return;

    const i18n = global.ATOZ_I18N;
    const c = state.weatherData.current;

    const metrics = [
      { icon: ICONS.thermometer, label: i18n.t('weather.temp'), value: c.temperature.value, detail: `Feels like ${c.temperature.feelsLike} • Humidity ${c.humidity}` },
      { icon: ICONS.wind, label: i18n.t('weather.wind'), value: c.wind.value, detail: `Direction: ${c.wind.direction} • ${c.pressure}` },
      { icon: ICONS.rain, label: i18n.t('weather.rain'), value: c.rainProbability.value, detail: 'Demo Weather Data' },
      { icon: ICONS.cloud, label: i18n.t('weather.cloud'), value: i18n.pick(c.cloudCondition), detail: 'Demo Weather Data' },
      { icon: ICONS.sunrise, label: i18n.t('weather.sunrise'), value: c.sunrise, detail: 'Sri Lanka Standard Time' },
      { icon: ICONS.sunset, label: i18n.t('weather.sunset'), value: c.sunset, detail: 'Sri Lanka Standard Time' }
    ];

    cardsEl.innerHTML = metrics
      .map((m) => `
        <article class="metric-card">
          <div class="metric-card__icon" aria-hidden="true">${m.icon}</div>
          <div>
            <span class="demo-pill demo-pill--sm">Demo Weather Data</span>
            <div class="metric-card__label">${m.label}</div>
            <div class="metric-card__value">${m.value}</div>
            <div class="metric-card__detail">${m.detail}</div>
          </div>
        </article>
      `)
      .join('');

    hourlyEl.innerHTML = (state.weatherData.hourlyDemo || [])
      .map((h) => `
        <div class="hourly-card">
          <div class="hourly-card__time">${h.time}</div>
          <div class="hourly-card__temp">${h.temp}</div>
          <div class="hourly-card__sub">Wind ${h.wind}</div>
          <div class="hourly-card__sub">Rain ${h.rain}</div>
        </div>
      `)
      .join('');
  }

  function renderAlerts() {
    const statusEl = document.getElementById('alerts-active-status');
    const bannerBadge = document.getElementById('alerts-banner-status');
    const checklistEl = document.getElementById('safety-checklist-items');
    if (!statusEl || !checklistEl) return;

    const i18n = global.ATOZ_I18N;
    const live = state.liveWarningsData;
    const isLive = Boolean(live && live.status === 'LIVE_OFFICIAL_DATA');
    const sourceUrl = (live && live.source && live.source.url) || 'https://meteo.gov.lk/warnings';
    const feedUrl = (live && live.source && live.source.feedUrl) || null;
    const sourceName = (live && live.source && live.source.name) || 'Department of Meteorology, Sri Lanka';
    const updatedStr = live ? formatTimestamp(live.lastUpdated) : formatTimestamp(new Date().toISOString());

    if (bannerBadge) {
      bannerBadge.className = `status-badge ${isLive ? 'status-badge--live' : 'status-badge--unavailable'}`;
      bannerBadge.textContent = isLive ? i18n.t('status.live') : i18n.t('status.unavailable');
    }

    if (isLive) {
      const warnings = live.warnings || [];
      if (warnings.length === 0) {
        statusEl.innerHTML = `
          <div class="alert-live-card alert-live-card--clear">
            <div class="alert-status-box__head">
              ${getStatusBadgeHtml('live')}
              <h2>${i18n.t('alerts.noActiveLive')}</h2>
            </div>
            ${renderMetaBlock(sourceName, feedUrl || sourceUrl, updatedStr)}
          </div>
        `;
      } else {
        statusEl.innerHTML = `
          <div class="live-warnings-list">
            ${warnings.map((w) => {
              const detailRows = [];
              if (w.severity) detailRows.push(`<div><strong>${i18n.t('alerts.severityLabel')}</strong> ${escapeHtml(w.severity)}</div>`);
              if (w.urgency) detailRows.push(`<div><strong>${i18n.t('alerts.urgencyLabel')}</strong> ${escapeHtml(w.urgency)}</div>`);
              if (w.issuedTime) detailRows.push(`<div><strong>${i18n.t('alerts.issuedLabel')}</strong> ${escapeHtml(formatTimestamp(w.issuedTime))}</div>`);
              if (w.effectiveTime) detailRows.push(`<div><strong>${i18n.t('alerts.effectiveLabel')}</strong> ${escapeHtml(formatTimestamp(w.effectiveTime))}</div>`);
              if (w.expiryTime) detailRows.push(`<div><strong>${i18n.t('alerts.expiryLabel')}</strong> ${escapeHtml(formatTimestamp(w.expiryTime))}</div>`);
              if (w.affectedAreas && w.affectedAreas.length) detailRows.push(`<div><strong>${i18n.t('alerts.areasLabel')}</strong> ${escapeHtml(w.affectedAreas.join(', '))}</div>`);
              if (w.recommendedAction) detailRows.push(`<div><strong>${i18n.t('alerts.actionLabel')}</strong> ${escapeHtml(w.recommendedAction)}</div>`);

              const alertSourceUrl = w.officialLink || feedUrl || sourceUrl;
              const levelPill = w.severity || w.level
                ? `<span class="live-level-pill">${escapeHtml(w.severity || w.level)}</span>`
                : '';

              return `
                <article class="live-warning-card">
                  <div class="live-warning-card__top">
                    ${getStatusBadgeHtml('live')}
                    ${levelPill}
                  </div>
                  ${w.title ? `<h2 class="live-warning-card__title">${escapeHtml(w.title)}</h2>` : ''}
                  ${w.description ? `<p class="live-warning-card__desc">${escapeHtml(w.description)}</p>` : ''}
                  ${detailRows.length ? `<div class="live-warning-details">${detailRows.join('')}</div>` : ''}
                  ${w.officialLink ? `
                    <div class="live-warning-actions">
                      <a href="${escapeHtml(w.officialLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                        ${i18n.t('alerts.referenceLabel')} ↗
                      </a>
                    </div>
                  ` : ''}
                  ${renderMetaBlock(sourceName, alertSourceUrl, w.issuedTime ? formatTimestamp(w.issuedTime) : updatedStr)}
                </article>
              `;
            }).join('')}
          </div>
        `;
      }
    } else {
      statusEl.innerHTML = `
        <div class="alert-unavailable-card">
          <div class="alert-status-box__head">
            ${getStatusBadgeHtml('unavailable')}
            <h2>${i18n.t('alerts.unavailableMsg')}</h2>
          </div>
          ${renderMetaBlock(sourceName, sourceUrl, updatedStr)}
          <div class="alert-unavailable-actions">
            <a href="https://meteo.gov.lk/warnings" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
              ${i18n.t('alerts.openOfficialBtn')} ↗
            </a>
          </div>
        </div>
      `;
    }

    const checklistByLang = {
      si: [
        'මුහුදු යාමට පෙර ශ්‍රී ලංකා කාලගුණ විද්‍යා දෙපාර්තමේන්තුවේ නිල නිවේදන පරීක්ෂා කරන්න.',
        'සෑම යාත්‍රාවකම ජීවිතාරක්ෂක කබා (Life Jackets), ගිනි නිවන උපකරණ සහ ප්‍රථමාධාර තබා ගන්න.',
        'VHF රේඩියෝව හෝ ආරෝපිත ජංගම දුරකථනය සහ අමතර ඉන්ධන තහවුරු කරන්න.'
      ],
      ta: [
        'கடலுக்குச் செல்வதற்கு முன் இலங்கை வானிலை ஆய்வுத் திணைக்களத்தின் அதிகாரப்பூர்வ அறிவிப்புகளைச் சரிபார்க்கவும்.',
        'படகில் உயிர்காப்பு கவசங்கள் (Life Jackets) மற்றும் முதலுதவிப் பெட்டி உள்ளதா என உறுதிப்படுத்தவும்.',
        'VHF வானொலி அல்லது முழு சார்ஜ் செய்யப்பட்ட தொலைபேசி மற்றும் கூடுதல் எரிபொருள் வைத்திருக்கவும்.'
      ],
      en: [
        'Always verify official Sri Lanka Department of Meteorology & DMC advisories before departure.',
        'Carry certified life jackets for every crew member, first-aid kit, and emergency torch.',
        'Check VHF radio / charged phone, navigation lights, and reserve fuel before leaving harbor.'
      ]
    };

    const items = checklistByLang[i18n.getLang()] || checklistByLang.en;
    checklistEl.innerHTML = items.map((item) => `<li>${item}</li>`).join('');
  }

  function renderFishForecast() {
    const grid = document.getElementById('fish-forecast-grid');
    if (!grid || !state.forecastData) return;

    const i18n = global.ATOZ_I18N;
    const potLabels = {
      high: { si: 'High (ඉහළ)', ta: 'High (அதிகம்)', en: 'High' },
      medium: { si: 'Medium (මධ්‍යම)', ta: 'Medium (மிதமான)', en: 'Medium' },
      low: { si: 'Low (අඩු)', ta: 'Low (குறைவு)', en: 'Low' }
    };

    grid.innerHTML = (state.forecastData.species || [])
      .map((sp) => {
        const potText = (potLabels[sp.potential] && potLabels[sp.potential][i18n.getLang()]) || sp.potential;
        return `
          <article class="forecast-card">
            <div class="forecast-card__top">
              <div class="forecast-card__species">
                <div class="fish-avatar" aria-hidden="true">${ICONS.fish}</div>
                <div>
                  <span class="demo-pill demo-pill--sm">Demo Forecast</span>
                  <h2>${i18n.pick(sp.name)}</h2>
                </div>
              </div>
              <span class="potential-badge potential-badge--${sp.potential}">${i18n.t('forecast.potentialLabel')} ${potText}</span>
            </div>
            <div class="forecast-card__meta">
              <div><strong>${i18n.t('forecast.depthLabel')}</strong> ${sp.depth}</div>
              <div><strong>${i18n.t('forecast.zonesLabel')}</strong> ${i18n.pick(sp.bestZones)}</div>
              <div>${i18n.pick(sp.notes)}</div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  const INFORMATION_SOURCES = [
    {
      name: 'Ministry of Fisheries, Aquatic & Ocean Resources / Department of Fisheries and Aquatic Resources (DFAR)',
      url: 'https://www.fisheries.gov.lk/',
      badgeType: 'official',
      desc: {
        si: 'ධීවර ප්‍රතිපත්ති, රෙගුලාසි, ධීවර සංඛ්‍යාලේඛන සහ නිල ධීවර තොරතුරු සඳහා.',
        ta: 'மீன்பிடி கொள்கை, விதிமுறைகள், புள்ளிவிவரங்கள் மற்றும் அதிகாரப்பூர்வ மீன்பிடி தகவல்களுக்கு.',
        en: 'Fisheries policy, sector regulations, fisheries statistics, and official fisheries information.'
      }
    },
    {
      name: 'National Aquatic Resources Research and Development Agency (NARA)',
      url: 'https://www.nara.ac.lk/',
      badgeType: 'official',
      desc: {
        si: 'ජලජ සම්පත් පර්යේෂණ, සාගර විද්‍යා සහ ධීවර විද්‍යාත්මක තොරතුරු සඳහා.',
        ta: 'நீர்வாழ் வள ஆராய்ச்சி, கடல்சார் அறிவியல் மற்றும் மீன்பிடி அறிவியல் தகவல்களுக்கு.',
        en: 'Aquatic-resource research, fisheries research, oceanography, and marine science.'
      }
    },
    {
      name: 'NARA Lanka Marine / Ocean Data',
      url: 'https://sofdc.aquadata.nara.ac.lk/',
      badgeType: 'reference',
      desc: {
        si: 'ලබාගත හැකි සාගර සහ සමුද්‍ර දත්ත කට්ටල සඳහා යොමු මූලාශ්‍රයකි.',
        ta: 'கிடைக்கக்கூடிய கடல் மற்றும் பெருங்கடல் தரவுத்தொகுப்புகளுக்கான குறிப்பு மூலம்.',
        en: 'Reference for available Sri Lankan marine and ocean datasets.'
      }
    },
    {
      name: 'Department of Meteorology, Sri Lanka',
      url: 'https://meteo.gov.lk/',
      badgeType: 'official',
      desc: {
        si: 'කාලගුණ නිරීක්ෂණ, පුරෝකථන සහ කාලගුණ අනතුරු ඇඟවීම් සඳහා.',
        ta: 'வானிலை அவதானிப்புகள், முன்னறிவிப்புகள் மற்றும் வானிலை எச்சரிக்கைகளுக்கு.',
        en: 'Weather observations, forecasts, weather warnings, and meteorological updates.'
      }
    },
    {
      name: 'Department of Meteorology – Marine Forecasts',
      url: 'https://meteo.gov.lk/marine',
      badgeType: 'official',
      desc: {
        si: 'මුහුදු පුරෝකථන, රළ, සුළං, සමුද්‍ර උපදේශන සහ ධීවර නිවේදන සඳහා.',
        ta: 'கடல் முன்னறிவிப்பு, அலை, காற்று மற்றும் மீனவர் எச்சரிக்கை அறிக்கைகளுக்கு.',
        en: 'Sea forecasts, swell, wave, wind, marine advisories, and fisherman bulletins.'
      }
    },
    {
      name: 'Sri Lanka Coast Guard',
      url: 'https://coastguard.gov.lk/',
      badgeType: 'official',
      desc: {
        si: 'සමුද්‍ර ආරක්ෂාව, සෙවීමේ හා ගලවා ගැනීමේ සහ මුහුදේ ආරක්ෂිත තොරතුරු සඳහා.',
        ta: 'கடல் பாதுகாப்பு, தேடல் & மீட்பு மற்றும் கடல் பாதுகாப்பு தகவல்களுக்கு.',
        en: 'Maritime safety, search and rescue, and safety-at-sea information.'
      }
    },
    {
      name: 'Sri Lanka Coast Guard – Maritime Safety',
      url: 'https://coastguard.gov.lk/maritime-safety.html',
      badgeType: 'reference',
      desc: {
        si: 'සමුද්‍ර ආරක්ෂාව සහ සෙවීමේ හා ගලවා ගැනීමේ තොරතුරු සඳහා යොමු මූලාශ්‍රයකි.',
        ta: 'கடல் பாதுகாப்பு மற்றும் தேடல் & மீட்பு தகவல்களுக்கான குறிப்பு மூலம்.',
        en: 'Reference for maritime safety and search-and-rescue information.'
      }
    }
  ];

  function renderInformationSources() {
    const slots = [
      { id: 'home-sources-slot', headingId: 'home-sources-heading' },
      { id: 'about-sources-slot', headingId: 'about-sources-heading' }
    ];

    const i18n = global.ATOZ_I18N;
    const extIcon = '<svg class="source-ext-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

    slots.forEach(({ id, headingId }) => {
      const slot = document.getElementById(id);
      if (!slot) return;

      slot.innerHTML = `
        <div class="sources-panel">
          <div class="sources-header">
            <span class="eyebrow">${i18n.t('sources.eyebrow')}</span>
            <h2 id="${headingId}" class="section-title-sm">${i18n.t('sources.title')}</h2>
            <p class="sources-disclaimer">${i18n.t('sources.disclaimer')}</p>
          </div>
          <div class="sources-grid">
            ${INFORMATION_SOURCES.map((src) => {
              const badgeLabel = src.badgeType === 'official'
                ? i18n.t('sources.badgeOfficial')
                : i18n.t('sources.badgeReference');
              const badgeClass = src.badgeType === 'official' ? 'source-badge--official' : 'source-badge--ref';
              return `
                <a
                  href="${src.url}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="source-card"
                >
                  <div class="source-card__top">
                    <span class="source-badge ${badgeClass}">${badgeLabel}</span>
                    ${extIcon}
                  </div>
                  <h3 class="source-card__title">${src.name}</h3>
                  <p class="source-card__desc">${i18n.pick(src.desc)}</p>
                  <span class="source-card__url">${i18n.t('sources.visitLabel')}</span>
                </a>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });
  }

  function renderAllDynamicSections() {
    renderHomeBriefing();
    renderMapMarineOverview();
    renderOfficialAdvisorySlots();
    renderSeaConditions();
    renderWeather();
    renderAlerts();
    renderFishForecast();
    renderInformationSources();
  }

  async function refreshLiveWarningsForLang(lang) {
    state.liveWarningsData = await global.ATOZ_WEATHER_SERVICE.getLiveWarnings(lang);
    renderHomeBriefing();
    renderMapMarineOverview();
    renderAlerts();
  }

  // ==================== Mobile More Drawer ====================
  function openMoreDrawer() {
    const drawer = document.getElementById('mobile-more-drawer');
    const backdrop = document.getElementById('mobile-more-backdrop');
    const btn = document.getElementById('mobile-more-btn');
    if (drawer && backdrop) {
      drawer.hidden = false;
      backdrop.hidden = false;
      if (btn) btn.setAttribute('aria-expanded', 'true');
    }
  }

  function closeMoreDrawer() {
    const drawer = document.getElementById('mobile-more-drawer');
    const backdrop = document.getElementById('mobile-more-backdrop');
    const btn = document.getElementById('mobile-more-btn');
    if (drawer && backdrop) {
      drawer.hidden = true;
      backdrop.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  }

  // ==================== Scroll Reveal Animations ====================
  let revealObserver = null;
  function observeReveals() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
    }

    els.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        revealObserver.observe(el);
      }
    });
  }

  // ==================== Event Bindings ====================
  function bindEvents() {
    // Route navigation clicks (delegated so dynamically rendered briefing links work too)
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-route]');
      if (!target) return;
      e.preventDefault();
      const page = target.getAttribute('data-route');
      navigateTo(page, true);
    });

    window.addEventListener('popstate', () => {
      navigateTo(resolveInitialRoute(), false);
    });

    // Language switcher buttons (header + mobile drawer)
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        global.ATOZ_I18N.setLang(lang);
        applyTranslations();
        refreshLiveWarningsForLang(lang);
      });
    });

    // Home harbor selector
    const harborSelect = document.getElementById('home-harbor-select');
    if (harborSelect) {
      harborSelect.addEventListener('change', (e) => {
        state.selectedHarborId = e.target.value;
        state.userCoords = null;
        renderHomeBriefing();
      });
    }

    // Home locate button
    const homeLocateBtn = document.getElementById('home-locate-btn');
    if (homeLocateBtn) {
      homeLocateBtn.addEventListener('click', () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition((pos) => {
          state.userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          renderHomeBriefing();
        });
      });
    }

    // Mobile More Drawer
    const moreBtn = document.getElementById('mobile-more-btn');
    const moreClose = document.getElementById('mobile-more-close');
    const moreBackdrop = document.getElementById('mobile-more-backdrop');
    if (moreBtn) moreBtn.addEventListener('click', openMoreDrawer);
    if (moreClose) moreClose.addEventListener('click', closeMoreDrawer);
    if (moreBackdrop) moreBackdrop.addEventListener('click', closeMoreDrawer);
  }

  // ==================== Init ====================
  async function init() {
    bindEvents();

    const activeLang = global.ATOZ_I18N.getLang();
    const [zonesData, marineData, weatherData, alertsData, liveWarningsData, forecastData] = await Promise.all([
      global.ATOZ_FISHING_SERVICE.getFishingZones(),
      global.ATOZ_MARINE_SERVICE.getMarineConditions(),
      global.ATOZ_WEATHER_SERVICE.getWeatherData(),
      global.ATOZ_WEATHER_SERVICE.getAlerts(),
      global.ATOZ_WEATHER_SERVICE.getLiveWarnings(activeLang),
      global.ATOZ_FISHING_SERVICE.getFishForecast()
    ]);

    state.zonesData = zonesData;
    state.marineData = marineData;
    state.weatherData = weatherData;
    state.alertsData = alertsData;
    state.liveWarningsData = liveWarningsData;
    state.forecastData = forecastData;

    if (global.ATOZ_MAP) {
      global.ATOZ_MAP.initMap(zonesData.zones || []);
    }

    applyTranslations();
    navigateTo(resolveInitialRoute(), false);
    observeReveals();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
