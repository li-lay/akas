import React from 'react';
import { Box, Container, Link, Stack, Typography } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';

class ApplicationFooter extends React.Component {
  render() {
    return (
      <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', py: 3, mt: 6 }}>
        <Container maxWidth="lg">
          {/* Three tracks on desktop so the credit sits dead centre between the
              app line and the provider links; one stacked column on mobile. */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) auto minmax(0, 1fr)' },
              columnGap: 3,
              rowGap: 1,
              alignItems: 'center',
            }}
          >
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', justifySelf: 'start' }}
            >
              Akas · a simple BYOK weather dashboard
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                justifySelf: { xs: 'start', sm: 'center' },
              }}
            >
              Developed by
              <Link
                href="https://github.com/li-lay"
                target="_blank"
                rel="noreferrer"
                color="inherit"
                underline="hover"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  fontWeight: 600,
                  color: 'text.primary',
                  '&:hover': { color: 'primary.main' },
                }}
              >
                <GitHubIcon sx={{ fontSize: 15 }} />
                LILAY
              </Link>
            </Typography>
            <Stack
              direction="row"
              spacing={2}
              sx={{ justifySelf: { xs: 'start', sm: 'end' }, flexWrap: 'wrap', rowGap: 0.5 }}
            >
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
          </Box>
        </Container>
      </Box>
    );
  }
}

export default ApplicationFooter;
