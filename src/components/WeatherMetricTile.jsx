import React from 'react';
import { Box, Paper, Typography } from '@mui/material';

class WeatherMetricTile extends React.Component {
  render() {
    const { icon, label, value, hint, accentColor } = this.props;

    return (
      <Paper
        elevation={0}
        sx={{
          p: 2.25,
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          minHeight: 132,
          transition: 'transform 160ms ease, border-color 160ms ease',
          '&:hover': { transform: 'translateY(-2px)', borderColor: 'rgba(148, 163, 184, 0.4)' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Typography variant="overline" sx={{ color: 'text.secondary' }}>
            {label}
          </Typography>
          {icon ? <Box sx={{ color: accentColor ?? 'text.secondary', display: 'flex' }}>{icon}</Box> : null}
        </Box>
        <Typography
          sx={{ fontSize: '1.75rem', fontWeight: 600, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}
        >
          {value}
        </Typography>
        {hint ? (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {hint}
          </Typography>
        ) : null}
      </Paper>
    );
  }
}

export default WeatherMetricTile;
