import React from 'react';
import { Box, Paper, Typography } from '@mui/material';

class EmptyStatePanel extends React.Component {
  render() {
    const { icon, title, description, action } = this.props;

    return (
      <Paper
        elevation={0}
        sx={{
          p: { xs: 4, sm: 6 },
          border: '1px dashed',
          borderColor: 'divider',
          textAlign: 'center',
          display: 'grid',
          justifyItems: 'center',
          gap: 1.25,
        }}
      >
        {icon ? <Box sx={{ color: 'text.secondary', mb: 0.5 }}>{icon}</Box> : null}
        <Typography variant="h4" component="h3">
          {title}
        </Typography>
        {description ? (
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 460 }}>
            {description}
          </Typography>
        ) : null}
        {action ? <Box sx={{ mt: 2 }}>{action}</Box> : null}
      </Paper>
    );
  }
}

export default EmptyStatePanel;
