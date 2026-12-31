/**
 * A to Z Fisher — Leaflet + OpenStreetMap Fishing Map Controller (Phase 1 Demo)
 */
(function (global) {
  'use strict';

  const SRI_LANKA_CENTER = [7.85, 80.75];
  const SRI_LANKA_ZOOM = 8;
  const SRI_LANKA_BOUNDS = [
    [5.55, 79.35],
    [10.05, 82.05]
  ];

  const POTENTIAL_COLORS = {
    high: { stroke: '#16a34a', fill: '#22c55e' },
    medium: { stroke: '#ca8a04', fill: '#eab308' },
    normal: { stroke: '#0284c7', fill: '#0ea5e9' }
  };

  let map = null;
  let zonesLayer = null;
  let userMarker = null;
  let allZones = [];
  let activeFilter = 'all';
  let hasFittedOnShow = false;
  const markerById = new Map();

  function getPotentialLabel(potential) {
    const i18n = global.ATOZ_I18N;
    if (potential === 'high') return i18n.t('map.legendHigh');
    if (potential === 'medium') return i18n.t('map.legendMedium');
    return i18n.t('map.legendNormal');
  }

  function resolveFishTypes(speciesIds) {
    const i18n = global.ATOZ_I18N;
    const list = (global.ATOZ_DEMO_DATA &&
      global.ATOZ_DEMO_DATA.fishForecast &&
      global.ATOZ_DEMO_DATA.fishForecast.species) || [];

    return (speciesIds || [])
      .map((id) => {
        const match = list.find((s) => s.id === id);
        return match ? i18n.pick(match.name) : id;
      })
      .join(', ');
  }

  function buildPopupHtml(zone) {
    const i18n = global.ATOZ_I18N;
    const zoneName = i18n.pick(zone.name);
    const harborName = i18n.pick(zone.harbor);
    const potentialLabel = getPotentialLabel(zone.potential);
    const fishTypes = resolveFishTypes(zone.targetSpecies);
    const lastUpdated = (global.ATOZ_DEMO_DATA &&
      global.ATOZ_DEMO_DATA.meta &&
      i18n.pick(global.ATOZ_DEMO_DATA.meta.lastUpdatedLabel)) || 'Sample Dataset (Phase 1)';

    return `
      <div class="map-popup">
        <span class="map-popup__badge">Demo Fishing Zone – Not Live Data</span>
        <h3 class="map-popup__title">${zoneName}</h3>
        <div class="map-popup__rows">
          <div><strong>${i18n.t('map.popupLocation')}:</strong> ${harborName} (~${zone.distanceNm} nm, ${zone.depthRange})</div>
          <div><strong>${i18n.t('map.popupPotential')}:</strong> <span class="potential-badge potential-badge--${zone.potential}">${potentialLabel}</span></div>
          <div><strong>${i18n.t('map.popupDemoStatus')}:</strong> Demo Fishing Zone – Not Live Data</div>
          <div><strong>${i18n.t('map.popupUpdated')}:</strong> ${lastUpdated}</div>
          <div><strong>${i18n.t('map.popupFish')}:</strong> ${fishTypes}</div>
        </div>
      </div>
    `;
  }

  function initMap(zones) {
    allZones = zones || [];
    const container = document.getElementById('fishing-map-canvas');
    if (!container) return;

    if (typeof global.L === 'undefined') {
      container.innerHTML = '<div style="padding:24px;text-align:center;">Map library failed to load. Please check internet connection.</div>';
      return;
    }

    if (!map) {
      map = global.L.map(container, {
        center: SRI_LANKA_CENTER,
        zoom: SRI_LANKA_ZOOM,
        zoomControl: true,
        scrollWheelZoom: false
      });

      global.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);

      zonesLayer = global.L.layerGroup().addTo(map);
      bindControls();
    }

    renderZones();
  }

  function renderZones() {
    if (!map || !zonesLayer) return;
    zonesLayer.clearLayers();
    markerById.clear();

    const filtered = activeFilter === 'all'
      ? allZones
      : allZones.filter((z) => z.potential === activeFilter);

    filtered.forEach((zone) => {
      const palette = POTENTIAL_COLORS[zone.potential] || POTENTIAL_COLORS.normal;

      const circle = global.L.circle([zone.lat, zone.lng], {
        radius: zone.radiusMeters || 14000,
        color: palette.stroke,
        weight: 2,
        fillColor: palette.fill,
        fillOpacity: 0.2
      });

      const icon = global.L.divIcon({
        className: 'pulse-marker-wrap',
        html: `<div class="pulse-marker pulse-marker--${zone.potential}" title="${global.ATOZ_I18N.pick(zone.name)}"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = global.L.marker([zone.lat, zone.lng], { icon });
      const popupHtml = buildPopupHtml(zone);
      circle.bindPopup(popupHtml);
      marker.bindPopup(popupHtml);

      circle.addTo(zonesLayer);
      marker.addTo(zonesLayer);
      markerById.set(zone.id, marker);
    });

    renderZoneCards(filtered);
  }

  function renderZoneCards(zones) {
    const grid = document.getElementById('map-zones-grid');
    if (!grid) return;

    const i18n = global.ATOZ_I18N;
    const countHeading = document.querySelector('[data-i18n="map.zonesListTitle"]');
    if (countHeading) {
      countHeading.textContent = `${i18n.t('map.zonesListTitle')} (${zones.length})`;
    }

    grid.innerHTML = zones
      .map((zone) => `
        <button type="button" class="zone-card" data-zone-id="${zone.id}">
          <div class="zone-card__head">
            <h3 class="zone-card__title">${i18n.pick(zone.name)}</h3>
            <span class="potential-badge potential-badge--${zone.potential}">${getPotentialLabel(zone.potential)}</span>
          </div>
          <span class="demo-pill demo-pill--sm">Demo Fishing Zone – Not Live Data</span>
          <div class="zone-card__meta">
            <span><strong>${i18n.pick(zone.harbor)}</strong> (${zone.distanceNm} nm)</span>
            <span>${zone.depthRange}</span>
            <span>Wave: ${zone.waveHeightM} m</span>
            <span>Temp: ${zone.seaTempC}°C</span>
          </div>
        </button>
      `)
      .join('');

    grid.querySelectorAll('.zone-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-zone-id');
        focusZone(id);
      });
    });
  }

  function focusZone(zoneId) {
    const zone = allZones.find((z) => z.id === zoneId);
    if (!zone || !map) return;

    map.flyTo([zone.lat, zone.lng], 10, { duration: 0.7 });
    const marker = markerById.get(zoneId);
    if (marker) {
      setTimeout(() => marker.openPopup(), 450);
    }
    const canvas = document.getElementById('fishing-map-canvas');
    if (canvas) {
      canvas.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function resetSriLankaView() {
    if (!map) return;
    map.fitBounds(SRI_LANKA_BOUNDS, { padding: [22, 22], animate: true });
  }

  function showLocationStatus(message) {
    const box = document.getElementById('map-location-status');
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
  }

  function locateUser() {
    const i18n = global.ATOZ_I18N;
    if (!navigator.geolocation) {
      showLocationStatus(i18n.t('map.locationError'));
      return;
    }

    showLocationStatus(i18n.t('map.locating'));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (map) {
          if (userMarker) map.removeLayer(userMarker);
          userMarker = global.L.circleMarker([latitude, longitude], {
            radius: 9,
            color: '#ffffff',
            weight: 3,
            fillColor: '#0f172a',
            fillOpacity: 1
          })
            .addTo(map)
            .bindPopup(`<strong>${i18n.t('map.myLocation')}</strong><br>${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
            .openPopup();

          map.flyTo([latitude, longitude], 10, { duration: 0.8 });
        }
        showLocationStatus(`${i18n.t('map.located')} (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`);
      },
      () => {
        showLocationStatus(i18n.t('map.locationError'));
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function bindControls() {
    const btnUser = document.getElementById('btn-user-location');
    const btnReset = document.getElementById('btn-srilanka-view');
    const chips = document.querySelectorAll('.filter-chip');

    if (btnUser) btnUser.addEventListener('click', locateUser);
    if (btnReset) btnReset.addEventListener('click', resetSriLankaView);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        activeFilter = chip.getAttribute('data-potential') || 'all';
        renderZones();
      });
    });
  }

  function invalidateSize() {
    if (map) {
      setTimeout(() => {
        map.invalidateSize();
        if (!hasFittedOnShow) {
          map.fitBounds(SRI_LANKA_BOUNDS, { padding: [22, 22], animate: false });
          hasFittedOnShow = true;
        }
      }, 120);
    }
  }

  function refreshLanguage() {
    renderZones();
  }

  global.ATOZ_MAP = {
    initMap,
    invalidateSize,
    refreshLanguage,
    focusZone,
    resetSriLankaView
  };
})(window);
