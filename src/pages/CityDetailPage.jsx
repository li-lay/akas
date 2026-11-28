import React from 'react';
import { Alert, Box, Button, Chip, Divider, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import { SettingsContext } from '../context/SettingsContext.js';
import {
  DATA_SOURCE_LABELS,
  describeWeatherRequestError,
  fetchWeatherSnapshot,
  resolveActiveDataSourceId,
} from '../services/weatherApiProviders.js';
import CurrentWeatherHeroCard from '../components/CurrentWeatherHeroCard.jsx';
import CurrentConditionsMetrics from '../components/CurrentConditionsMetrics.jsx';
import HourlyTemperatureChart from '../components/HourlyTemperatureChart.jsx';
import DailyForecastList from '../components/DailyForecastList.jsx';
import WeatherMapPanel from '../components/WeatherMapPanel.jsx';
import LoadingStatePlaceholder from '../components/LoadingStatePlaceholder.jsx';
import ErrorStatePanel from '../components/ErrorStatePanel.jsx';
import { readCityQueryFromLocation } from '../utils/cityRouteHelpers.js';
import { describeWeatherCondition } from '../utils/weatherConditionMapper.js';
import { formatCoordinatePair } from '../utils/unitFormatter.js';

class CityDetailPage extends React.Component {
  static contextType = SettingsContext;

  constructor(props) {
    super(props);

    this.state = {
      weatherSnapshot: null,
      isLoading: true,
      errorMessage: '',
    };

    this.isComponentMounted = false;
    this.lastRequestKey = null;
  }

  componentDidMount() {
    this.isComponentMounted = true;
    this.lastRequestKey = this.buildRequestKey(this.props, this.context.settings);
    this.loadWeatherForRouteCity();
  }

  componentDidUpdate() {
    const nextRequestKey = this.buildRequestKey(this.props, this.context.settings);

    if (nextRequestKey !== this.lastRequestKey) {
      this.lastRequestKey = nextRequestKey;
      this.loadWeatherForRouteCity();
    }
  }

  componentWillUnmount() {
    this.isComponentMounted = false;
    document.title = 'Akas — Weather';
  }

  buildRequestKey(props, settings) {
    const cityQuery = readCityQueryFromLocation(props.routeParams, props.routeLocation);

    return [
      resolveActiveDataSourceId(settings),
      settings.weatherApiKey,
      cityQuery.cityName,
      cityQuery.latitude ?? '',
      cityQuery.longitude ?? '',
    ].join('|');
  }

  async loadWeatherForRouteCity() {
    const cityQuery = readCityQueryFromLocation(this.props.routeParams, this.props.routeLocation);
    const { settings } = this.context;

    this.setState({ isLoading: true, errorMessage: '' });

    try {
      const weatherSnapshot = await fetchWeatherSnapshot({ cityQuery, settings });

      if (!this.isComponentMounted) {
        return;
      }

      document.title = `${weatherSnapshot.location.cityName} · Akas`;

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

  handleToggleFavorite = () => {
    const { weatherSnapshot } = this.state;
    const { favoriteCities, addFavoriteCity, removeFavoriteCity } = this.context;

    if (!weatherSnapshot) {
      return;
    }

    const { location } = weatherSnapshot;
    const existingFavorite = favoriteCities.find(
      (favoriteCity) => favoriteCity.cityName.toLowerCase() === location.cityName.toLowerCase(),
    );

    if (existingFavorite) {
      removeFavoriteCity(existingFavorite.cityKey);
      return;
    }

    addFavoriteCity({
      cityName: location.cityName,
      countryName: location.countryName,
      countryCode: location.countryCode,
      latitude: location.latitude,
      longitude: location.longitude,
    });
  };

  handleSetAsHomeCity = () => {
    const { weatherSnapshot } = this.state;

    if (!weatherSnapshot) {
      return;
    }

    const { location } = weatherSnapshot;

    this.context.setHomeCity({
      cityName: location.cityName,
      countryName: location.countryName,
      countryCode: location.countryCode,
      latitude: location.latitude,
      longitude: location.longitude,
    });
  };

  renderPageHeader() {
    const { weatherSnapshot } = this.state;
    const { settings, favoriteCities } = this.context;
    const routeCityName = readCityQueryFromLocation(this.props.routeParams, this.props.routeLocation).cityName;

    const isFavorite = Boolean(
      weatherSnapshot &&
        favoriteCities.some(
          (favoriteCity) =>
            favoriteCity.cityName.toLowerCase() === weatherSnapshot.location.cityName.toLowerCase(),
        ),
    );

    return (
      <Box>
        <Button
          size="small"
          startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
          onClick={() => this.props.navigateTo?.('/')}
          sx={{ mb: 1.5, px: 0.5 }}
        >
          Back to dashboard
        </Button>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
          spacing={2}
        >
          <Box>
            <Typography variant="h2" component="h1">
              {weatherSnapshot?.location.cityName ?? routeCityName}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.75, flexWrap: 'wrap', rowGap: 0.75 }}>
              {weatherSnapshot?.location.countryName ? (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {weatherSnapshot.location.countryName}
                </Typography>
              ) : null}
              {weatherSnapshot ? (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {formatCoordinatePair(
                    weatherSnapshot.location.latitude,
                    weatherSnapshot.location.longitude,
                  )}
                </Typography>
              ) : null}
              {weatherSnapshot ? (
                <Chip
                  size="small"
                  variant="outlined"
                  label={DATA_SOURCE_LABELS[weatherSnapshot.dataSourceId]}
                  sx={{ height: 22, fontSize: '0.68rem' }}
                />
              ) : null}
              <Chip
                size="small"
                variant="outlined"
                label={settings.temperatureUnit === 'fahrenheit' ? '°F' : '°C'}
                sx={{ height: 22, fontSize: '0.68rem' }}
              />
            </Stack>
          </Box>

          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<HomeOutlinedIcon sx={{ fontSize: 16 }} />}
              onClick={this.handleSetAsHomeCity}
              disabled={!weatherSnapshot}
            >
              Set as home city
            </Button>
            <Tooltip title={isFavorite ? 'Remove from favourites' : 'Save to favourites'}>
              <IconButton
                onClick={this.handleToggleFavorite}
                disabled={!weatherSnapshot}
                aria-label={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
                sx={{ border: '1px solid', borderColor: 'divider' }}
              >
                {isFavorite ? (
                  <FavoriteIcon fontSize="small" color="error" />
                ) : (
                  <FavoriteBorderIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Box>
    );
  }

  renderForecastPanels() {
    const { weatherSnapshot } = this.state;
    const { settings } = this.context;

    if (!weatherSnapshot) {
      return null;
    }

    const conditionVisual = describeWeatherCondition(weatherSnapshot.current.conditionGroup);

    return (
      <>
        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.5fr) minmax(0, 1fr)' },
            alignItems: 'start',
          }}
        >
          <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3 }, border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
              <Typography variant="h4" component="h2">
                Next 36 hours
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {conditionVisual.label} · 3 hour steps
              </Typography>
            </Stack>
            <HourlyTemperatureChart
              hourlyForecast={weatherSnapshot.hourly}
              temperatureUnit={settings.temperatureUnit}
              accentColor={conditionVisual.accentColor}
              gradientId="cityDetailHourlyGradient"
            />
          </Paper>

          <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3 }, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h4" component="h2" sx={{ mb: 1.5 }}>
              5 day outlook
            </Typography>
            <DailyForecastList
              dailyForecast={weatherSnapshot.daily}
              temperatureUnit={settings.temperatureUnit}
              todayLocalDate={weatherSnapshot.current.localIso?.slice(0, 10)}
            />
          </Paper>
        </Box>

        <CurrentConditionsMetrics
          weatherSnapshot={weatherSnapshot}
          temperatureUnit={settings.temperatureUnit}
        />

        <WeatherMapPanel
          latitude={weatherSnapshot.location.latitude}
          longitude={weatherSnapshot.location.longitude}
          locationLabel={[weatherSnapshot.location.cityName, weatherSnapshot.location.countryName]
            .filter(Boolean)
            .join(', ')}
          mapTilerApiKey={settings.mapTilerApiKey}
          weatherApiKey={settings.weatherApiKey}
          activeMapLayer={settings.mapWeatherLayer}
          hasWeatherApiKey={Boolean(settings.weatherApiKey)}
          onMapLayerChange={(nextMapLayer) => this.context.updateSettings({ mapWeatherLayer: nextMapLayer })}
        />
      </>
    );
  }

  render() {
    const { weatherSnapshot, isLoading, errorMessage } = this.state;
    const { settings, favoriteCities } = this.context;
    const activeDataSourceId = resolveActiveDataSourceId(settings);

    const isFavorite = Boolean(
      weatherSnapshot &&
        favoriteCities.some(
          (favoriteCity) =>
            favoriteCity.cityName.toLowerCase() === weatherSnapshot.location.cityName.toLowerCase(),
        ),
    );

    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: { xs: 3, md: 3.5 } }}>
        {this.renderPageHeader()}

        {activeDataSourceId === 'openMeteo' && !settings.isDemoSourceNoticeDismissed ? (
          <Alert
            severity="info"
            variant="outlined"
            sx={{ borderRadius: '8px' }}
            closeText="Dismiss notice"
            onClose={() => this.context.updateSettings({ isDemoSourceNoticeDismissed: true })}
          >
            This forecast comes from the keyless Open-Meteo demo source. Overlay layers on the map
            need an OpenWeatherMap key.
          </Alert>
        ) : null}

        {isLoading ? <LoadingStatePlaceholder /> : null}

        {!isLoading && errorMessage ? (
          <ErrorStatePanel
            title="This forecast is unavailable"
            message={errorMessage}
            onRetry={() => this.loadWeatherForRouteCity()}
          />
        ) : null}

        {!isLoading && weatherSnapshot ? (
          <>
            <CurrentWeatherHeroCard
              weatherSnapshot={weatherSnapshot}
              temperatureUnit={settings.temperatureUnit}
              isFavorite={isFavorite}
              onToggleFavorite={this.handleToggleFavorite}
            />
            <Divider sx={{ opacity: 0.4 }} />
            {this.renderForecastPanels()}
          </>
        ) : null}
      </Box>
    );
  }
}

export default CityDetailPage;
