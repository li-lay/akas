import React from 'react';
import { Box, Typography } from '@mui/material';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import WeatherConditionIcon from './WeatherConditionIcon.jsx';
import { describeWeatherCondition } from '../utils/weatherConditionMapper.js';
import {
  convertCelsiusToDisplayTemperature,
  formatPercentage,
  formatTemperatureValue,
  getTemperatureUnitSymbol,
} from '../utils/unitFormatter.js';
import { formatShortDate, formatShortWeekday, isSameLocalDate } from '../utils/dateFormatter.js';

function DailyForecastRow({ dailyPoint, rangeMinimum, rangeMaximum, temperatureUnit, todayLocalDate }) {
  const conditionVisual = describeWeatherCondition(dailyPoint.conditionGroup);
  const unitSymbol = getTemperatureUnitSymbol(temperatureUnit);

  const displayMinimum = convertCelsiusToDisplayTemperature(dailyPoint.minimumC, temperatureUnit);
  const displayMaximum = convertCelsiusToDisplayTemperature(dailyPoint.maximumC, temperatureUnit);

  const totalRange = Math.max(rangeMaximum - rangeMinimum, 1);
  const barOffsetPercent = ((displayMinimum - rangeMinimum) / totalRange) * 100;
  const barWidthPercent = Math.max(((displayMaximum - displayMinimum) / totalRange) * 100, 6);

  const isToday = isSameLocalDate(dailyPoint.localDate, todayLocalDate);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(64px, 0.8fr) 32px minmax(110px, 2fr)',
          sm: 'minmax(78px, 0.7fr) 40px minmax(56px, 0.5fr) minmax(110px, 1.8fr) minmax(88px, 0.7fr)',
        },
        alignItems: 'center',
        gap: { xs: 1.25, sm: 2 },
        px: { xs: 1.5, sm: 2 },
        py: 1.5,
        borderRadius: '6px',
        transition: 'background-color 160ms ease',
        '&:hover': { bgcolor: 'rgba(148, 163, 184, 0.08)' },
      }}
    >
      <Box>
        <Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
          {isToday ? 'Today' : formatShortWeekday(dailyPoint.localDate)}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {formatShortDate(dailyPoint.localDate)}
        </Typography>
      </Box>

      <WeatherConditionIcon
        conditionGroup={dailyPoint.conditionGroup}
        size={30}
        color={conditionVisual.accentColor}
        ariaLabel={conditionVisual.label}
      />

      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.4, color: 'text.secondary' }}>
        <WaterDropOutlinedIcon sx={{ fontSize: 13 }} />
        <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {Number.isFinite(dailyPoint.precipitationChancePercent)
            ? formatPercentage(dailyPoint.precipitationChancePercent)
            : '—'}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            width: 32,
            textAlign: 'right',
            fontSize: '0.75rem',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatTemperatureValue(dailyPoint.minimumC, temperatureUnit)}
          <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>
            °
          </Typography>
        </Typography>
        <Box
          sx={{
            position: 'relative',
            flex: 1,
            height: 6,
            minWidth: 48,
            borderRadius: 999,
            bgcolor: 'rgba(148, 163, 184, 0.18)',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${Math.max(Math.min(barOffsetPercent, 100), 0)}%`,
              width: `${Math.min(barWidthPercent, 100)}%`,
              borderRadius: 999,
              background: `linear-gradient(90deg, ${conditionVisual.accentColor}aa, #fb923c)`,
            }}
          />
        </Box>
        <Typography
          sx={{ fontSize: '0.9rem', fontWeight: 600, width: 34, fontVariantNumeric: 'tabular-nums' }}
        >
          {formatTemperatureValue(dailyPoint.maximumC, temperatureUnit)}
          <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>
            {unitSymbol}
          </Typography>
        </Typography>
      </Box>

      <Typography
        variant="caption"
        sx={{
          display: { xs: 'none', sm: 'block' },
          color: 'text.secondary',
          textTransform: 'capitalize',
          textAlign: 'right',
        }}
      >
        {dailyPoint.conditionDescription || conditionVisual.shortLabel}
      </Typography>
    </Box>
  );
}

class DailyForecastList extends React.Component {
  render() {
    const { dailyForecast, temperatureUnit, todayLocalDate } = this.props;

    if (!dailyForecast || dailyForecast.length === 0) {
      return (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          No daily forecast is available for this location.
        </Typography>
      );
    }

    const displayTemperatures = dailyForecast.flatMap((dailyPoint) => [
      convertCelsiusToDisplayTemperature(dailyPoint.minimumC, temperatureUnit),
      convertCelsiusToDisplayTemperature(dailyPoint.maximumC, temperatureUnit),
    ]);

    const rangeMinimum = Math.min(...displayTemperatures.filter(Number.isFinite));
    const rangeMaximum = Math.max(...displayTemperatures.filter(Number.isFinite));

    return (
      <Box sx={{ display: 'grid', gap: 0.25 }}>
        {dailyForecast.map((dailyPoint) => (
          <DailyForecastRow
            key={dailyPoint.localDate}
            dailyPoint={dailyPoint}
            rangeMinimum={rangeMinimum}
            rangeMaximum={rangeMaximum}
            temperatureUnit={temperatureUnit}
            todayLocalDate={todayLocalDate}
          />
        ))}
      </Box>
    );
  }
}

export default DailyForecastList;
