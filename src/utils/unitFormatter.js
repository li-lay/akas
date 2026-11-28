/**
 * Every value coming from the network is stored in metric units. Conversion
 * happens only at render time, so switching °C <-> °F never needs a refetch.
 */

export function resolveMeasurementSystemFromTemperatureUnit(temperatureUnit) {
  return temperatureUnit === 'fahrenheit' ? 'imperial' : 'metric';
}

export function convertCelsiusToDisplayTemperature(celsius, temperatureUnit) {
  if (!Number.isFinite(celsius)) {
    return null;
  }

  return temperatureUnit === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatTemperatureValue(celsius, temperatureUnit, fractionDigits = 0) {
  const displayValue = convertCelsiusToDisplayTemperature(celsius, temperatureUnit);

  if (displayValue === null) {
    return '--';
  }

  return displayValue.toFixed(fractionDigits);
}

export function getTemperatureUnitSymbol(temperatureUnit) {
  return temperatureUnit === 'fahrenheit' ? '°F' : '°C';
}

export function formatTemperature(celsius, temperatureUnit, fractionDigits = 0) {
  return `${formatTemperatureValue(celsius, temperatureUnit, fractionDigits)}${getTemperatureUnitSymbol(temperatureUnit)}`;
}

export function formatTemperatureRange(minimumCelsius, maximumCelsius, temperatureUnit) {
  const minimumLabel = formatTemperatureValue(minimumCelsius, temperatureUnit);
  const maximumLabel = formatTemperatureValue(maximumCelsius, temperatureUnit);

  return `${minimumLabel}° / ${maximumLabel}°`;
}

export function formatWindSpeed(kilometersPerHour, measurementSystem) {
  if (!Number.isFinite(kilometersPerHour)) {
    return '--';
  }

  if (measurementSystem === 'imperial') {
    return `${Math.round(kilometersPerHour * 0.621371)} mph`;
  }

  return `${Math.round(kilometersPerHour)} km/h`;
}

const COMPASS_DIRECTION_LABELS = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
];

export function formatWindDirection(degrees) {
  if (!Number.isFinite(degrees)) {
    return '';
  }

  const normalizedDegrees = ((degrees % 360) + 360) % 360;
  const directionIndex = Math.round(normalizedDegrees / 22.5) % 16;

  return COMPASS_DIRECTION_LABELS[directionIndex];
}

export function formatPercentage(percentageValue) {
  if (!Number.isFinite(percentageValue)) {
    return '--';
  }

  return `${Math.round(percentageValue)}%`;
}

export function formatHumidity(humidityPercent) {
  return formatPercentage(humidityPercent);
}

export function formatAirPressure(hectopascals) {
  if (!Number.isFinite(hectopascals)) {
    return '--';
  }

  return `${Math.round(hectopascals)} hPa`;
}

export function formatVisibility(kilometers) {
  if (!Number.isFinite(kilometers)) {
    return '--';
  }

  return kilometers >= 10 ? '10+ km' : `${kilometers.toFixed(1)} km`;
}

export function formatCoordinatePair(latitude, longitude) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return '';
  }

  const latitudeHemisphere = latitude >= 0 ? 'N' : 'S';
  const longitudeHemisphere = longitude >= 0 ? 'E' : 'W';

  return `${Math.abs(latitude).toFixed(2)}° ${latitudeHemisphere}, ${Math.abs(longitude).toFixed(2)}° ${longitudeHemisphere}`;
}
