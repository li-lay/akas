import React from 'react';
import { Alert, Box, Button, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { SettingsContext } from '../context/SettingsContext.js';
import {
  DATA_SOURCE_LABELS,
  describeWeatherRequestError,
  fetchWeatherSnapshot,
  resolveActiveDataSourceId,
} from '../services/weatherApiProviders.js';
import CitySearchBar from '../components/CitySearchBar.jsx';
import UseCurrentLocationButton from '../components/UseCurrentLocationButton.jsx';
import CurrentWeatherHeroCard from '../components/CurrentWeatherHeroCard.jsx';
import DailyForecastList from '../components/DailyForecastList.jsx';
import FavoriteCitiesGrid from '../components/FavoriteCitiesGrid.jsx';
import LoadingStatePlaceholder from '../components/LoadingStatePlaceholder.jsx';
import ErrorStatePanel from '../components/ErrorStatePanel.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { buildCityDetailPath } from '../utils/cityRouteHelpers.js';

function buildHomeCityRequestKey(settings) {
  const { homeCity } = settings;

  return [
    resolveActiveDataSourceId(settings),
    settings.weatherApiKey,
    homeCity?.cityName ?? '',
    homeCity?.latitude ?? '',
    homeCity?.longitude ?? '',
  ].join('|');
}

class DashboardPage extends React.Component {
  static contextType = SettingsContext;

  constructor(props) {
    super(props);

    this.state = {
      weatherSnapshot: null,
      isLoading: true,
      errorMessage: '',
      geolocationErrorMessage: '',
    };

    this.isComponentMounted = false;
    this.lastRequestKey = null;
  }

  componentDidMount() {
    this.isComponentMounted = true;
    this.lastRequestKey = buildHomeCityRequestKey(this.context.settings);
    this.loadHomeCityWeather();
  }

  componentDidUpdate() {
    const nextRequestKey = buildHomeCityRequestKey(this.context.settings);

    if (nextRequestKey !== this.lastRequestKey) {
      this.lastRequestKey = nextRequestKey;
      this.loadHomeCityWeather();
    }
  }

  componentWillUnmount() {
    this.isComponentMounted = false;
  }

  async loadHomeCityWeather() {
    const { settings } = this.context;

    this.setState({ isLoading: true, errorMessage: '' });

    try {
      const weatherSnapshot = await fetchWeatherSnapshot({
        cityQuery: settings.homeCity,
        settings,
      });

      if (!this.isComponentMounted) {
        return;
      }

      this.setState({ weatherSnapshot, isLoading: false });
    } catch (error) {
      if (!this.isComponentMounted) {
        return;
      }

      this.setState({
        weatherSnapshot: null,
        isLoading: false,
        errorMessage: describeWeatherRequestError(error),
      });
    }
  }

  handleCitySelected = (cityRecord) => {
    this.context.setHomeCity(cityRecord);
    this.setState({ geolocationErrorMessage: '' });
  };

  handleLocationResolved = (cityRecord) => {
    this.context.setHomeCity(cityRecord);
    this.setState({ geolocationErrorMessage: '' });
  };

  handleLocationError = (errorMessage) => {
    this.setState({ geolocationErrorMessage: errorMessage });
  };

  handleOpenCityDetails = (cityRecord) => {
    this.props.navigateTo?.(buildCityDetailPath(cityRecord));
  };

  handleOpenHomeCityDetails = () => {
    const { homeCity } = this.context.settings;
    this.props.navigateTo?.(buildCityDetailPath(homeCity));
  };

  handleToggleFavoriteForHomeCity() {
    const { weatherSnapshot } = this.state;
    const { settings, addFavoriteCity, removeFavoriteCity, favoriteCities } = this.context;

    const cityRecord = weatherSnapshot
      ? {
          cityName: weatherSnapshot.location.cityName,
          countryName: weatherSnapshot.location.countryName,
          countryCode: weatherSnapshot.location.countryCode,
          latitude: weatherSnapshot.location.latitude,
          longitude: weatherSnapshot.location.longitude,
        }
      : settings.homeCity;

    const existingFavorite = favoriteCities.find(
      (favoriteCity) => favoriteCity.cityName.toLowerCase() === String(cityRecord.cityName).toLowerCase(),
    );

    if (existingFavorite) {
      removeFavoriteCity(existingFavorite.cityKey);
      return;
    }

    addFavoriteCity(cityRecord);
  }

  renderDemoSourceNotice() {
    const { settings, updateSettings } = this.context;
    const activeDataSourceId = resolveActiveDataSourceId(settings);

    if (activeDataSourceId !== 'openMeteo' || settings.isDemoSourceNoticeDismissed) {
      return null;
    }

    return (
      <Alert
        severity="info"
        variant="outlined"
        sx={{
          borderRadius: '8px',
          alignItems: 'center',
          '& .MuiAlert-action': { pr: 1, alignItems: 'center' },
        }}
        action={
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              size="small"
              onClick={() => this.props.navigateTo?.('/settings')}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Add a key
            </Button>
            <Tooltip title="Dismiss notice">
              <IconButton
                size="small"
                aria-label="Dismiss notice"
                onClick={() => updateSettings({ isDemoSourceNoticeDismissed: true })}
              >
                <CloseIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Stack>
        }
      >
        Showing live data from <strong>{DATA_SOURCE_LABELS.openMeteo}</strong>, which needs no key. Save
        your own OpenWeatherMap key in Settings to switch sources.
      </Alert>
    );
  }

  renderForecastAndInformationRow() {
    const { weatherSnapshot } = this.state;
    const { settings } = this.context;
    const activeDataSourceId = resolveActiveDataSourceId(settings);

    if (!weatherSnapshot) {
      return null;
    }

    return (
      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.55fr) minmax(0, 1fr)' },
          alignItems: 'start',
        }}
      >
        <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3 }, border: '1px solid', borderColor: 'divider' }}>
          <SectionHeading overline="Outlook" title="Next 5 days" />
          <DailyForecastList
            dailyForecast={weatherSnapshot.daily}
            temperatureUnit={settings.temperatureUnit}
            todayLocalDate={weatherSnapshot.current.localIso?.slice(0, 10)}
          />
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3 },
            border: '1px solid',
            borderColor: 'divider',
            backgroundImage:
              'linear-gradient(160deg, rgba(124, 196, 255, 0.12), rgba(167, 139, 250, 0.05))',
          }}
        >
          <Typography variant="overline" sx={{ color: 'text.secondary' }}>
            How this page gets its data
          </Typography>
          <Typography variant="h4" component="h3" sx={{ mt: 0.5, mb: 1.5 }}>
            {DATA_SOURCE_LABELS[activeDataSourceId]}
          </Typography>
          <Stack spacing={1.25}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Currently answering requests: <strong>{DATA_SOURCE_LABELS[activeDataSourceId]}</strong>.
              Every reading is stored in metric units and converted to your chosen unit at render
              time, so switching °C and °F never triggers another request.
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Your API key never leaves this browser. It is saved in local storage and sent straight
              to the weather provider.
            </Typography>
          </Stack>
          <Button
            size="small"
            startIcon={<SettingsOutlinedIcon sx={{ fontSize: 16 }} />}
            onClick={() => this.props.navigateTo?.('/settings')}
            sx={{ mt: 2.5, alignSelf: 'flex-start' }}
          >
            Open settings
          </Button>
        </Paper>
      </Box>
    );
  }

  renderWeatherSection() {
    const { weatherSnapshot, isLoading, errorMessage } = this.state;
    const { settings, favoriteCities } = this.context;

    if (isLoading) {
      return <LoadingStatePlaceholder />;
    }

    if (errorMessage) {
      return (
        <ErrorStatePanel
          title="The forecast could not be loaded"
          message={errorMessage}
          onRetry={() => this.loadHomeCityWeather()}
        />
      );
    }

    if (!weatherSnapshot) {
      return null;
    }

    const isHomeCityFavorite = favoriteCities.some(
      (favoriteCity) =>
        favoriteCity.cityName.toLowerCase() ===
        String(weatherSnapshot.location.cityName).toLowerCase(),
    );

    return (
      <CurrentWeatherHeroCard
        weatherSnapshot={weatherSnapshot}
        temperatureUnit={settings.temperatureUnit}
        isFavorite={isHomeCityFavorite}
        onToggleFavorite={() => this.handleToggleFavoriteForHomeCity()}
        onViewDetails={this.handleOpenHomeCityDetails}
      />
    );
  }

  render() {
    const { geolocationErrorMessage } = this.state;
    const { favoriteCities, removeFavoriteCity } = this.context;

    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: { xs: 3, md: 4 } }}>
        <Box>
          <Typography variant="overline" sx={{ color: 'text.secondary' }}>
            Current conditions
          </Typography>
          <Typography variant="h1" component="h1" sx={{ mt: 0.5, mb: 1 }}>
            Weather, at a glance.
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 620 }}>
            Search any city, pick your unit and keep the places you care about. Bring your own API
            key, or try it instantly with the keyless demo source.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            alignItems: { xs: 'stretch', sm: 'flex-start' },
            flexDirection: { xs: 'column', sm: 'row' },
            flexWrap: 'wrap',
          }}
        >
          <Box sx={{ width: '100%', flex: { sm: '1 1 320px' }, minWidth: 0 }}>
            <CitySearchBar
              onCitySelected={this.handleCitySelected}
              helperText="Selecting a city updates the card below and opens its full forecast."
            />
          </Box>
          <UseCurrentLocationButton
            onLocationResolved={this.handleLocationResolved}
            onLocationError={this.handleLocationError}
            sx={{ height: { xs: 44, sm: 56 } }}
          />
        </Box>

        {geolocationErrorMessage ? (
          <Alert severity="warning" variant="outlined" sx={{ borderRadius: '8px' }}>
            {geolocationErrorMessage}
          </Alert>
        ) : null}

        {this.renderDemoSourceNotice()}

        {this.renderWeatherSection()}

        {this.renderForecastAndInformationRow()}

        <Box>
          <SectionHeading
            overline="Saved places"
            title="Your favourite cities"
            description="Stored in this browser with local storage, so they survive a page reload."
            action={
              <Button variant="outlined" onClick={() => this.props.navigateTo?.('/favorites')}>
                Manage favourites
              </Button>
            }
          />
          <FavoriteCitiesGrid
            favoriteCities={favoriteCities}
            onOpenCity={this.handleOpenCityDetails}
            onRemoveCity={removeFavoriteCity}
            onBrowseCities={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />
        </Box>
      </Box>
    );
  }
}

export default DashboardPage;
