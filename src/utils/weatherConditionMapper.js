export const WEATHER_CONDITION_GROUPS = {
  clear: 'clear',
  clouds: 'clouds',
  rain: 'rain',
  drizzle: 'drizzle',
  thunderstorm: 'thunderstorm',
  snow: 'snow',
  fog: 'fog',
};

/**
 * OpenWeatherMap groups conditions by the hundreds digit of its condition id.
 * https://openweathermap.org/weather-conditions
 */
export function resolveConditionGroupFromOpenWeatherMapId(conditionId) {
  const numericConditionId = Number(conditionId);

  if (!Number.isFinite(numericConditionId)) {
    return WEATHER_CONDITION_GROUPS.clouds;
  }

  if (numericConditionId >= 200 && numericConditionId < 300) {
    return WEATHER_CONDITION_GROUPS.thunderstorm;
  }

  if (numericConditionId >= 300 && numericConditionId < 400) {
    return WEATHER_CONDITION_GROUPS.drizzle;
  }

  if (numericConditionId >= 500 && numericConditionId < 600) {
    return WEATHER_CONDITION_GROUPS.rain;
  }

  if (numericConditionId >= 600 && numericConditionId < 700) {
    return WEATHER_CONDITION_GROUPS.snow;
  }

  if (numericConditionId >= 700 && numericConditionId < 800) {
    return WEATHER_CONDITION_GROUPS.fog;
  }

  if (numericConditionId === 800) {
    return WEATHER_CONDITION_GROUPS.clear;
  }

  return WEATHER_CONDITION_GROUPS.clouds;
}

/**
 * Open-Meteo reports WMO 4677 weather codes instead of condition ids.
 * https://open-meteo.com/en/docs
 */
export function resolveConditionGroupFromWmoWeatherCode(weatherCode) {
  const numericCode = Number(weatherCode);

  if (!Number.isFinite(numericCode)) {
    return WEATHER_CONDITION_GROUPS.clouds;
  }

  if (numericCode === 0) {
    return WEATHER_CONDITION_GROUPS.clear;
  }

  if (numericCode === 1 || numericCode === 2 || numericCode === 3) {
    return WEATHER_CONDITION_GROUPS.clouds;
  }

  if (numericCode === 45 || numericCode === 48) {
    return WEATHER_CONDITION_GROUPS.fog;
  }

  if (numericCode >= 51 && numericCode <= 57) {
    return WEATHER_CONDITION_GROUPS.drizzle;
  }

  if ((numericCode >= 61 && numericCode <= 67) || (numericCode >= 80 && numericCode <= 82)) {
    return WEATHER_CONDITION_GROUPS.rain;
  }

  if ((numericCode >= 71 && numericCode <= 77) || numericCode === 85 || numericCode === 86) {
    return WEATHER_CONDITION_GROUPS.snow;
  }

  if (numericCode >= 95) {
    return WEATHER_CONDITION_GROUPS.thunderstorm;
  }

  return WEATHER_CONDITION_GROUPS.clouds;
}

const CONDITION_VISUALS = {
  [WEATHER_CONDITION_GROUPS.clear]: {
    label: 'Clear sky',
    shortLabel: 'Clear',
    accentColor: '#fbbf24',
    gradientStart: 'rgba(251, 191, 36, 0.34)',
    gradientEnd: 'rgba(249, 115, 22, 0.06)',
  },
  [WEATHER_CONDITION_GROUPS.clouds]: {
    label: 'Cloudy',
    shortLabel: 'Clouds',
    accentColor: '#a5b4fc',
    gradientStart: 'rgba(148, 163, 184, 0.34)',
    gradientEnd: 'rgba(71, 85, 105, 0.08)',
  },
  [WEATHER_CONDITION_GROUPS.rain]: {
    label: 'Rain',
    shortLabel: 'Rain',
    accentColor: '#60a5fa',
    gradientStart: 'rgba(96, 165, 250, 0.34)',
    gradientEnd: 'rgba(30, 64, 175, 0.1)',
  },
  [WEATHER_CONDITION_GROUPS.drizzle]: {
    label: 'Light drizzle',
    shortLabel: 'Drizzle',
    accentColor: '#7dd3fc',
    gradientStart: 'rgba(125, 211, 252, 0.3)',
    gradientEnd: 'rgba(14, 116, 144, 0.08)',
  },
  [WEATHER_CONDITION_GROUPS.thunderstorm]: {
    label: 'Thunderstorm',
    shortLabel: 'Storm',
    accentColor: '#c4b5fd',
    gradientStart: 'rgba(167, 139, 250, 0.34)',
    gradientEnd: 'rgba(76, 29, 149, 0.12)',
  },
  [WEATHER_CONDITION_GROUPS.snow]: {
    label: 'Snow',
    shortLabel: 'Snow',
    accentColor: '#e0f2fe',
    gradientStart: 'rgba(224, 242, 254, 0.3)',
    gradientEnd: 'rgba(59, 130, 246, 0.08)',
  },
  [WEATHER_CONDITION_GROUPS.fog]: {
    label: 'Fog and haze',
    shortLabel: 'Fog',
    accentColor: '#cbd5e1',
    gradientStart: 'rgba(203, 213, 225, 0.26)',
    gradientEnd: 'rgba(100, 116, 139, 0.08)',
  },
};

export function describeWeatherCondition(conditionGroup) {
  const visual = CONDITION_VISUALS[conditionGroup] ?? CONDITION_VISUALS[WEATHER_CONDITION_GROUPS.clouds];

  return {
    group: conditionGroup ?? WEATHER_CONDITION_GROUPS.clouds,
    ...visual,
  };
}
