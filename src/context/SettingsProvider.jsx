import React from 'react';
import {
  DEFAULT_HOME_CITY,
  DEFAULT_SETTINGS,
  SettingsContext,
} from './SettingsContext.js';
import {
  buildFavoriteCityKey,
  clearPersistedApplicationState,
  loadPersistedApplicationState,
  savePersistedApplicationState,
} from '../services/browserSettingsStorage.js';
import { fetchApproximateLocationFromIpAddress } from '../services/ipLocationService.js';

const MAXIMUM_SAVED_FAVORITE_CITIES = 12;

/**
 * Module scope, not component state: React 18 StrictMode mounts the provider
 * twice in development, and the persisted flag only helps on the *next* page
 * load. This stops the first visit from spending two lookup calls.
 */
let hasRequestedInitialLocationLookup = false;

/**
 * Owns every piece of global application state.
 *
 * Responsibilities:
 *  - hydrate the saved preferences once, in componentDidMount
 *  - persist afterwards, in componentDidUpdate
 *  - expose narrow, intention-named updaters to the tree
 *
 * No component below this one writes to localStorage directly, which keeps
 * exactly one source of truth for settings and favourites.
 */
class SettingsProvider extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      settings: { ...DEFAULT_SETTINGS },
      favoriteCities: [],
      hasHydratedFromStorage: false,
    };
  }

  componentDidMount() {
    this.isComponentMounted = true;

    const persistedState = loadPersistedApplicationState();

    this.setState(
      {
        settings: persistedState.settings,
        favoriteCities: persistedState.favoriteCities,
        hasHydratedFromStorage: true,
      },
      this.resolveApproximateHomeCityFromIpAddress,
    );
  }

  componentWillUnmount() {
    this.isComponentMounted = false;
  }

  /**
   * Runs exactly once per browser, and only while the home city is still the
   * built-in default. A choice made by a person always wins over IP guessing.
   */
  resolveApproximateHomeCityFromIpAddress = async () => {
    const { settings } = this.state;

    if (
      hasRequestedInitialLocationLookup ||
      settings.hasResolvedInitialLocation ||
      settings.isHomeCityUserSelected
    ) {
      return;
    }

    hasRequestedInitialLocationLookup = true;

    const approximateCity = await fetchApproximateLocationFromIpAddress();

    if (!this.isComponentMounted) {
      return;
    }

    this.setState((currentState) => ({
      settings: {
        ...currentState.settings,
        hasResolvedInitialLocation: true,
        homeCity: approximateCity ?? currentState.settings.homeCity,
      },
    }));
  };

  componentDidUpdate(previousProps, previousState) {
    const { hasHydratedFromStorage, settings, favoriteCities } = this.state;

    if (!hasHydratedFromStorage) {
      return;
    }

    const settingsChanged = previousState.settings !== settings;
    const favoriteCitiesChanged = previousState.favoriteCities !== favoriteCities;

    if (settingsChanged || favoriteCitiesChanged) {
      savePersistedApplicationState(settings, favoriteCities);
    }
  }

  updateSettings = (partialSettings) => {
    this.setState((currentState) => ({
      settings: {
        ...currentState.settings,
        ...partialSettings,
      },
    }));
  };

  setHomeCity = (cityRecord) => {
    if (!cityRecord?.cityName) {
      return;
    }

    const homeCity = {
      cityName: cityRecord.cityName,
      countryName: cityRecord.countryName ?? '',
      countryCode: cityRecord.countryCode ?? '',
      latitude: Number.isFinite(cityRecord.latitude) ? cityRecord.latitude : null,
      longitude: Number.isFinite(cityRecord.longitude) ? cityRecord.longitude : null,
    };

    this.updateSettings({
      homeCity,
      isHomeCityUserSelected: true,
      hasResolvedInitialLocation: true,
    });
  };

  addFavoriteCity = (cityRecord) => {
    if (!cityRecord?.cityName) {
      return;
    }

    this.setState((currentState) => {
      const cityKey =
        cityRecord.cityKey ??
        buildFavoriteCityKey({
          cityName: cityRecord.cityName,
          countryCode: cityRecord.countryCode,
          latitude: cityRecord.latitude,
          longitude: cityRecord.longitude,
        });

      const isAlreadySaved = currentState.favoriteCities.some(
        (favoriteCity) => favoriteCity.cityKey === cityKey,
      );

      if (isAlreadySaved) {
        return null;
      }

      const favoriteCity = {
        cityKey,
        cityName: cityRecord.cityName,
        countryName: cityRecord.countryName ?? '',
        countryCode: cityRecord.countryCode ?? '',
        latitude: Number.isFinite(cityRecord.latitude) ? cityRecord.latitude : null,
        longitude: Number.isFinite(cityRecord.longitude) ? cityRecord.longitude : null,
        addedAt: new Date().toISOString(),
      };

      return {
        favoriteCities: [favoriteCity, ...currentState.favoriteCities].slice(
          0,
          MAXIMUM_SAVED_FAVORITE_CITIES,
        ),
      };
    });
  };

  removeFavoriteCity = (cityKey) => {
    this.setState((currentState) => ({
      favoriteCities: currentState.favoriteCities.filter(
        (favoriteCity) => favoriteCity.cityKey !== cityKey,
      ),
    }));
  };

  resetAllSettings = () => {
    clearPersistedApplicationState();

    this.setState({
      settings: { ...DEFAULT_SETTINGS, homeCity: DEFAULT_HOME_CITY },
      favoriteCities: [],
      hasHydratedFromStorage: true,
    });
  };

  render() {
    const { settings, favoriteCities, hasHydratedFromStorage } = this.state;

    const contextValue = {
      settings,
      favoriteCities,
      hasHydratedFromStorage,
      updateSettings: this.updateSettings,
      setHomeCity: this.setHomeCity,
      addFavoriteCity: this.addFavoriteCity,
      removeFavoriteCity: this.removeFavoriteCity,
      resetAllSettings: this.resetAllSettings,
    };

    return (
      <SettingsContext.Provider value={contextValue}>
        {this.props.children}
      </SettingsContext.Provider>
    );
  }
}

export default SettingsProvider;
