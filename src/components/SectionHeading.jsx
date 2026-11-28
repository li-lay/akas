import React from 'react';
import { Box, Typography } from '@mui/material';

class SectionHeading extends React.Component {
  render() {
    const { overline, title, description, action } = this.props;

    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 2.5,
        }}
      >
        <Box>
          {overline ? (
            <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block' }}>
              {overline}
            </Typography>
          ) : null}
          <Typography variant="h3" component="h2">
            {title}
          </Typography>
          {description ? (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.75, maxWidth: 620 }}>
              {description}
            </Typography>
          ) : null}
        </Box>
        {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
      </Box>
    );
  }
}

export default SectionHeading;
