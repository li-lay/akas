import React from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { BrowserRouter } from 'react-router-dom';
import { SettingsContext } from './context/SettingsContext.js';
import { getApplicationTheme } from './theme/applicationTheme.js';
import ApplicationRouter from './ApplicationRouter.jsx';

/**
 * Sits inside SettingsProvider so the theme can follow the saved preference.
 * The theme object is cached per mode in applicationTheme.js, keeping re-renders
 * from regenerating every MUI style.
 */
class ApplicationRoot extends React.Component {
  static contextType = SettingsContext;

  render() {
    const themeMode = this.context?.settings?.themeMode ?? 'dark';

    return (
      <ThemeProvider theme={getApplicationTheme(themeMode)}>
        <CssBaseline />
        <BrowserRouter>
          <ApplicationRouter />
        </BrowserRouter>
      </ThemeProvider>
    );
  }
}

export default ApplicationRoot;
