import {
  DEFAULT_HOME_CITY,
  DEFAULT_SETTINGS,
  TEMPERATURE_UNIT_OPTIONS,
  DATA_SOURCE_MODE_OPTIONS,
} from '../context/SettingsContext.js';

const SETTINGS_STORAGE_KEY = 'akas.settings.v1';

const ALLOWED_TEMPERATURE_UNITS = TEMPERATURE_UNIT_OPTIONS.map((option) => option.value);
const ALLOWED_DATA_SOURCE_MODES = DATA_SOURCE_MODE_OPTIONS.map((option) => option.value);
const ALLOWED_THEME_MODES = ['dark', 'light'];
const ALLOWED_MAP_LAYERS = [
  'precipitation_new',
  'clouds_new',
  'temp_new',
  'wind_new',
  'none',
];

export const MAP_LAYER_OPTIONS = [
  { value: 'precipitation_new', label: 'Precipitation' },
  { value: 'clouds_new', label: 'Cloud cover' },
  { value: 'temp_new', label: 'Temperature' },
  { value: 'wind_new', label: 'Wind speed' },
  { value: 'none', label: 'No overlay' },
];

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function sanitizeCityRecord(candidate, fallbackCity) {
  if (!candidate || typeof candidate !== 'object') {
    return fallbackCity;
  }

  const cityName = typeof candidate.cityName === 'string' ? candidate.cityName.trim() : '';

  if (!cityName) {
    return fallbackCity;
  }

  return {
    cityName,
    countryName: typeof candidate.countryName === 'string' ? candidate.countryName : '',
    countryCode: typeof candidate.countryCode === 'string' ? candidate.countryCode : '',
    latitude: isFiniteNumber(candidate.latitude) ? candidate.latitude : null,
    longitude: isFiniteNumber(candidate.longitude) ? candidate.longitude : null,
  };
}

function sanitizeSettings(candidate) {
  if (!candidate || typeof candidate !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }

  return {
    weatherApiKey:
      typeof candidate.weatherApiKey === 'string' ? candidate.weatherApiKey.trim() : '',
    mapTilerApiKey:
      typeof candidate.mapTilerApiKey === 'string' ? candidate.mapTilerApiKey.trim() : '',
    temperatureUnit: ALLOWED_TEMPERATURE_UNITS.includes(candidate.temperatureUnit)
      ? candidate.temperatureUnit
      : DEFAULT_SETTINGS.temperatureUnit,
    themeMode: ALLOWED_THEME_MODES.includes(candidate.themeMode)
      ? candidate.themeMode
      : DEFAULT_SETTINGS.themeMode,
    dataSourceMode: ALLOWED_DATA_SOURCE_MODES.includes(candidate.dataSourceMode)
      ? candidate.dataSourceMode
      : DEFAULT_SETTINGS.dataSourceMode,
    mapWeatherLayer: ALLOWED_MAP_LAYERS.includes(candidate.mapWeatherLayer)
      ? candidate.mapWeatherLayer
      : DEFAULT_SETTINGS.mapWeatherLayer,
    homeCity: sanitizeCityRecord(candidate.homeCity, DEFAULT_HOME_CITY),
    isDemoSourceNoticeDismissed: candidate.isDemoSourceNoticeDismissed === true,
    hasResolvedInitialLocation: candidate.hasResolvedInitialLocation === true,
    isHomeCityUserSelected: candidate.isHomeCityUserSelected === true,
  };
}

function sanitizeFavoriteCities(candidate) {
  if (!Array.isArray(candidate)) {
    return [];
  }

  const seenCityKeys = new Set();

  return candidate
    .map((entry) => {
      if (!entry || typeof entry !== 'object') {
        return null;
      }

      const cityName = typeof entry.cityName === 'string' ? entry.cityName.trim() : '';

      if (!cityName) {
        return null;
      }

      const latitude = isFiniteNumber(entry.latitude) ? entry.latitude : null;
      const longitude = isFiniteNumber(entry.longitude) ? entry.longitude : null;
      const cityKey =
        typeof entry.cityKey === 'string' && entry.cityKey
          ? entry.cityKey
          : buildFavoriteCityKey({ cityName, countryCode: entry.countryCode, latitude, longitude });

      if (seenCityKeys.has(cityKey)) {
        return null;
      }

      seenCityKeys.add(cityKey);

      return {
        cityKey,
        cityName,
        countryName: typeof entry.countryName === 'string' ? entry.countryName : '',
        countryCode: typeof entry.countryCode === 'string' ? entry.countryCode : '',
        latitude,
        longitude,
        addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : new Date().toISOString(),
      };
    })
    .filter(Boolean)
    .slice(0, 12);
}

export function buildFavoriteCityKey({ cityName, countryCode, latitude, longitude }) {
  const normalizedName = String(cityName ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  const normalizedCountry = String(countryCode ?? '')
    .trim()
    .toLowerCase();

  if (isFiniteNumber(latitude) && isFiniteNumber(longitude)) {
    return `${normalizedName}:${normalizedCountry}:${latitude.toFixed(2)}:${longitude.toFixed(2)}`;
  }

  return `${normalizedName}:${normalizedCountry}`;
}

export function loadPersistedApplicationState() {
  const emptyState = {
    settings: { ...DEFAULT_SETTINGS },
    favoriteCities: [],
  };

  try {
    const rawValue = window.localStorage.getItem(SETTINGS_STORAGE_KEY);

    if (!rawValue) {
      return emptyState;
    }

    const parsedValue = JSON.parse(rawValue);

    return {
      settings: sanitizeSettings(parsedValue?.settings),
      favoriteCities: sanitizeFavoriteCities(parsedValue?.favoriteCities),
    };
  } catch (error) {
    // Corrupted or blocked storage must never break the first render.
    console.warn('Unable to read saved weather dashboard preferences:', error);
    return emptyState;
  }
}

export function savePersistedApplicationState(settings, favoriteCities) {
  try {
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        settings: sanitizeSettings(settings),
        favoriteCities: sanitizeFavoriteCities(favoriteCities),
      }),
    );
  } catch (error) {
    console.warn('Unable to save weather dashboard preferences:', error);
  }
}

export function clearPersistedApplicationState() {
  try {
    window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
  } catch (error) {
    console.warn('Unable to clear saved weather dashboard preferences:', error);
  }
}
