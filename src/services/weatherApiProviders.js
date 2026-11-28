import {
  resolveConditionGroupFromOpenWeatherMapId,
  resolveConditionGroupFromWmoWeatherCode,
} from '../utils/weatherConditionMapper.js';

export const DATA_SOURCE_IDS = {
  openWeatherMap: 'openWeatherMap',
  openMeteo: 'openMeteo',
};

export const DATA_SOURCE_LABELS = {
  [DATA_SOURCE_IDS.openWeatherMap]: 'OpenWeatherMap',
  [DATA_SOURCE_IDS.openMeteo]: 'Open-Meteo',
};

export const DATA_SOURCE_ATTRIBUTION_URLS = {
  [DATA_SOURCE_IDS.openWeatherMap]: 'https://openweathermap.org/',
  [DATA_SOURCE_IDS.openMeteo]: 'https://open-meteo.com/',
};

const OPEN_WEATHER_MAP_BASE_URL = 'https://api.openweathermap.org';
const OPEN_METEO_FORECAST_BASE_URL = 'https://api.open-meteo.com/v1';
const OPEN_METEO_GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1';

const HOURLY_FORECAST_POINT_COUNT = 12;
const DAILY_FORECAST_DAY_COUNT = 5;

/**
 * One error type for the whole data layer, so components never have to know
 * whether a failure came from `fetch`, HTTP or payload validation.
 */
export class WeatherRequestError extends Error {
  constructor({ code, message, statusCode = null, cause = null }) {
    super(message);
    this.name = 'WeatherRequestError';
    this.code = code;
    this.statusCode = statusCode;
    this.cause = cause;
  }
}

export function describeWeatherRequestError(error) {
  if (!(error instanceof WeatherRequestError)) {
    return 'Something went wrong while loading the weather. Please try again.';
  }

  switch (error.code) {
    case 'invalid_api_key':
      return 'OpenWeatherMap rejected that key. New keys can take up to two hours to activate.';
    case 'city_not_found':
      return 'That place could not be found. Try a city name such as "Phnom Penh" or "Kampong Speu".';
    case 'quota_exceeded':
      return 'The API rate limit was reached. Wait a minute, or switch the data source to Open-Meteo in Settings.';
    case 'network_error':
      return 'The weather service could not be reached. Check the internet connection and try again.';
    case 'missing_api_key':
      return 'Add your own OpenWeatherMap API key in Settings, or switch to the keyless Open-Meteo source.';
    case 'invalid_response':
      return 'The weather service returned an unexpected response. Please try again.';
    default:
      return error.message || 'Something went wrong while loading the weather. Please try again.';
  }
}

/**
 * Decides which provider answers this request. `auto` means "use the key if
 * the user saved one, otherwise keep the demo working on Open-Meteo".
 */
export function resolveActiveDataSourceId(settings) {
  if (settings.dataSourceMode === DATA_SOURCE_IDS.openWeatherMap) {
    return DATA_SOURCE_IDS.openWeatherMap;
  }

  if (settings.dataSourceMode === DATA_SOURCE_IDS.openMeteo) {
    return DATA_SOURCE_IDS.openMeteo;
  }

  return settings.weatherApiKey?.trim()
    ? DATA_SOURCE_IDS.openWeatherMap
    : DATA_SOURCE_IDS.openMeteo;
}

async function fetchJsonPayload(requestUrl) {
  let response;

  try {
    response = await fetch(requestUrl);
  } catch (networkError) {
    throw new WeatherRequestError({
      code: 'network_error',
      message: 'Network request failed.',
      cause: networkError,
    });
  }

  if (!response.ok) {
    let errorPayload = null;

    try {
      errorPayload = await response.json();
    } catch {
      errorPayload = null;
    }

    const providerMessage =
      typeof errorPayload?.message === 'string'
        ? errorPayload.message
        : typeof errorPayload?.reason === 'string'
          ? errorPayload.reason
          : '';

    if (response.status === 401) {
      throw new WeatherRequestError({
        code: 'invalid_api_key',
        message: providerMessage || 'The API key was rejected.',
        statusCode: response.status,
      });
    }

    if (response.status === 404) {
      throw new WeatherRequestError({
        code: 'city_not_found',
        message: providerMessage || 'No matching location was found.',
        statusCode: response.status,
      });
    }

    if (response.status === 429) {
      throw new WeatherRequestError({
        code: 'quota_exceeded',
        message: providerMessage || 'The API rate limit was reached.',
        statusCode: response.status,
      });
    }

    throw new WeatherRequestError({
      code: 'provider_error',
      message: providerMessage || `The weather service answered with status ${response.status}.`,
      statusCode: response.status,
    });
  }

  try {
    return await response.json();
  } catch (parseError) {
    throw new WeatherRequestError({
      code: 'invalid_response',
      message: 'The weather service returned malformed JSON.',
      cause: parseError,
    });
  }
}

function buildLocalWallClockIso(unixSeconds, utcOffsetSeconds) {
  if (!Number.isFinite(unixSeconds)) {
    return null;
  }

  const offsetSeconds = Number.isFinite(utcOffsetSeconds) ? utcOffsetSeconds : 0;

  return new Date((unixSeconds + offsetSeconds) * 1000).toISOString().slice(0, 16);
}

function resolveIsNightFromLocalIso(localIso) {
  const hourOfDay = Number(String(localIso ?? '').slice(11, 13));

  if (!Number.isFinite(hourOfDay)) {
    return false;
  }

  return hourOfDay < 6 || hourOfDay >= 18;
}

function resolveCountryNameFromCode(countryCode) {
  if (!countryCode) {
    return '';
  }

  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) ?? '';
  } catch {
    return countryCode;
  }
}

function buildLocationKeyFromParts({ cityName, countryCode, latitude, longitude }) {
  const normalizedName = String(cityName ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  const normalizedCountry = String(countryCode ?? '')
    .trim()
    .toLowerCase();

  if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
    return `${normalizedName}:${normalizedCountry}:${latitude.toFixed(2)}:${longitude.toFixed(2)}`;
  }

  return `${normalizedName}:${normalizedCountry}`;
}

function normalizeCityQueryText(cityName) {
  return String(cityName ?? '')
    .split(',')[0]
    .trim();
}

/* -------------------------------------------------------------------------- */
/* OpenWeatherMap                                                             */
/* -------------------------------------------------------------------------- */

function assertOpenWeatherMapApiKey(apiKey) {
  const trimmedApiKey = String(apiKey ?? '').trim();

  if (!trimmedApiKey) {
    throw new WeatherRequestError({
      code: 'missing_api_key',
      message: 'No OpenWeatherMap API key is configured.',
    });
  }

  return trimmedApiKey;
}

async function resolveOpenWeatherMapLocation(cityQuery, apiKey) {
  if (Number.isFinite(cityQuery.latitude) && Number.isFinite(cityQuery.longitude)) {
    return {
      cityName: cityQuery.cityName ?? 'Current location',
      countryName: cityQuery.countryName ?? '',
      countryCode: cityQuery.countryCode ?? '',
      latitude: cityQuery.latitude,
      longitude: cityQuery.longitude,
    };
  }

  const searchTerm = normalizeCityQueryText(cityQuery.cityName);

  if (!searchTerm) {
    throw new WeatherRequestError({
      code: 'city_not_found',
      message: 'A city name is required.',
    });
  }

  const geocodingUrl =
    `${OPEN_WEATHER_MAP_BASE_URL}/geo/1.0/direct` +
    `?q=${encodeURIComponent(searchTerm)}&limit=1&appid=${encodeURIComponent(apiKey)}`;

  const geocodingResults = await fetchJsonPayload(geocodingUrl);

  if (!Array.isArray(geocodingResults) || geocodingResults.length === 0) {
    throw new WeatherRequestError({
      code: 'city_not_found',
      message: `No coordinates found for "${searchTerm}".`,
    });
  }

  const firstMatch = geocodingResults[0];

  return {
    cityName: firstMatch.name,
    countryName: resolveCountryNameFromCode(firstMatch.country),
    countryCode: firstMatch.country ?? '',
    latitude: firstMatch.lat,
    longitude: firstMatch.lon,
  };
}

function aggregateOpenWeatherMapDailyForecast(forecastEntries, utcOffsetSeconds) {
  const dailyBuckets = new Map();

  forecastEntries.forEach((entry) => {
    const localDate = buildLocalWallClockIso(entry.dt, utcOffsetSeconds)?.slice(0, 10);

    if (!localDate) {
      return;
    }

    const conditionGroup = resolveConditionGroupFromOpenWeatherMapId(entry.weather?.[0]?.id);
    const bucket = dailyBuckets.get(localDate) ?? {
      localDate,
      minimumC: Number.POSITIVE_INFINITY,
      maximumC: Number.NEGATIVE_INFINITY,
      precipitationChances: [],
      conditionGroupCounts: new Map(),
      conditionDescriptions: new Map(),
    };

    bucket.minimumC = Math.min(bucket.minimumC, entry.main?.temp_min ?? entry.main?.temp);
    bucket.maximumC = Math.max(bucket.maximumC, entry.main?.temp_max ?? entry.main?.temp);
    bucket.precipitationChances.push((entry.pop ?? 0) * 100);
    bucket.conditionGroupCounts.set(
      conditionGroup,
      (bucket.conditionGroupCounts.get(conditionGroup) ?? 0) + 1,
    );

    const description = entry.weather?.[0]?.description;

    if (description) {
      bucket.conditionDescriptions.set(
        description,
        (bucket.conditionDescriptions.get(description) ?? 0) + 1,
      );
    }

    dailyBuckets.set(localDate, bucket);
  });

  return [...dailyBuckets.values()]
    .slice(0, DAILY_FORECAST_DAY_COUNT)
    .map((bucket) => {
      const dominantConditionGroup = [...bucket.conditionGroupCounts.entries()].sort(
        (first, second) => second[1] - first[1],
      )[0]?.[0];

      const dominantDescription = [...bucket.conditionDescriptions.entries()].sort(
        (first, second) => second[1] - first[1],
      )[0]?.[0];

      const averagePrecipitationChance =
        bucket.precipitationChances.length > 0
          ? bucket.precipitationChances.reduce((total, value) => total + value, 0) /
            bucket.precipitationChances.length
          : null;

      return {
        localDate: bucket.localDate,
        minimumC: bucket.minimumC,
        maximumC: bucket.maximumC,
        conditionGroup: dominantConditionGroup,
        conditionDescription: dominantDescription ?? '',
        precipitationChancePercent: averagePrecipitationChance,
      };
    });
}

async function fetchOpenWeatherMapSnapshot({ cityQuery, apiKey }) {
  const resolvedLocation = await resolveOpenWeatherMapLocation(cityQuery, apiKey);
  const commonQuery = `lat=${resolvedLocation.latitude}&lon=${resolvedLocation.longitude}&units=metric&appid=${encodeURIComponent(apiKey)}`;

  const [currentPayload, forecastPayload] = await Promise.all([
    fetchJsonPayload(`${OPEN_WEATHER_MAP_BASE_URL}/data/2.5/weather?${commonQuery}`),
    fetchJsonPayload(`${OPEN_WEATHER_MAP_BASE_URL}/data/2.5/forecast?${commonQuery}`),
  ]);

  const utcOffsetSeconds = currentPayload.timezone ?? 0;
  const weatherReading = currentPayload.weather?.[0] ?? {};
  const forecastEntries = Array.isArray(forecastPayload.list) ? forecastPayload.list : [];

  return {
    dataSourceId: DATA_SOURCE_IDS.openWeatherMap,
    dataSourceLabel: DATA_SOURCE_LABELS[DATA_SOURCE_IDS.openWeatherMap],
    attributionUrl: DATA_SOURCE_ATTRIBUTION_URLS[DATA_SOURCE_IDS.openWeatherMap],
    location: {
      cityName: currentPayload.name || resolvedLocation.cityName,
      countryName: resolveCountryNameFromCode(currentPayload.sys?.country) || resolvedLocation.countryName,
      countryCode: currentPayload.sys?.country ?? resolvedLocation.countryCode,
      latitude: currentPayload.coord?.lat ?? resolvedLocation.latitude,
      longitude: currentPayload.coord?.lon ?? resolvedLocation.longitude,
      timezoneOffsetSeconds: utcOffsetSeconds,
    },
    current: {
      localIso: buildLocalWallClockIso(currentPayload.dt, utcOffsetSeconds),
      temperatureC: currentPayload.main?.temp,
      feelsLikeC: currentPayload.main?.feels_like,
      humidityPercent: currentPayload.main?.humidity,
      pressureHpa: currentPayload.main?.pressure,
      windSpeedKph: Number.isFinite(currentPayload.wind?.speed)
        ? currentPayload.wind.speed * 3.6
        : null,
      windDirectionDeg: currentPayload.wind?.deg,
      cloudCoverPercent: currentPayload.clouds?.all,
      visibilityKm: Number.isFinite(currentPayload.visibility)
        ? currentPayload.visibility / 1000
        : null,
      conditionGroup: resolveConditionGroupFromOpenWeatherMapId(weatherReading.id),
      conditionDescription: weatherReading.description ?? '',
      isNight: String(weatherReading.icon ?? '').endsWith('n'),
      sunriseLocalIso: buildLocalWallClockIso(currentPayload.sys?.sunrise, utcOffsetSeconds),
      sunsetLocalIso: buildLocalWallClockIso(currentPayload.sys?.sunset, utcOffsetSeconds),
    },
    hourly: forecastEntries.slice(0, HOURLY_FORECAST_POINT_COUNT).map((entry) => {
      const hourlyLocalIso = buildLocalWallClockIso(entry.dt, utcOffsetSeconds);

      return {
        localIso: hourlyLocalIso,
        temperatureC: entry.main?.temp,
        conditionGroup: resolveConditionGroupFromOpenWeatherMapId(entry.weather?.[0]?.id),
        isNight: String(entry.weather?.[0]?.icon ?? '').endsWith('n') || resolveIsNightFromLocalIso(hourlyLocalIso),
      };
    }),
    daily: aggregateOpenWeatherMapDailyForecast(forecastEntries, utcOffsetSeconds),
  };
}

/* -------------------------------------------------------------------------- */
/* Open-Meteo (keyless demo source)                                            */
/* -------------------------------------------------------------------------- */

async function resolveOpenMeteoLocation(cityQuery) {
  if (Number.isFinite(cityQuery.latitude) && Number.isFinite(cityQuery.longitude)) {
    return {
      cityName: cityQuery.cityName ?? 'Current location',
      countryName: cityQuery.countryName ?? '',
      countryCode: cityQuery.countryCode ?? '',
      latitude: cityQuery.latitude,
      longitude: cityQuery.longitude,
    };
  }

  const searchTerm = normalizeCityQueryText(cityQuery.cityName);

  if (!searchTerm) {
    throw new WeatherRequestError({ code: 'city_not_found', message: 'A city name is required.' });
  }

  const geocodingUrl =
    `${OPEN_METEO_GEOCODING_BASE_URL}/search` +
    `?name=${encodeURIComponent(searchTerm)}&count=1&language=en&format=json`;

  const geocodingPayload = await fetchJsonPayload(geocodingUrl);
  const firstMatch = geocodingPayload?.results?.[0];

  if (!firstMatch) {
    throw new WeatherRequestError({
      code: 'city_not_found',
      message: `No coordinates found for "${searchTerm}".`,
    });
  }

  return {
    cityName: firstMatch.name,
    countryName: firstMatch.country ?? '',
    countryCode: firstMatch.country_code ?? '',
    latitude: firstMatch.latitude,
    longitude: firstMatch.longitude,
  };
}

async function fetchOpenMeteoSnapshot({ cityQuery }) {
  const resolvedLocation = await resolveOpenMeteoLocation(cityQuery);

  const forecastUrl =
    `${OPEN_METEO_FORECAST_BASE_URL}/forecast` +
    `?latitude=${resolvedLocation.latitude}&longitude=${resolvedLocation.longitude}` +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,pressure_msl' +
    '&hourly=temperature_2m,weather_code,visibility' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset' +
    `&forecast_days=${DAILY_FORECAST_DAY_COUNT}` +
    '&wind_speed_unit=kmh&timezone=auto';

  const forecastPayload = await fetchJsonPayload(forecastUrl);
  const currentPayload = forecastPayload.current ?? {};
  const hourlyPayload = forecastPayload.hourly ?? {};
  const dailyPayload = forecastPayload.daily ?? {};
  const utcOffsetSeconds = forecastPayload.utc_offset_seconds ?? 0;
  const currentLocalIso = currentPayload.time ?? null;

  const hourlyTimes = Array.isArray(hourlyPayload.time) ? hourlyPayload.time : [];
  const firstForecastIndex = Math.max(
    0,
    hourlyTimes.findIndex((hourlyIso) => String(hourlyIso) >= String(currentLocalIso)),
  );

  const hourlyPoints = [];

  for (
    let index = firstForecastIndex;
    index < hourlyTimes.length && hourlyPoints.length < HOURLY_FORECAST_POINT_COUNT;
    index += 3
  ) {
    hourlyPoints.push({
      localIso: hourlyTimes[index],
      temperatureC: hourlyPayload.temperature_2m?.[index],
      conditionGroup: resolveConditionGroupFromWmoWeatherCode(hourlyPayload.weather_code?.[index]),
      isNight: resolveIsNightFromLocalIso(hourlyTimes[index]),
    });
  }

  const dailyTimes = Array.isArray(dailyPayload.time) ? dailyPayload.time : [];
  const dailyPoints = dailyTimes
    .slice(0, DAILY_FORECAST_DAY_COUNT)
    .map((localDate, index) => ({
      localDate,
      minimumC: dailyPayload.temperature_2m_min?.[index],
      maximumC: dailyPayload.temperature_2m_max?.[index],
      conditionGroup: resolveConditionGroupFromWmoWeatherCode(dailyPayload.weather_code?.[index]),
      conditionDescription: '',
      precipitationChancePercent: dailyPayload.precipitation_probability_max?.[index],
      sunriseLocalIso: dailyPayload.sunrise?.[index],
      sunsetLocalIso: dailyPayload.sunset?.[index],
    }));

  return {
    dataSourceId: DATA_SOURCE_IDS.openMeteo,
    dataSourceLabel: DATA_SOURCE_LABELS[DATA_SOURCE_IDS.openMeteo],
    attributionUrl: DATA_SOURCE_ATTRIBUTION_URLS[DATA_SOURCE_IDS.openMeteo],
    location: {
      cityName: resolvedLocation.cityName,
      countryName: resolvedLocation.countryName,
      countryCode: resolvedLocation.countryCode,
      latitude: forecastPayload.latitude ?? resolvedLocation.latitude,
      longitude: forecastPayload.longitude ?? resolvedLocation.longitude,
      timezoneOffsetSeconds: utcOffsetSeconds,
    },
    current: {
      localIso: currentLocalIso,
      temperatureC: currentPayload.temperature_2m,
      feelsLikeC: currentPayload.apparent_temperature,
      humidityPercent: currentPayload.relative_humidity_2m,
      pressureHpa: currentPayload.pressure_msl,
      windSpeedKph: currentPayload.wind_speed_10m,
      windDirectionDeg: currentPayload.wind_direction_10m,
      cloudCoverPercent: currentPayload.cloud_cover,
      visibilityKm: Number.isFinite(hourlyPayload.visibility?.[firstForecastIndex])
        ? hourlyPayload.visibility[firstForecastIndex] / 1000
        : null,
      conditionGroup: resolveConditionGroupFromWmoWeatherCode(currentPayload.weather_code),
      conditionDescription: '',
      isNight: currentPayload.is_day === 0,
      sunriseLocalIso: dailyPayload.sunrise?.[0] ?? null,
      sunsetLocalIso: dailyPayload.sunset?.[0] ?? null,
    },
    hourly: hourlyPoints,
    daily: dailyPoints,
  };
}

/* -------------------------------------------------------------------------- */
/* Public API used by pages and search components                             */
/* -------------------------------------------------------------------------- */

export async function fetchCitySuggestions({ query, settings, limit = 6 }) {
  const searchTerm = normalizeCityQueryText(query);

  if (searchTerm.length < 2) {
    return [];
  }

  const activeDataSourceId = resolveActiveDataSourceId(settings);

  if (activeDataSourceId === DATA_SOURCE_IDS.openWeatherMap) {
    const apiKey = assertOpenWeatherMapApiKey(settings.weatherApiKey);

    const geocodingUrl =
      `${OPEN_WEATHER_MAP_BASE_URL}/geo/1.0/direct` +
      `?q=${encodeURIComponent(searchTerm)}&limit=${limit}&appid=${encodeURIComponent(apiKey)}`;

    const results = await fetchJsonPayload(geocodingUrl);

    return (Array.isArray(results) ? results : []).map((entry) => {
      const countryName = resolveCountryNameFromCode(entry.country);

      return {
        cityKey: buildLocationKeyFromParts({
          cityName: entry.name,
          countryCode: entry.country,
          latitude: entry.lat,
          longitude: entry.lon,
        }),
        cityName: entry.name,
        regionName: entry.state ?? '',
        countryName,
        countryCode: entry.country ?? '',
        latitude: entry.lat,
        longitude: entry.lon,
        displayLabel: [entry.name, entry.state, countryName].filter(Boolean).join(', '),
      };
    });
  }

  const geocodingUrl =
    `${OPEN_METEO_GEOCODING_BASE_URL}/search` +
    `?name=${encodeURIComponent(searchTerm)}&count=${limit}&language=en&format=json`;

  const payload = await fetchJsonPayload(geocodingUrl);

  return (payload?.results ?? []).map((entry) => ({
    cityKey: buildLocationKeyFromParts({
      cityName: entry.name,
      countryCode: entry.country_code,
      latitude: entry.latitude,
      longitude: entry.longitude,
    }),
    cityName: entry.name,
    regionName: entry.admin1 ?? '',
    countryName: entry.country ?? '',
    countryCode: entry.country_code ?? '',
    latitude: entry.latitude,
    longitude: entry.longitude,
    displayLabel: [entry.name, entry.admin1, entry.country].filter(Boolean).join(', '),
  }));
}

export async function fetchWeatherSnapshot({ cityQuery, settings }) {
  const activeDataSourceId = resolveActiveDataSourceId(settings);

  if (activeDataSourceId === DATA_SOURCE_IDS.openWeatherMap) {
    const apiKey = assertOpenWeatherMapApiKey(settings.weatherApiKey);

    return fetchOpenWeatherMapSnapshot({ cityQuery, apiKey });
  }

  return fetchOpenMeteoSnapshot({ cityQuery });
}

export async function validateOpenWeatherMapApiKey(apiKey) {
  const trimmedApiKey = String(apiKey ?? '').trim();

  if (!trimmedApiKey) {
    return { isValid: false, message: 'Paste a key before validating.' };
  }

  try {
    await fetchJsonPayload(
      `${OPEN_WEATHER_MAP_BASE_URL}/data/2.5/weather?q=London&units=metric&appid=${encodeURIComponent(trimmedApiKey)}`,
    );

    return { isValid: true, message: 'Key accepted by OpenWeatherMap.' };
  } catch (error) {
    return { isValid: false, message: describeWeatherRequestError(error) };
  }
}
