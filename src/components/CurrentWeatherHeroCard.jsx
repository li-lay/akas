import React from 'react';
import { Box, Button, Chip, Divider, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import WeatherConditionIcon from './WeatherConditionIcon.jsx';
import { describeWeatherCondition } from '../utils/weatherConditionMapper.js';
import {
  formatHumidity,
  formatAirPressure,
  formatTemperature,
  formatTemperatureRange,
  formatTemperatureValue,
  formatVisibility,
  formatWindDirection,
  formatWindSpeed,
  getTemperatureUnitSymbol,
  resolveMeasurementSystemFromTemperatureUnit,
} from '../utils/unitFormatter.js';
import { formatObservationTime } from '../utils/dateFormatter.js';

function HeroStatistic({ label, value }) {
  return (
    <Box sx={{ minWidth: 96 }}>
      <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block' }}>
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
    </Box>
  );
}

class CurrentWeatherHeroCard extends React.Component {
  renderMetricsRow() {
    const { weatherSnapshot, temperatureUnit } = this.props;
    const { current } = weatherSnapshot;
    const measurementSystem = resolveMeasurementSystemFromTemperatureUnit(temperatureUnit);
    const windDirectionLabel = formatWindDirection(current.windDirectionDeg);

    return (
      <Stack
        direction="row"
        divider={<Divider orientation="vertical" flexItem sx={{ opacity: 0.35 }} />}
        spacing={{ xs: 2, sm: 3 }}
        sx={{ flexWrap: 'wrap', rowGap: 2 }}
      >
        <HeroStatistic
          label="Feels like"
          value={formatTemperature(current.feelsLikeC, temperatureUnit)}
        />
        <HeroStatistic label="Humidity" value={formatHumidity(current.humidityPercent)} />
        <HeroStatistic
          label="Wind"
          value={`${formatWindSpeed(current.windSpeedKph, measurementSystem)}${
            windDirectionLabel ? ` ${windDirectionLabel}` : ''
          }`}
        />
        <HeroStatistic label="Pressure" value={formatAirPressure(current.pressureHpa)} />
        {Number.isFinite(current.visibilityKm) ? (
          <HeroStatistic label="Visibility" value={formatVisibility(current.visibilityKm)} />
        ) : null}
      </Stack>
    );
  }

  render() {
    const {
      weatherSnapshot,
      temperatureUnit,
      isFavorite = false,
      onToggleFavorite,
      onViewDetails,
      onSetAsHomeCity,
    } = this.props;

    const { location, current, daily, dataSourceId, dataSourceLabel } = weatherSnapshot;
    const conditionVisual = describeWeatherCondition(current.conditionGroup);
    const unitSymbol = getTemperatureUnitSymbol(temperatureUnit);
    const todayForecast = daily?.[0];
    const isDemoSource = dataSourceId === 'openMeteo';

    return (
      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '12px',
          border: '1px solid',
          borderColor: 'divider',
          backgroundImage: `linear-gradient(135deg, ${conditionVisual.gradientStart}, ${conditionVisual.gradientEnd})`,
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0b1120' : '#ffffff'),
          p: { xs: 3, sm: 4 },
          '&::after': {
            content: '""',
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            top: -140,
            right: -80,
            background: `radial-gradient(circle, ${conditionVisual.accentColor}26, transparent 68%)`,
            pointerEvents: 'none',
          },
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={{ xs: 2, sm: 3 }}
          sx={{ position: 'relative', zIndex: 1 }}
        >
          <Box>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              {[location.cityName, location.countryName].filter(Boolean).join(' · ')}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mt: 0.5 }}>
              <Typography variant="h1" component="p" sx={{ lineHeight: 0.95 }}>
                {formatTemperatureValue(current.temperatureC, temperatureUnit)}
              </Typography>
              <Typography sx={{ fontSize: '1.6rem', fontWeight: 500, color: 'text.secondary', mt: 1 }}>
                {unitSymbol}
              </Typography>
            </Box>

            <Typography variant="h4" component="p" sx={{ mt: 1 }}>
              {current.conditionDescription
                ? current.conditionDescription.replace(/^\w/, (character) => character.toUpperCase())
                : conditionVisual.label}
            </Typography>

            {todayForecast ? (
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                Today {formatTemperatureRange(todayForecast.minimumC, todayForecast.maximumC, temperatureUnit)}
                {Number.isFinite(todayForecast.precipitationChancePercent)
                  ? ` · ${Math.round(todayForecast.precipitationChancePercent)}% chance of rain`
                  : ''}
              </Typography>
            ) : null}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <WeatherConditionIcon
              conditionGroup={current.conditionGroup}
              isNight={current.isNight}
              size={128}
              color={conditionVisual.accentColor}
              ariaLabel={conditionVisual.label}
            />
          </Box>
        </Stack>

        <Divider sx={{ my: 3, opacity: 0.3 }} />

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          {this.renderMetricsRow()}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            mt: 3,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {formatObservationTime(current.localIso)}
            </Typography>
            <Chip
              size="small"
              label={isDemoSource ? `${dataSourceLabel} · no key needed` : dataSourceLabel}
              variant="outlined"
              sx={{ height: 24, fontSize: '0.7rem' }}
            />
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            {onSetAsHomeCity ? (
              <Button size="small" variant="text" onClick={onSetAsHomeCity}>
                Set as home
              </Button>
            ) : null}
            {onToggleFavorite ? (
              <Tooltip title={isFavorite ? 'Remove from favourites' : 'Save to favourites'}>
                <IconButton
                  size="small"
                  onClick={onToggleFavorite}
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
            ) : null}
            {onViewDetails ? (
              <Button
                size="medium"
                variant="contained"
                disableElevation
                endIcon={<ArrowForwardIcon sx={{ fontSize: 18 }} />}
                onClick={onViewDetails}
                sx={{
                  height: 42,
                  px: 2.75,
                  fontWeight: 700,
                  letterSpacing: '0.01em',
                  color: '#ffffff',
                  backgroundImage: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
                  boxShadow: '0 10px 24px rgba(37, 99, 235, 0.38)',
                  transition: 'transform 140ms ease, box-shadow 140ms ease',
                  '&:hover': {
                    backgroundImage: 'linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)',
                    boxShadow: '0 14px 30px rgba(37, 99, 235, 0.52)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Explore
              </Button>
            ) : null}
          </Stack>
        </Box>
      </Paper>
    );
  }
}

export default CurrentWeatherHeroCard;
