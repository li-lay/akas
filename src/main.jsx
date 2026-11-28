import React from 'react';
import ReactDOM from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './styles/globalStyles.css';
import SettingsProvider from './context/SettingsProvider.jsx';
import ApplicationRoot from './ApplicationRoot.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SettingsProvider>
      <ApplicationRoot />
    </SettingsProvider>
  </React.StrictMode>,
);
