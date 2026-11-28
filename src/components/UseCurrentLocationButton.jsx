import React from 'react';
import { Button, CircularProgress } from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';

function describeGeolocationError(geolocationError) {
  switch (geolocationError?.code) {
    case geolocationError?.PERMISSION_DENIED:
      return 'Location permission was denied. You can still search for a city by name.';
    case geolocationError?.POSITION_UNAVAILABLE:
      return 'Your position is unavailable right now. Try again in a moment.';
    case geolocationError?.TIMEOUT:
      return 'Locating you took too long. Try again, or search for a city by name.';
    default:
      return 'Your browser could not determine your location.';
  }
}

class UseCurrentLocationButton extends React.Component {
  constructor(props) {
    super(props);

    this.state = { isLocating: false };
  }

  componentWillUnmount() {
    this.isComponentMounted = false;
  }

  componentDidMount() {
    this.isComponentMounted = true;
  }

  handleClick = () => {
    const { onLocationResolved, onLocationError } = this.props;

    if (!navigator.geolocation) {
      onLocationError?.('This browser does not support geolocation.');
      return;
    }

    this.setState({ isLocating: true });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!this.isComponentMounted) {
          return;
        }

        this.setState({ isLocating: false });

        onLocationResolved?.({
          cityName: 'Current location',
          countryName: '',
          countryCode: '',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (geolocationError) => {
        if (!this.isComponentMounted) {
          return;
        }

        this.setState({ isLocating: false });
        onLocationError?.(describeGeolocationError(geolocationError));
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  render() {
    const { isLocating } = this.state;
    const { label = 'Use my location', size = 'medium', variant = 'outlined', sx } = this.props;

    const mergedSx = [
      { whiteSpace: 'nowrap', flexShrink: 0 },
      ...(Array.isArray(sx) ? sx : [sx].filter(Boolean)),
    ];

    return (
      <Button
        variant={variant}
        size={size}
        onClick={this.handleClick}
        disabled={isLocating}
        startIcon={isLocating ? <CircularProgress size={14} /> : <MyLocationIcon sx={{ fontSize: 18 }} />}
        sx={mergedSx}
      >
        {isLocating ? 'Locating…' : label}
      </Button>
    );
  }
}

export default UseCurrentLocationButton;
