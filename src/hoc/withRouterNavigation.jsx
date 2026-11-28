import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

/**
 * React Router v6 dropped `withRouter`: route params, location and navigation
 * are only reachable through hooks. This bridge is the single hook-based
 * function component in the project, and its only job is to hand those values
 * to a class component as ordinary props.
 *
 * Injected props: `routeParams`, `routeLocation`, `navigateTo`.
 */
export function withRouterNavigation(WrappedComponent) {
  function RouterBridge(props) {
    const routeParams = useParams();
    const routeLocation = useLocation();
    const navigateTo = useNavigate();

    return (
      <WrappedComponent
        {...props}
        routeParams={routeParams}
        routeLocation={routeLocation}
        navigateTo={navigateTo}
      />
    );
  }

  RouterBridge.displayName = `withRouterNavigation(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return RouterBridge;
}
