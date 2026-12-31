/**
 * A to Z Fisher — Central Demo Data Store (Phase 1)
 *
 * IMPORTANT:
 * All datasets in this file are SAMPLE / DEMO data for Phase 1.
 * In future phases, backend services in `/services/` will fetch live data
 * from verified marine, meteorological, and oceanographic APIs while keeping
 * this exact response shape so the frontend requires zero redesign.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ATOZ_DEMO_DATA = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const meta = {
    phase: 1,
    isDemo: true,
    notice: {
      en: 'Phase 1 Demo Data — Not Live Marine Data',
      si: 'Phase 1 නිරූපණ දත්ත — සජීවී සමුද්‍ර දත්ත නොවේ',
      ta: 'கட்டம் 1 மாதிரி தரவு — நேரடி கடல் தரவு அல்ல'
    },
    lastUpdatedLabel: {
      en: 'Sample Dataset (Phase 1)',
      si: 'නියැදි දත්ත කට්ටලය (Phase 1)',
      ta: 'மாதிரி தரவுத்தொகுப்பு (கட்டம் 1)'
    }
  };

  const fishingZones = [
    {
      id: 'galle',
      name: { en: 'Galle Offshore Zone', si: 'ගාල්ල මුහුදු කලාපය', ta: 'காலி கடல் மண்டலம்' },
      harbor: { en: 'Galle', si: 'ගාල්ල', ta: 'காலி' },
      lat: 5.93,
      lng: 80.16,
      harborLat: 6.0328,
      harborLng: 80.217,
      radiusMeters: 16000,
      potential: 'high',
      distanceNm: 8.5,
      depthRange: '60 – 180 m',
      seaTempC: 28,
      waveHeightM: 1.2,
      windKmh: 18,
      targetSpecies: ['yellowfin-tuna', 'skipjack-tuna'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'matara',
      name: { en: 'Matara Deep Shelf', si: 'මාතර ගැඹුරු මුහුදු කලාපය', ta: 'மாத்தறை ஆழ்கடல் மண்டலம்' },
      harbor: { en: 'Matara', si: 'මාතර', ta: 'மாத்தறை' },
      lat: 5.83,
      lng: 80.55,
      harborLat: 5.9485,
      harborLng: 80.5353,
      radiusMeters: 15000,
      potential: 'high',
      distanceNm: 9.2,
      depthRange: '70 – 200 m',
      seaTempC: 28,
      waveHeightM: 1.3,
      windKmh: 19,
      targetSpecies: ['yellowfin-tuna', 'skipjack-tuna'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'tangalle',
      name: { en: 'Tangalle Coastal Bank', si: 'තංගල්ල වෙරළබඩ කලාපය', ta: 'தங்கல்லை கடலோர மண்டலம்' },
      harbor: { en: 'Tangalle', si: 'තංගල්ල', ta: 'தங்கல்லை' },
      lat: 5.92,
      lng: 80.86,
      harborLat: 6.024,
      harborLng: 80.7911,
      radiusMeters: 14000,
      potential: 'medium',
      distanceNm: 7.0,
      depthRange: '40 – 110 m',
      seaTempC: 28,
      waveHeightM: 1.3,
      windKmh: 20,
      targetSpecies: ['skipjack-tuna', 'mackerel'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'hambantota',
      name: { en: 'Hambantota Marine Belt', si: 'හම්බන්තොට සමුද්‍ර තීරය', ta: 'அம்பாந்தோட்டை கடல் பகுதி' },
      harbor: { en: 'Hambantota', si: 'හම්බන්තොට', ta: 'அம்பாந்தோட்டை' },
      lat: 6.03,
      lng: 81.2,
      harborLat: 6.1246,
      harborLng: 81.1185,
      radiusMeters: 14500,
      potential: 'normal',
      distanceNm: 7.8,
      depthRange: '30 – 90 m',
      seaTempC: 28,
      waveHeightM: 1.4,
      windKmh: 21,
      targetSpecies: ['mackerel', 'sardines'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'colombo',
      name: { en: 'Colombo West Offshore', si: 'කොළඹ බටහිර මුහුදු කලාපය', ta: 'கொழும்பு மேற்கு கடல் மண்டலம்' },
      harbor: { en: 'Colombo', si: 'කොළඹ', ta: 'கொழும்பு' },
      lat: 6.94,
      lng: 79.71,
      harborLat: 6.9497,
      harborLng: 79.845,
      radiusMeters: 15000,
      potential: 'medium',
      distanceNm: 8.0,
      depthRange: '35 – 100 m',
      seaTempC: 28,
      waveHeightM: 1.1,
      windKmh: 16,
      targetSpecies: ['mackerel', 'sardines', 'skipjack-tuna'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'negombo',
      name: { en: 'Negombo Reef & Shelf', si: 'මීගමුව කොරල් සහ ගැඹුරු කලාපය', ta: 'நீர்கொழும்பு கடல் திட்டு மண்டலம்' },
      harbor: { en: 'Negombo', si: 'මීගමුව', ta: 'நீர்கொழும்பு' },
      lat: 7.23,
      lng: 79.68,
      harborLat: 7.2083,
      harborLng: 79.8358,
      radiusMeters: 15500,
      potential: 'high',
      distanceNm: 9.0,
      depthRange: '45 – 140 m',
      seaTempC: 28,
      waveHeightM: 1.1,
      windKmh: 15,
      targetSpecies: ['yellowfin-tuna', 'mackerel'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'trincomalee',
      name: { en: 'Trincomalee Canyon Edge', si: 'ත්‍රිකුණාමලය ගැඹුරු මුහුදු දාරය', ta: 'திருகோணமலை ஆழ்கடல் விளிம்பு' },
      harbor: { en: 'Trincomalee', si: 'ත්‍රිකුණාමලය', ta: 'திருகோணமலை' },
      lat: 8.56,
      lng: 81.36,
      harborLat: 8.5711,
      harborLng: 81.2335,
      radiusMeters: 17000,
      potential: 'high',
      distanceNm: 7.5,
      depthRange: '80 – 250 m',
      seaTempC: 28,
      waveHeightM: 1.0,
      windKmh: 16,
      targetSpecies: ['yellowfin-tuna', 'skipjack-tuna'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'batticaloa',
      name: { en: 'Batticaloa East Shelf', si: 'මඩකලපුව නැගෙනහිර කලාපය', ta: 'மட்டக்களப்பு கிழக்கு மண்டலம்' },
      harbor: { en: 'Batticaloa', si: 'මඩකලපුව', ta: 'மட்டக்களப்பு' },
      lat: 7.75,
      lng: 81.82,
      harborLat: 7.717,
      harborLng: 81.7,
      radiusMeters: 14500,
      potential: 'medium',
      distanceNm: 7.2,
      depthRange: '35 – 120 m',
      seaTempC: 28,
      waveHeightM: 1.2,
      windKmh: 18,
      targetSpecies: ['skipjack-tuna', 'mackerel'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    },
    {
      id: 'jaffna',
      name: { en: 'Jaffna Northern Waters', si: 'යාපනය උතුරු මුහුදු කලාපය', ta: 'யாழ்ப்பாணம் வடக்கு கடல் பகுதி' },
      harbor: { en: 'Jaffna', si: 'යාපනය', ta: 'யாழ்ப்பாணம்' },
      lat: 9.84,
      lng: 80.02,
      harborLat: 9.6615,
      harborLng: 80.0255,
      radiusMeters: 14000,
      potential: 'normal',
      distanceNm: 6.5,
      depthRange: '15 – 45 m',
      seaTempC: 29,
      waveHeightM: 0.9,
      windKmh: 17,
      targetSpecies: ['sardines', 'mackerel'],
      isDemo: true,
      demoLabel: 'Demo Fishing Zone – Not Live Data'
    }
  ];

  const marineConditions = {
    isDemo: true,
    demoLabel: 'DEMO DATA',
    summary: {
      waveHeight: {
        value: '1.2 m',
        numericValue: 1.2,
        unit: 'm',
        detail: {
          en: 'Gentle to moderate swell',
          si: 'සාමාන්‍ය රළ මට්ටම',
          ta: 'மிதமான அலை உயரம்'
        }
      },
      windSpeed: {
        value: '18 km/h',
        numericValue: 18,
        unit: 'km/h',
        direction: 'ENE',
        detail: {
          en: 'Steady ENE breeze',
          si: 'ඊසානදිග සුළඟ (ENE)',
          ta: 'சீரான கிழக்கு-வடகிழக்கு காற்று'
        }
      },
      seaTemperature: {
        value: '28°C',
        numericValue: 28,
        unit: '°C',
        detail: {
          en: 'Warm surface layer',
          si: 'උණුසුම් මතුපිට ජලය',
          ta: 'வெதுவெதுப்பான மேற்பரப்பு நீர்'
        }
      },
      seaCondition: {
        code: 'moderate',
        label: {
          en: 'Moderate',
          si: 'මධ්‍යම (Moderate)',
          ta: 'மிதமான (Moderate)'
        },
        detail: {
          en: 'Suitable for small & multi-day craft with caution',
          si: 'කුඩා හා බහුදින යාත්‍රා සඳහා සාමාන්‍ය තත්ත්වය',
          ta: 'சிறிய மற்றும் பலநாள் படகுகளுக்கு மிதமான நிலை'
        }
      },
      visibility: {
        code: 'good',
        label: {
          en: 'Good',
          si: 'හොඳයි (Good)',
          ta: 'நல்லது (Good)'
        },
        detail: {
          en: 'Clear horizon (~12 km)',
          si: 'පැහැදිලි දෘශ්‍යතාව (~12 km)',
          ta: 'தெளிவான பார்வைத்திறன் (~12 km)'
        }
      }
    },
    stations: [
      { id: 'galle', name: { en: 'Galle', si: 'ගාල්ල', ta: 'காலி' }, wave: '1.2 m', wind: '18 km/h', temp: '28°C', condition: 'moderate', visibility: 'good' },
      { id: 'colombo', name: { en: 'Colombo', si: 'කොළඹ', ta: 'கொழும்பு' }, wave: '1.1 m', wind: '16 km/h', temp: '28°C', condition: 'moderate', visibility: 'good' },
      { id: 'negombo', name: { en: 'Negombo', si: 'මීගමුව', ta: 'நீர்கொழும்பு' }, wave: '1.1 m', wind: '15 km/h', temp: '28°C', condition: 'moderate', visibility: 'good' },
      { id: 'trincomalee', name: { en: 'Trincomalee', si: 'ත්‍රිකුණාමලය', ta: 'திருகோணமலை' }, wave: '1.0 m', wind: '16 km/h', temp: '28°C', condition: 'calm', visibility: 'good' },
      { id: 'hambantota', name: { en: 'Hambantota', si: 'හම්බන්තොට', ta: 'அம்பாந்தோட்டை' }, wave: '1.4 m', wind: '21 km/h', temp: '28°C', condition: 'moderate', visibility: 'good' },
      { id: 'jaffna', name: { en: 'Jaffna', si: 'යාපනය', ta: 'யாழ்ப்பாணம்' }, wave: '0.9 m', wind: '17 km/h', temp: '29°C', condition: 'calm', visibility: 'good' }
    ]
  };

  const weatherData = {
    isDemo: true,
    demoLabel: 'Demo Weather Data',
    current: {
      temperature: { value: '29°C', feelsLike: '32°C' },
      wind: { value: '18 km/h', direction: 'ENE' },
      rainProbability: { value: '20%', numericValue: 20 },
      cloudCondition: {
        en: 'Partly Cloudy',
        si: 'අර්ධ වශයෙන් වළාකුළු සහිත',
        ta: 'ஓரளவு மேகமூட்டம்'
      },
      sunrise: '06:08 AM',
      sunset: '06:18 PM',
      humidity: '76%',
      pressure: '1011 hPa'
    },
    hourlyDemo: [
      { time: '06:00', temp: '26°C', wind: '14 km/h', rain: '10%', icon: 'sunrise' },
      { time: '09:00', temp: '28°C', wind: '16 km/h', rain: '15%', icon: 'sun' },
      { time: '12:00', temp: '30°C', wind: '18 km/h', rain: '20%', icon: 'partly-cloudy' },
      { time: '15:00', temp: '29°C', wind: '20 km/h', rain: '25%', icon: 'partly-cloudy' },
      { time: '18:00', temp: '27°C', wind: '17 km/h', rain: '20%', icon: 'sunset' },
      { time: '21:00', temp: '26°C', wind: '15 km/h', rain: '15%', icon: 'moon' }
    ]
  };

  const alerts = {
    isDemo: true,
    badge: 'Demo Alert',
    activeStatus: {
      status: 'clear',
      headline: {
        en: 'No active marine warning',
        si: 'සක්‍රීය සමුද්‍ර අනතුරු ඇඟවීම් නොමැත',
        ta: 'செயலில் கடல் எச்சரிக்கை எதுவுமில்லை'
      },
      description: {
        en: 'This is a Phase 1 demonstration status. Always check official Sri Lanka Department of Meteorology & Disaster Management Centre bulletins before heading out to sea.',
        si: 'මෙය Phase 1 නිරූපණ (Demo) තත්ත්වයකි. මුහුදු යාමට පෙර සැමවිටම ශ්‍රී ලංකා කාලගුණ විද්‍යා දෙපාර්තමේන්තුවේ සහ ආපදා කළමනාකරණ මධ්‍යස්ථානයේ නිල නිවේදන පරීක්ෂා කරන්න.',
        ta: 'இது கட்டம் 1 மாதிரி (Demo) நிலையாகும். கடலுக்குச் செல்லும் முன் இலங்கை வானிலை ஆய்வுத் திணைக்களம் மற்றும் பேரிடர் மேலாண்மை மையத்தின் அதிகாரப்பூர்வ அறிவிப்புகளைச் சரிபார்க்கவும்.'
      }
    },
    exampleWarnings: [
      {
        id: 'strong-wind',
        isExample: true,
        severity: 'warning',
        title: {
          en: 'Strong Wind',
          si: 'තද සුළං (Strong Wind)',
          ta: 'பலத்த காற்று (Strong Wind)'
        },
        metric: '45 – 55 km/h (Example)',
        description: {
          en: 'Sample advisory format: Sudden gusty winds may affect small fiber-glass boats in open deep waters.',
          si: 'නියැදි අනතුරු ඇඟවීමේ ආකෘතිය: ගැඹුරු මුහුදේදී කුඩා ධීවර යාත්‍රාවලට තද සුළං බලපෑම් ඇතිවිය හැක.',
          ta: 'மாதிரி எச்சரிக்கை வடிவம்: ஆழ்கடலில் சிறிய மீன்பிடி படகுகளுக்கு திடீர் பலத்த காற்று பாதிப்பை ஏற்படுத்தலாம்.'
        }
      },
      {
        id: 'high-waves',
        isExample: true,
        severity: 'danger',
        title: {
          en: 'High Waves',
          si: 'උස් රළ (High Waves)',
          ta: 'உயர் அலைகள் (High Waves)'
        },
        metric: '2.5 – 3.5 m (Example)',
        description: {
          en: 'Sample advisory format: Rough sea swells expected along southern and western harbor approaches.',
          si: 'නියැදි අනතුරු ඇඟවීමේ ආකෘතිය: දකුණු සහ බටහිර වෙරළ තීරයේ රළු මුහුදු රළ ඇතිවිය හැක.',
          ta: 'மாதிரி எச்சரிக்கை வடிவம்: தெற்கு மற்றும் மேற்கு கடலோரப் பகுதிகளில் கடல் அலைகள் உயரக்கூடும்.'
        }
      },
      {
        id: 'thunderstorm',
        isExample: true,
        severity: 'caution',
        title: {
          en: 'Thunderstorm',
          si: 'ගිගුරුම් සහිත වැසි (Thunderstorm)',
          ta: 'இடியுடன் கூடிய மழை (Thunderstorm)'
        },
        metric: 'Squalls & Lightning (Example)',
        description: {
          en: 'Sample advisory format: Localized marine thunderstorms can reduce visibility and cause rapid wind shifts.',
          si: 'නියැදි අනතුරු ඇඟවීමේ ආකෘතිය: අකුණු සහ තද වැසි සමඟ දෘශ්‍යතාව අඩු වී සුළං දිශාව වෙනස් විය හැක.',
          ta: 'மாதிரி எச்சரிக்கை வடிவம்: இடியுடன் கூடிய மழையால் பார்வைத்திறன் குறைந்து காற்றின் திசை மாறக்கூடும்.'
        }
      }
    ]
  };

  const fishForecast = {
    isDemo: true,
    label: 'Demo Forecast',
    explanation: {
      en: 'This is demonstration data. Real fishing forecasts will be connected to verified marine data sources in a future phase.',
      si: 'මෙය නිරූපණ දත්තයකි. ඉදිරි අදියරේදී සත්‍යාපිත සමුද්‍ර දත්ත මූලාශ්‍ර හරහා සැබෑ මසුන් පුරෝකථන සම්බන්ධ කෙරේ.',
      ta: 'இது மாதிரி தரவு மட்டுமே. அடுத்த கட்டத்தில் சரிபார்க்கப்பட்ட கடல் தரவு ஆதாரங்களுடன் உண்மையான மீன் கணிப்புகள் இணைக்கப்படும்.'
    },
    species: [
      {
        id: 'yellowfin-tuna',
        name: { en: 'Yellowfin Tuna', si: 'කෙළවල්ලා (Yellowfin Tuna)', ta: 'கெளவல்லா சூரை (Yellowfin Tuna)' },
        potential: 'high',
        depth: '50 – 180 m',
        bestZones: { en: 'Galle, Matara, Trincomalee, Negombo', si: 'ගාල්ල, මාතර, ත්‍රිකුණාමලය, මීගමුව', ta: 'காலி, மாத்தறை, திருகோணமலை, நீர்கொழும்பு' },
        notes: {
          en: 'Demo indicator based on warm 28°C offshore thermal edge.',
          si: '28°C උණුසුම් ගැඹුරු මුහුදු කලාප මත පදනම් වූ නිරූපණ දර්ශකයකි.',
          ta: '28°C வெப்பநிலை ஆழ்கடல் பகுதியை அடிப்படையாகக் கொண்ட மாதிரி கணிப்பு.'
        }
      },
      {
        id: 'skipjack-tuna',
        name: { en: 'Skipjack Tuna', si: 'බලයා (Skipjack Tuna)', ta: 'பலையா சூரை (Skipjack Tuna)' },
        potential: 'high',
        depth: '20 – 100 m',
        bestZones: { en: 'Galle, Matara, Tangalle, Batticaloa', si: 'ගාල්ල, මාතර, තංගල්ල, මඩකලපුව', ta: 'காலி, மாத்தறை, தங்கல்லை, மட்டக்களப்பு' },
        notes: {
          en: 'Demo indicator along southern & eastern offshore currents.',
          si: 'දකුණු හා නැගෙනහිර මුහුදු දියවැල් ආශ්‍රිත නිරූපණ දර්ශකයකි.',
          ta: 'தெற்கு மற்றும் கிழக்கு கடல் நீரோட்டங்களின் மாதிரி கணிப்பு.'
        }
      },
      {
        id: 'mackerel',
        name: { en: 'Mackerel', si: 'කුම්බලා / බොල්ලා (Mackerel)', ta: 'கும்பலா / அயிலை (Mackerel)' },
        potential: 'medium',
        depth: '10 – 50 m',
        bestZones: { en: 'Colombo, Negombo, Batticaloa', si: 'කොළඹ, මීගමුව, මඩකලපුව', ta: 'கொழும்பு, நீர்கொழும்பு, மட்டக்களப்பு' },
        notes: {
          en: 'Demo indicator for coastal shelf & mid-water nets.',
          si: 'වෙරළබඩ තටාක ප්‍රදේශ සඳහා නිරූපණ දර්ශකයකි.',
          ta: 'கடலோரப் பகுதிகளுக்கான மாதிரி கணிப்பு.'
        }
      },
      {
        id: 'sardines',
        name: { en: 'Sardines', si: 'සාලයා / සූඩයා (Sardines)', ta: 'சாலா / சூடை (Sardines)' },
        potential: 'low',
        depth: '5 – 30 m',
        bestZones: { en: 'Hambantota, Jaffna, Colombo', si: 'හම්බන්තොට, යාපනය, කොළඹ', ta: 'அம்பாந்தோட்டை, யாழ்ப்பாணம், கொழும்பு' },
        notes: {
          en: 'Demo indicator showing lower near-shore shoal activity.',
          si: 'වෙරළ ආසන්න කලාපවල අඩු නිරූපණ දර්ශකයකි.',
          ta: 'கடற்கரையோரப் பகுதிகளில் குறைந்த அளவு மாதிரி கணிப்பு.'
        }
      }
    ]
  };

  return {
    meta,
    fishingZones,
    marineConditions,
    weatherData,
    alerts,
    fishForecast
  };
});
