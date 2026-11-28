import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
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

/**
 * A row is three columns instead of five: the day, its condition and its rain
 * chance share one text block, so the layout cannot overflow when the card is
 * narrow (the detail page puts this list in a ~320px column).
 */
function DailyForecastRow({ dailyPoint, rangeMinimum, rangeMaximum, temperatureUnit, todayLocalDate }) {
  const conditionVisual = describeWeatherCondition(dailyPoint.conditionGroup);
  const unitSymbol = getTemperatureUnitSymbol(temperatureUnit);

  const displayMinimum = convertCelsiusToDisplayTemperature(dailyPoint.minimumC, temperatureUnit);
  const displayMaximum = convertCelsiusToDisplayTemperature(dailyPoint.maximumC, temperatureUnit);

  const totalRange = Math.max(rangeMaximum - rangeMinimum, 1);
  const barOffsetPercent = ((displayMinimum - rangeMinimum) / totalRange) * 100;
  const barWidthPercent = Math.max(((displayMaximum - displayMinimum) / totalRange) * 100, 6);

  const isToday = isSameLocalDate(dailyPoint.localDate, todayLocalDate);
  const conditionLabel = dailyPoint.conditionDescription || conditionVisual.shortLabel;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.15fr) 34px minmax(0, 1.45fr)',
        alignItems: 'center',
        gap: { xs: 1.25, sm: 2 },
        px: { xs: 1.5, sm: 2 },
        py: 1.5,
        borderRadius: '6px',
        transition: 'background-color 160ms ease',
        '&:hover': { bgcolor: 'rgba(148, 163, 184, 0.08)' },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" spacing={0.75} alignItems="baseline" sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', whiteSpace: 'nowrap' }}>
            {isToday ? 'Today' : formatShortWeekday(dailyPoint.localDate)}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
            {formatShortDate(dailyPoint.localDate)}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          spacing={0.4}
          alignItems="center"
          sx={{ color: 'text.secondary', minWidth: 0, mt: 0.25 }}
        >
          <WaterDropOutlinedIcon sx={{ fontSize: 12, flexShrink: 0 }} />
          <Typography
            variant="caption"
            sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {Number.isFinite(dailyPoint.precipitationChancePercent)
              ? formatPercentage(dailyPoint.precipitationChancePercent)
              : '—'}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{ textTransform: 'capitalize', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            · {conditionLabel}
          </Typography>
        </Stack>
      </Box>

      <WeatherConditionIcon
        conditionGroup={dailyPoint.conditionGroup}
        size={30}
        color={conditionVisual.accentColor}
        ariaLabel={conditionVisual.label}
      />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            width: 30,
            flexShrink: 0,
            textAlign: 'right',
            fontSize: '0.75rem',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatTemperatureValue(dailyPoint.minimumC, temperatureUnit)}°
        </Typography>

        <Box
          sx={{
            position: 'relative',
            flex: 1,
            height: 6,
            minWidth: 36,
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
          sx={{
            fontSize: '0.9rem',
            fontWeight: 600,
            flexShrink: 0,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          {formatTemperatureValue(dailyPoint.maximumC, temperatureUnit)}
          <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>
            {unitSymbol}
          </Typography>
        </Typography>
      </Box>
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
