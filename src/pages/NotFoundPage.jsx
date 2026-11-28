import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import EmptyStatePanel from '../components/EmptyStatePanel.jsx';
import WeatherConditionIcon from '../components/WeatherConditionIcon.jsx';

class NotFoundPage extends React.Component {
  render() {
    return (
      <Box sx={{ py: { xs: 4, md: 8 } }}>
        <EmptyStatePanel
          icon={<WeatherConditionIcon conditionGroup="fog" size={56} color="#94a3b8" />}
          title="This page drifted away"
          description="The address you opened does not exist in this dashboard. Head back and search for a city instead."
          action={
            <Button variant="contained" onClick={() => this.props.navigateTo?.('/')}>
              Back to dashboard
            </Button>
          }
        />
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 2, color: 'text.secondary' }}>
          404 · Not found
        </Typography>
      </Box>
    );
  }
}

export default NotFoundPage;
