import React from 'react';
import { Box } from '@mui/material';
import ThermostatOutlinedIcon from '@mui/icons-material/ThermostatOutlined';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import AirOutlinedIcon from '@mui/icons-material/AirOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import CloudOutlinedIcon from '@mui/icons-material/CloudOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import WbTwilightOutlinedIcon from '@mui/icons-material/WbTwilightOutlined';
import WeatherMetricTile from './WeatherMetricTile.jsx';
import {
  formatAirPressure,
  formatHumidity,
  formatPercentage,
  formatTemperature,
  formatVisibility,
  formatWindDirection,
  formatWindSpeed,
  resolveMeasurementSystemFromTemperatureUnit,
} from '../utils/unitFormatter.js';
import { formatHourLabel } from '../utils/dateFormatter.js';
import { describeWeatherCondition } from '../utils/weatherConditionMapper.js';

class CurrentConditionsMetrics extends React.Component {
  render() {
    const { weatherSnapshot, temperatureUnit } = this.props;
    const { current } = weatherSnapshot;
    const measurementSystem = resolveMeasurementSystemFromTemperatureUnit(temperatureUnit);
    const conditionVisual = describeWeatherCondition(current.conditionGroup);
    const windDirectionLabel = formatWindDirection(current.windDirectionDeg);

    const metricTiles = [
      {
        label: 'Feels like',
        value: formatTemperature(current.feelsLikeC, temperatureUnit),
        hint: 'Apparent temperature',
        icon: <ThermostatOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Humidity',
        value: formatHumidity(current.humidityPercent),
        hint: 'Relative humidity',
        icon: <WaterDropOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Wind',
        value: formatWindSpeed(current.windSpeedKph, measurementSystem),
        hint: windDirectionLabel ? `Blowing from ${windDirectionLabel}` : 'Sustained speed',
        icon: <AirOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Pressure',
        value: formatAirPressure(current.pressureHpa),
        hint: 'Mean sea level',
        icon: <SpeedOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Cloud cover',
        value: formatPercentage(current.cloudCoverPercent),
        hint: 'Sky coverage',
        icon: <CloudOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Visibility',
        value: formatVisibility(current.visibilityKm),
        hint: 'Horizontal range',
        icon: <VisibilityOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Sunrise',
        value: current.sunriseLocalIso ? formatHourLabel(current.sunriseLocalIso) : '--:--',
        hint: 'Local time',
        icon: <WbTwilightOutlinedIcon fontSize="small" />,
      },
      {
        label: 'Sunset',
        value: current.sunsetLocalIso ? formatHourLabel(current.sunsetLocalIso) : '--:--',
        hint: 'Local time',
        icon: <WbTwilightOutlinedIcon fontSize="small" />,
      },
    ];

    return (
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(4, minmax(0, 1fr))',
          },
        }}
      >
        {metricTiles.map((metricTile) => (
          <WeatherMetricTile
            key={metricTile.label}
            label={metricTile.label}
            value={metricTile.value}
            hint={metricTile.hint}
            icon={metricTile.icon}
            accentColor={conditionVisual.accentColor}
          />
        ))}
      </Box>
    );
  }
}

export default CurrentConditionsMetrics;
