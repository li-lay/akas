import { createContext } from 'react';

export const DEFAULT_HOME_CITY = {
  cityName: 'Phnom Penh',
  countryName: 'Cambodia',
  countryCode: 'KH',
  latitude: 11.5564,
  longitude: 104.9282,
};

export const TEMPERATURE_UNIT_OPTIONS = [
  { value: 'celsius', label: 'Celsius', symbol: '°C' },
  { value: 'fahrenheit', label: 'Fahrenheit', symbol: '°F' },
];

export const DATA_SOURCE_MODE_OPTIONS = [
  {
    value: 'auto',
    label: 'Automatic',
    description: 'Use OpenWeatherMap when a key is saved, otherwise fall back to the keyless Open-Meteo demo source.',
  },
  {
    value: 'openWeatherMap',
    label: 'OpenWeatherMap only',
    description: 'Requires a personal API key. Used for the presentation of a real bring-your-own-key workflow.',
  },
  {
    value: 'openMeteo',
    label: 'Open-Meteo only',
    description: 'Keyless demo source. Useful when no key is configured or the OpenWeatherMap quota runs out.',
  },
];

export const DEFAULT_SETTINGS = {
  weatherApiKey: '',
  mapTilerApiKey: '',
  temperatureUnit: 'celsius',
  themeMode: 'dark',
  dataSourceMode: 'auto',
  mapWeatherLayer: 'precipitation_new',
  homeCity: DEFAULT_HOME_CITY,
  // Set once the user closes the "running on the keyless demo source" notice.
  isDemoSourceNoticeDismissed: false,
  // The first visit tries one IP-based location lookup and records the attempt.
  hasResolvedInitialLocation: false,
  // True only when a person picked the home city themselves, which stops the
  // IP lookup from ever overwriting their choice.
  isHomeCityUserSelected: false,
};

/**
 * The single global store of the application. Every consumer is a class
 * component that opts in with `static contextType = SettingsContext`, so the
 * data flows one way: provider state -> props/context -> rendered UI.
 */
export const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  favoriteCities: [],
  hasHydratedFromStorage: false,
  updateSettings: () => {},
  addFavoriteCity: () => {},
  removeFavoriteCity: () => {},
  setHomeCity: () => {},
  resetAllSettings: () => {},
});
