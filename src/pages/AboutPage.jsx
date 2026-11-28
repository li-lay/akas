import React from 'react';
import { Box, Button, Chip, Divider, Link, Paper, Stack, Typography } from '@mui/material';
import { SettingsContext } from '../context/SettingsContext.js';
import SectionHeading from '../components/SectionHeading.jsx';

const ARCHITECTURE_NOTES = [
  {
    title: 'Class components with real lifecycles',
    description:
      'Pages fetch in componentDidMount, clean up timers and async work in componentWillUnmount, and react to prop or context changes in componentDidUpdate. No function component in this project uses hooks.',
  },
  {
    title: 'One-way data flow through Context',
    description:
      'SettingsProvider owns every global value: API keys, unit choice, theme, home city and favourites. Children read it with static contextType and change it only through named updater functions.',
  },
  {
    title: 'Routing without withRouter',
    description:
      'React Router v6 exposes params and navigation only through hooks, so withRouterNavigation is a small bridge that injects routeParams, routeLocation and navigateTo into class pages as props.',
  },
  {
    title: 'A provider layer the UI cannot see through',
    description:
      'OpenWeatherMap and Open-Meteo return very different payloads. weatherApiProviders normalises both into one snapshot shape, so no component ever branches on which API answered.',
  },
  {
    title: 'Canonical metric, derived display',
    description:
      'Readings are stored in Celsius and km/h. Formatting happens during render, which is why switching °C/°F is instant and never triggers a second network request.',
  },
  {
    title: 'Imperative library, contained',
    description:
      'Leaflet needs a real DOM node. WeatherMapPanel is the only component that touches the DOM directly: it creates the map on mount, syncs it on update and destroys it on unmount.',
  },
];

class AboutPage extends React.Component {
  static contextType = SettingsContext;

  render() {
    const { settings, favoriteCities } = this.context;

    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
        <SectionHeading
          overline="About this project"
          title="Akas — a bring-your-own-key weather dashboard"
          description="Akas (អាកាស, “sky” or “weather” in Khmer) was built for a university React assignment with Vite, React 18, MUI, React Router v6, Leaflet and Recharts. No backend, no login, no stored accounts."
        />

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            border: '1px solid',
            borderColor: 'divider',
            backgroundImage:
              'linear-gradient(135deg, rgba(124, 196, 255, 0.18), rgba(167, 139, 250, 0.06))',
          }}
        >
          <Typography variant="h4" component="h2" gutterBottom>
            How your key is handled
          </Typography>
          <Stack spacing={1.5}>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 780 }}>
              This app is deliberately bring-your-own-key. You paste your own OpenWeatherMap key in
              Settings, it is written to this browser&apos;s local storage, and requests go directly
              from the browser to the provider. Nothing is proxied through a server, and no key is
              embedded in the built bundle.
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 780 }}>
              That also means the key is visible to anyone who can open this browser profile. That
              trade-off is acceptable here because each visitor uses their own personal key; a
              production app with a shared key would need a small backend proxy instead.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              <Chip size="small" label="No backend" variant="outlined" />
              <Chip size="small" label="No login" variant="outlined" />
              <Chip size="small" label="No analytics" variant="outlined" />
              <Chip size="small" label={`${favoriteCities.length} saved cities`} variant="outlined" />
            </Stack>
          </Stack>
        </Paper>

        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          }}
        >
          {ARCHITECTURE_NOTES.map((architectureNote) => (
            <Paper
              key={architectureNote.title}
              elevation={0}
              sx={{ p: 2.75, border: '1px solid', borderColor: 'divider' }}
            >
              <Typography variant="h4" component="h3" sx={{ fontSize: '1.02rem', mb: 1 }}>
                {architectureNote.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {architectureNote.description}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3 }, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h4" component="h2" gutterBottom>
            Data sources
          </Typography>
          <Divider sx={{ mb: 2, opacity: 0.5 }} />
          <Stack spacing={1}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Weather data:{' '}
              <Link href="https://openweathermap.org/" target="_blank" rel="noreferrer">
                OpenWeatherMap
              </Link>{' '}
              with your key, or the keyless{' '}
              <Link href="https://open-meteo.com/" target="_blank" rel="noreferrer">
                Open-Meteo
              </Link>{' '}
              demo source.
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Map tiles:{' '}
              <Link href="https://www.openstreetmap.org/" target="_blank" rel="noreferrer">
                OpenStreetMap
              </Link>{' '}
              by default, or your own{' '}
              <Link href="https://www.maptiler.com/" target="_blank" rel="noreferrer">
                MapTiler
              </Link>{' '}
              key for a sharper base map. Weather overlays reuse the OpenWeatherMap key.
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Current source: <strong>{settings.dataSourceMode}</strong> · Home city:{' '}
              <strong>{settings.homeCity.cityName}</strong>
            </Typography>
          </Stack>

          <Button variant="outlined" sx={{ mt: 2.5 }} onClick={() => this.props.navigateTo?.('/settings')}>
            Open settings
          </Button>
        </Paper>
      </Box>
    );
  }
}

export default AboutPage;
