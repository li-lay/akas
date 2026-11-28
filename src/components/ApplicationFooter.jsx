import React from 'react';
import { Box, Container, Link, Stack, Typography } from '@mui/material';

class ApplicationFooter extends React.Component {
  render() {
    return (
      <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', py: 3, mt: 6 }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Akas · University React assignment · class components, React Router, Context API
            </Typography>
            <Stack direction="row" spacing={2}>
              <Link
                href="https://openweathermap.org/"
                target="_blank"
                rel="noreferrer"
                variant="caption"
                color="inherit"
                underline="hover"
                sx={{ color: 'text.secondary' }}
              >
                OpenWeatherMap
              </Link>
              <Link
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
                variant="caption"
                color="inherit"
                underline="hover"
                sx={{ color: 'text.secondary' }}
              >
                Open-Meteo
              </Link>
              <Link
                href="https://www.openstreetmap.org/"
                target="_blank"
                rel="noreferrer"
                variant="caption"
                color="inherit"
                underline="hover"
                sx={{ color: 'text.secondary' }}
              >
                OpenStreetMap
              </Link>
            </Stack>
          </Stack>
        </Container>
      </Box>
    );
  }
}

export default ApplicationFooter;
