import React from 'react';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { NavLink, Link as RouterLink } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { SettingsContext } from '../context/SettingsContext.js';
import AkasBrandMark from './AkasBrandMark.jsx';
import {
  DATA_SOURCE_LABELS,
  resolveActiveDataSourceId,
} from '../services/weatherApiProviders.js';

const NAVIGATION_ITEMS = [
  { label: 'Dashboard', path: '/' },
  { label: 'Favourites', path: '/favorites' },
  { label: 'About', path: '/about' },
];

class ApplicationNavigationBar extends React.Component {
  static contextType = SettingsContext;

  constructor(props) {
    super(props);

    this.state = { isMobileMenuOpen: false };
  }

  toggleThemeMode = () => {
    const { settings, updateSettings } = this.context;
    updateSettings({ themeMode: settings.themeMode === 'dark' ? 'light' : 'dark' });
  };

  handleTemperatureUnitChange = (unusedEvent, nextTemperatureUnit) => {
    if (!nextTemperatureUnit) {
      return;
    }

    this.context.updateSettings({ temperatureUnit: nextTemperatureUnit });
  };

  openMobileMenu = () => this.setState({ isMobileMenuOpen: true });
  closeMobileMenu = () => this.setState({ isMobileMenuOpen: false });

  renderBrand() {
    return (
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        component={RouterLink}
        to="/"
        sx={{ textDecoration: 'none', color: 'text.primary', flexShrink: 0 }}
      >
        <AkasBrandMark size={36} />
        <Box sx={{ lineHeight: 1.1 }}>
          <Typography sx={{ fontWeight: 600, fontSize: '1.05rem', letterSpacing: '-0.01em' }}>
            Akas
          </Typography>
          <Tooltip title="Bring your own key" placement="bottom-start">
            <Typography
              variant="caption"
              sx={{
                display: 'inline-block',
                color: 'text.secondary',
                fontSize: '0.7rem',
                fontWeight: 600,
                lineHeight: 1,
                letterSpacing: '0.2em',
                mt: '3px',
                cursor: 'default',
              }}
            >
              BYOK
            </Typography>
          </Tooltip>
        </Box>
      </Stack>
    );
  }

  renderDesktopNavigation() {
    return (
      <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
        {NAVIGATION_ITEMS.map((navigationItem) => (
          <NavLink
            key={navigationItem.path}
            to={navigationItem.path}
            end={navigationItem.path === '/'}
            style={{ textDecoration: 'none' }}
          >
            {({ isActive }) => (
              <Button
                size="small"
                sx={{
                  color: isActive ? 'text.primary' : 'text.secondary',
                  bgcolor: isActive ? 'rgba(148, 163, 184, 0.14)' : 'transparent',
                  '&:hover': { bgcolor: 'rgba(148, 163, 184, 0.18)' },
                }}
              >
                {navigationItem.label}
              </Button>
            )}
          </NavLink>
        ))}
      </Stack>
    );
  }

  renderMobileMenu() {
    const { isMobileMenuOpen } = this.state;

    return (
      <>
        <IconButton
          onClick={this.openMobileMenu}
          aria-label="Open navigation menu"
          sx={{ display: { xs: 'inline-flex', md: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        <Drawer
          anchor="right"
          open={isMobileMenuOpen}
          onClose={this.closeMobileMenu}
          PaperProps={{ sx: { width: 260, bgcolor: 'background.default' } }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
            <Typography sx={{ fontWeight: 600 }}>Navigate</Typography>
            <IconButton onClick={this.closeMobileMenu} aria-label="Close navigation menu">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
          <Divider />
          <List sx={{ px: 1, py: 1.5 }}>
            {[...NAVIGATION_ITEMS, { label: 'Settings', path: '/settings' }].map((navigationItem) => (
              <ListItemButton
                key={navigationItem.path}
                component={NavLink}
                to={navigationItem.path}
                end={navigationItem.path === '/'}
                onClick={this.closeMobileMenu}
                sx={{ borderRadius: '8px' }}
              >
                <ListItemText primary={navigationItem.label} />
              </ListItemButton>
            ))}
          </List>
        </Drawer>
      </>
    );
  }

  render() {
    const { settings } = this.context;
    const activeDataSourceId = resolveActiveDataSourceId(settings);
    const isDarkMode = settings.themeMode === 'dark';

    return (
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: isDarkMode ? 'rgba(7, 11, 20, 0.78)' : 'rgba(255, 255, 255, 0.82)',
          backdropFilter: 'blur(18px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: { xs: 1, md: 2 }, minHeight: 68 }}>
            {this.renderBrand()}

            <Box sx={{ flexGrow: 1 }} />

            {this.renderDesktopNavigation()}

            <Chip
              size="small"
              variant="outlined"
              label={DATA_SOURCE_LABELS[activeDataSourceId]}
              sx={{ display: { xs: 'none', sm: 'inline-flex' }, height: 26, fontSize: '0.7rem' }}
            />

            <ToggleButtonGroup
              size="small"
              exclusive
              value={settings.temperatureUnit}
              onChange={this.handleTemperatureUnitChange}
              aria-label="Temperature unit"
              sx={{ display: { xs: 'none', sm: 'flex' }, height: 30 }}
            >
              <ToggleButton
                value="celsius"
                sx={{
                  px: 1.25,
                  py: 0,
                  fontSize: '0.75rem',
                  border: 'none',
                  '&.Mui-selected': { bgcolor: 'rgba(124, 196, 255, 0.24)', color: 'text.primary' },
                }}
              >
                °C
              </ToggleButton>
              <ToggleButton
                value="fahrenheit"
                sx={{
                  px: 1.25,
                  py: 0,
                  fontSize: '0.75rem',
                  border: 'none',
                  '&.Mui-selected': { bgcolor: 'rgba(124, 196, 255, 0.24)', color: 'text.primary' },
                }}
              >
                °F
              </ToggleButton>
            </ToggleButtonGroup>

            <Tooltip title={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}>
              <IconButton onClick={this.toggleThemeMode} aria-label="Toggle colour theme">
                {isDarkMode ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Settings">
              <IconButton
                component={RouterLink}
                to="/settings"
                aria-label="Open settings"
                sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
              >
                <SettingsOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {this.renderMobileMenu()}
          </Toolbar>
        </Container>
      </AppBar>
    );
  }
}

export default ApplicationNavigationBar;
