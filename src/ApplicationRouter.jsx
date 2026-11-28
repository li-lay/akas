import React from 'react';
import { Route, Routes } from 'react-router-dom';
import ApplicationLayout from './ApplicationLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CityDetailPage from './pages/CityDetailPage.jsx';
import FavoriteCitiesPage from './pages/FavoriteCitiesPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { withRouterNavigation } from './hoc/withRouterNavigation.jsx';

const ConnectedDashboardPage = withRouterNavigation(DashboardPage);
const ConnectedCityDetailPage = withRouterNavigation(CityDetailPage);
const ConnectedFavoriteCitiesPage = withRouterNavigation(FavoriteCitiesPage);
const ConnectedAboutPage = withRouterNavigation(AboutPage);
const ConnectedNotFoundPage = withRouterNavigation(NotFoundPage);

class ApplicationRouter extends React.Component {
  render() {
    return (
      <Routes>
        <Route element={<ApplicationLayout />}>
          <Route index element={<ConnectedDashboardPage />} />
          <Route path="city/:cityName" element={<ConnectedCityDetailPage />} />
          <Route path="favorites" element={<ConnectedFavoriteCitiesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="about" element={<ConnectedAboutPage />} />
          <Route path="*" element={<ConnectedNotFoundPage />} />
        </Route>
      </Routes>
    );
  }
}

export default ApplicationRouter;
