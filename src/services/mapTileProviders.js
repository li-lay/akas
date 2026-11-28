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
 * Temperature and cloud tiles paint an opaque wash over every pixel, so they
 * need a lower layer opacity to keep streets and labels readable underneath.
 * Precipitation and wind are sparse, so they can sit at nearly full strength.
 */
const WEATHER_OVERLAY_OPACITY_BY_LAYER = {
  precipitation_new: 0.95,
  wind_new: 0.9,
  clouds_new: 0.55,
  temp_new: 0.62,
};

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
    // The CSS filter on .weather-overlay-tiles lifts saturation and contrast;
    // per-layer opacity keeps the base map legible under opaque layers.
    opacity: WEATHER_OVERLAY_OPACITY_BY_LAYER[layerId] ?? 0.9,
    className: 'weather-overlay-tiles',
  };
}

/**
 * Legend metadata so the overlay reads as data instead of decoration.
 */
const WEATHER_OVERLAY_LEGENDS = {
  precipitation_new: {
    label: 'Precipitation intensity',
    minimumLabel: 'Light',
    maximumLabel: 'Heavy',
    colorStops: ['#7dd3fc', '#2563eb', '#7c3aed'],
  },
  clouds_new: {
    label: 'Cloud cover',
    minimumLabel: 'Clear',
    maximumLabel: 'Overcast',
    colorStops: ['#e2e8f0', '#64748b'],
  },
  temp_new: {
    label: 'Air temperature',
    minimumLabel: 'Cold',
    maximumLabel: 'Hot',
    colorStops: ['#2563eb', '#fbbf24', '#dc2626'],
  },
  wind_new: {
    label: 'Wind speed',
    minimumLabel: 'Calm',
    maximumLabel: 'Strong',
    colorStops: ['#99f6e4', '#0f766e'],
  },
};

export function resolveWeatherOverlayLegend(layerId) {
  return WEATHER_OVERLAY_LEGENDS[layerId] ?? null;
}
