import { createTheme } from '@mui/material/styles';

const APPLICATION_FONT_STACK = [
  'Inter',
  'system-ui',
  '-apple-system',
  'Segoe UI',
  'Roboto',
  'Helvetica Neue',
  'Arial',
  'sans-serif',
].join(', ');

const cachedApplicationThemes = Object.create(null);

function buildApplicationTheme(themeMode) {
  const isDarkMode = themeMode === 'dark';

  return createTheme({
    palette: {
      mode: themeMode,
      primary: {
        main: isDarkMode ? '#7cc4ff' : '#0b6bcb',
        contrastText: isDarkMode ? '#04121f' : '#ffffff',
      },
      secondary: {
        main: isDarkMode ? '#a78bfa' : '#6d28d9',
      },
      background: {
        default: isDarkMode ? '#070b14' : '#eef2f9',
        paper: isDarkMode ? '#0e1422' : '#ffffff',
      },
      text: {
        primary: isDarkMode ? '#eef2ff' : '#0b1220',
        secondary: isDarkMode ? 'rgba(203, 213, 225, 0.76)' : 'rgba(15, 23, 42, 0.68)',
      },
      divider: isDarkMode ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.1)',
      success: { main: isDarkMode ? '#34d399' : '#047857' },
      warning: { main: isDarkMode ? '#fbbf24' : '#b45309' },
      error: { main: isDarkMode ? '#fb7185' : '#be123c' },
      info: { main: isDarkMode ? '#7cc4ff' : '#0b6bcb' },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: APPLICATION_FONT_STACK,
      h1: {
        fontSize: 'clamp(2.2rem, 5.4vw, 3.5rem)',
        fontWeight: 600,
        letterSpacing: '-0.035em',
        lineHeight: 1.04,
      },
      h2: {
        fontSize: 'clamp(1.9rem, 3.4vw, 2.5rem)',
        fontWeight: 600,
        letterSpacing: '-0.025em',
      },
      h3: { fontSize: '1.4rem', fontWeight: 600, letterSpacing: '-0.02em' },
      h4: { fontSize: '1.15rem', fontWeight: 600, letterSpacing: '-0.01em' },
      h6: { fontWeight: 600, letterSpacing: '0.01em' },
      subtitle2: { letterSpacing: '0.02em' },
      button: { letterSpacing: '0' },
      overline: { letterSpacing: '0.14em', fontSize: '0.68rem', fontWeight: 600 },
      body2: { lineHeight: 1.6 },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
        },
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600 },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600, borderRadius: 6 },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
        styleOverrides: {
          tooltip: { fontSize: '0.75rem', borderRadius: 6 },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
    },
  });
}

/**
 * Themes are cached per mode because MUI re-generates every styled component
 * when it receives a new theme object. Returning a stable object keeps
 * re-renders cheap.
 */
export function getApplicationTheme(themeMode) {
  const resolvedThemeMode = themeMode === 'light' ? 'light' : 'dark';

  if (!cachedApplicationThemes[resolvedThemeMode]) {
    cachedApplicationThemes[resolvedThemeMode] = buildApplicationTheme(resolvedThemeMode);
  }

  return cachedApplicationThemes[resolvedThemeMode];
}
