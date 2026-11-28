import React from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import { SettingsContext } from '../context/SettingsContext.js';
import FavoriteCitiesGrid from '../components/FavoriteCitiesGrid.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { buildCityDetailPath } from '../utils/cityRouteHelpers.js';

class FavoriteCitiesPage extends React.Component {
  static contextType = SettingsContext;

  handleOpenCity = (cityRecord) => {
    this.props.navigateTo?.(buildCityDetailPath(cityRecord));
  };

  render() {
    const { favoriteCities, removeFavoriteCity } = this.context;

    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
        <SectionHeading
          overline="Saved places"
          title="Favourite cities"
          description="Everything here is stored in this browser only. Open a city for its full forecast, or remove it when you are done."
          action={
            <Button variant="outlined" onClick={() => this.props.navigateTo?.('/')}>
              Back to dashboard
            </Button>
          }
        />

        <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            {favoriteCities.length === 0
              ? 'No cities saved yet.'
              : `${favoriteCities.length} saved ${
                  favoriteCities.length === 1 ? 'city' : 'cities'
                } of a maximum of 12.`}
          </Typography>
          <FavoriteCitiesGrid
            favoriteCities={favoriteCities}
            onOpenCity={this.handleOpenCity}
            onRemoveCity={removeFavoriteCity}
            onBrowseCities={() => this.props.navigateTo?.('/')}
          />
        </Paper>
      </Box>
    );
  }
}

export default FavoriteCitiesPage;
