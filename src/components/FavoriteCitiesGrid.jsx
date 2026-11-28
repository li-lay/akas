import React from 'react';
import { Box, Button, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import TravelExploreOutlinedIcon from '@mui/icons-material/TravelExploreOutlined';
import EmptyStatePanel from './EmptyStatePanel.jsx';
import { formatCoordinatePair } from '../utils/unitFormatter.js';

const FAVORITE_CARD_GRADIENTS = [
  'linear-gradient(135deg, rgba(124, 196, 255, 0.28), rgba(56, 189, 248, 0.04))',
  'linear-gradient(135deg, rgba(167, 139, 250, 0.28), rgba(139, 92, 246, 0.04))',
  'linear-gradient(135deg, rgba(251, 191, 36, 0.26), rgba(249, 115, 22, 0.05))',
  'linear-gradient(135deg, rgba(52, 211, 153, 0.26), rgba(16, 185, 129, 0.04))',
];

class FavoriteCitiesGrid extends React.Component {
  renderEmptyState() {
    const { onBrowseCities } = this.props;

    return (
      <EmptyStatePanel
        icon={<TravelExploreOutlinedIcon sx={{ fontSize: 40 }} />}
        title="No saved cities yet"
        description="Open any city forecast and press the heart button to keep it here. Saved cities live in this browser only."
        action={
          onBrowseCities ? (
            <Button variant="contained" onClick={onBrowseCities}>
              Find a city
            </Button>
          ) : null
        }
      />
    );
  }

  render() {
    const { favoriteCities, onOpenCity, onRemoveCity } = this.props;

    if (!favoriteCities || favoriteCities.length === 0) {
      return this.renderEmptyState();
    }

    return (
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
          },
        }}
      >
        {favoriteCities.map((favoriteCity, index) => (
          <Paper
            key={favoriteCity.cityKey}
            elevation={0}
            sx={{
              position: 'relative',
              p: 2.5,
              border: '1px solid',
              borderColor: 'divider',
              backgroundImage: FAVORITE_CARD_GRADIENTS[index % FAVORITE_CARD_GRADIENTS.length],
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              transition: 'transform 160ms ease, border-color 160ms ease',
              '&:hover': { transform: 'translateY(-3px)', borderColor: 'rgba(148, 163, 184, 0.42)' },
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, fontSize: '1.1rem' }} noWrap>
                  {favoriteCity.cityName}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {favoriteCity.countryName || favoriteCity.countryCode || 'Unknown country'}
                </Typography>
              </Box>

              {onRemoveCity ? (
                <Tooltip title="Remove from favourites">
                  <IconButton
                    size="small"
                    onClick={() => onRemoveCity(favoriteCity.cityKey)}
                    aria-label={`Remove ${favoriteCity.cityName} from favourites`}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              ) : null}
            </Stack>

            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
            >
              {formatCoordinatePair(favoriteCity.latitude, favoriteCity.longitude) || 'Coordinates unavailable'}
            </Typography>

            <Button
              size="small"
              endIcon={<KeyboardArrowRightIcon sx={{ fontSize: 16 }} />}
              onClick={() => onOpenCity?.(favoriteCity)}
              sx={{ alignSelf: 'flex-start', mt: 'auto', px: 0.5 }}
            >
              Open forecast
            </Button>
          </Paper>
        ))}
      </Box>
    );
  }
}

export default FavoriteCitiesGrid;
