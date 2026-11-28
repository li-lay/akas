import React from 'react';
import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
import ApplicationNavigationBar from './components/ApplicationNavigationBar.jsx';
import ApplicationFooter from './components/ApplicationFooter.jsx';
import { SettingsContext } from './context/SettingsContext.js';

class ApplicationLayout extends React.Component {
  static contextType = SettingsContext;

  render() {
    const isDarkMode = this.context?.settings?.themeMode !== 'light';

    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.default',
          backgroundImage: isDarkMode
            ? 'radial-gradient(900px 520px at 10% -8%, rgba(124, 196, 255, 0.16), transparent 62%), radial-gradient(760px 480px at 92% -4%, rgba(167, 139, 250, 0.14), transparent 64%)'
            : 'radial-gradient(900px 520px at 10% -8%, rgba(11, 107, 203, 0.10), transparent 62%), radial-gradient(760px 480px at 92% -4%, rgba(109, 40, 217, 0.08), transparent 64%)',
          backgroundAttachment: 'fixed',
        }}
      >
        <ApplicationNavigationBar />

        <Box component="main" sx={{ flexGrow: 1, py: { xs: 3, md: 5 } }}>
          <Container maxWidth="lg">
            <Outlet />
          </Container>
        </Box>

        <ApplicationFooter />
      </Box>
    );
  }
}

export default ApplicationLayout;
