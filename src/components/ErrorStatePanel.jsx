import React from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

class ErrorStatePanel extends React.Component {
  render() {
    const { title = 'Something went wrong', message, onRetry, retryLabel = 'Try again' } = this.props;

    return (
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          border: '1px solid',
          borderColor: 'divider',
          backgroundImage:
            'linear-gradient(135deg, rgba(248, 113, 113, 0.16), rgba(248, 113, 113, 0.02))',
          display: 'flex',
          gap: 2.5,
          alignItems: 'flex-start',
          flexWrap: 'wrap',
        }}
      >
        <ErrorOutlineIcon sx={{ color: 'error.main', fontSize: 30, mt: 0.25 }} />
        <Box sx={{ flex: '1 1 260px' }}>
          <Typography variant="h4" component="h3" gutterBottom>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 620 }}>
            {message}
          </Typography>
        </Box>
        {onRetry ? (
          <Button variant="outlined" onClick={onRetry} sx={{ alignSelf: 'center' }}>
            {retryLabel}
          </Button>
        ) : null}
      </Paper>
    );
  }
}

export default ErrorStatePanel;
