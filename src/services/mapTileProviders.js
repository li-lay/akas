const OPEN_STREET_MAP_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OPEN_STREET_MAP_ATTRIBUTION = '&copy; OpenStreetMap contributors';
const MAP_TILER_ATTRIBUTION = '&copy; MapTiler &copy; OpenStreetMap contributors';
const OPEN_WEATHER_MAP_ATTRIBUTION = '&copy; OpenWeatherMap';

/**
 * A key is optional here: OpenStreetMap serves the base map for free, and
 * MapTiler is only used when the user pastes their own key for a nicer style.
 */
export function buildBaseMapTileConfiguration(mapTilerApiKey) {
  const trimmedApiKey = String(mapTilerApiKey ?? '').trim();

  if (trimmedApiKey) {
    return {
      tileUrlTemplate:
        `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png` +
        `?key=${encodeURIComponent(trimmedApiKey)}`,
      attribution: MAP_TILER_ATTRIBUTION,
      providerLabel: 'MapTiler',
      maximumZoomLevel: 20,
    };
  }

  return {
    tileUrlTemplate: OPEN_STREET_MAP_TILE_URL,
    attribution: OPEN_STREET_MAP_ATTRIBUTION,
    providerLabel: 'OpenStreetMap',
    maximumZoomLevel: 19,
  };
}

/**
 * Weather layers come from OpenWeatherMap and reuse the same API key the
 * user already saved for weather data.
 */
export function buildWeatherOverlayTileConfiguration({ layerId, weatherApiKey }) {
  const trimmedApiKey = String(weatherApiKey ?? '').trim();

  if (!layerId || layerId === 'none' || !trimmedApiKey) {
    return null;
  }

  return {
    tileUrlTemplate:
      `https://tile.openweathermap.org/map/${layerId}/{z}/{x}/{y}.png` +
      `?appid=${encodeURIComponent(trimmedApiKey)}`,
    attribution: OPEN_WEATHER_MAP_ATTRIBUTION,
    opacity: 0.75,
  };
}
