import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import WeatherConditionIcon from './WeatherConditionIcon.jsx';
import {
  convertCelsiusToDisplayTemperature,
  getTemperatureUnitSymbol,
} from '../utils/unitFormatter.js';
import { formatHourLabel } from '../utils/dateFormatter.js';

class HourlyTemperatureChart extends React.Component {
  buildChartPoints() {
    const { hourlyForecast, temperatureUnit } = this.props;

    return (hourlyForecast ?? [])
      .filter((hourlyPoint) => Number.isFinite(hourlyPoint.temperatureC))
      .map((hourlyPoint) => ({
        hourLabel: formatHourLabel(hourlyPoint.localIso),
        temperatureValue: Number(
          convertCelsiusToDisplayTemperature(hourlyPoint.temperatureC, temperatureUnit).toFixed(1),
        ),
        conditionGroup: hourlyPoint.conditionGroup,
      }));
  }

  renderTooltipContent({ active, payload, label }) {
    if (!active || !payload?.length) {
      return null;
    }

    const { temperatureUnit } = this.props;
    const unitSymbol = getTemperatureUnitSymbol(temperatureUnit);

    return (
      <Box
        sx={{
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '8px',
          px: 1.5,
          py: 1,
          backdropFilter: 'blur(12px)',
        }}
      >
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 600 }}>
          {payload[0].value}
          {unitSymbol}
        </Typography>
      </Box>
    );
  }

  renderHourlyIconStrip() {
    const { hourlyForecast, accentColor } = this.props;

    return (
      <Box
        sx={{
          display: 'grid',
          gridAutoFlow: 'column',
          gridAutoColumns: 'minmax(56px, 1fr)',
          gap: 0.5,
          overflowX: 'auto',
          pt: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        {(hourlyForecast ?? []).map((hourlyPoint) => (
          <Box
            key={`hourly-icon-${hourlyPoint.localIso}`}
            sx={{ display: 'grid', justifyItems: 'center', gap: 0.25, py: 1, minWidth: 56 }}
          >
            <WeatherConditionIcon
              conditionGroup={hourlyPoint.conditionGroup}
              isNight={hourlyPoint.isNight}
              size={30}
              color={accentColor}
              ariaLabel="Hourly condition"
            />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {formatHourLabel(hourlyPoint.localIso)}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  }

  render() {
    const { temperatureUnit, accentColor = '#7cc4ff', gradientId = 'hourlyTemperatureGradient' } = this.props;
    const chartPoints = this.buildChartPoints();
    const unitSymbol = getTemperatureUnitSymbol(temperatureUnit);

    if (chartPoints.length === 0) {
      return (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          No hourly forecast data is available for this location.
        </Typography>
      );
    }

    const temperatures = chartPoints.map((chartPoint) => chartPoint.temperatureValue);
    const lowestTemperature = Math.min(...temperatures);
    const highestTemperature = Math.max(...temperatures);

    return (
      <Box>
        <Box sx={{ width: '100%', height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartPoints} margin={{ top: 18, right: 12, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={accentColor} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={accentColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" stroke="rgba(148, 163, 184, 0.18)" vertical={false} />
              <XAxis
                dataKey="hourLabel"
                tick={{ fill: 'rgba(203, 213, 225, 0.72)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={18}
              />
              <YAxis
                domain={[Math.floor(lowestTemperature - 3), Math.ceil(highestTemperature + 3)]}
                tick={{ fill: 'rgba(203, 213, 225, 0.72)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickCount={4}
                allowDecimals={false}
                tickFormatter={(value) => `${value}${unitSymbol}`}
                width={58}
              />
              <Tooltip content={this.renderTooltipContent.bind(this)} cursor={{ stroke: accentColor, strokeOpacity: 0.35 }} />
              <Area
                type="monotone"
                dataKey="temperatureValue"
                stroke={accentColor}
                strokeWidth={2.4}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>

        {this.renderHourlyIconStrip()}
      </Box>
    );
  }
}

export default HourlyTemperatureChart;
