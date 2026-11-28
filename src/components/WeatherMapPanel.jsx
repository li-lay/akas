import React from 'react';
import { Box, Chip, MenuItem, Paper, Select, Stack, Typography } from '@mui/material';
import L from 'leaflet';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import {
  buildBaseMapTileConfiguration,
  buildWeatherOverlayTileConfiguration,
  resolveWeatherOverlayLegend,
} from '../services/mapTileProviders.js';
import { MAP_LAYER_OPTIONS } from '../services/browserSettingsStorage.js';

const DEFAULT_MAP_ZOOM_LEVEL = 11;

/**
 * Leaflet owns a real DOM node, so this component is the one place where an
 * imperative library lifecycle is bridged into React: create in
 * componentDidMount, react to prop changes in componentDidUpdate, and fully
 * tear down in componentWillUnmount (also what keeps React 18 StrictMode's
 * double mount from throwing "Map container is already initialized").
 */
class WeatherMapPanel extends React.Component {
  constructor(props) {
    super(props);

    this.mapContainerRef = React.createRef();
    this.mapInstance = null;
    this.baseTileLayer = null;
    this.weatherOverlayLayer = null;
    this.locationMarker = null;
    this.locationHalo = null;
  }

  componentDidMount() {
    this.initializeMap();
  }

  componentDidUpdate(previousProps) {
    const coordinatesChanged =
      previousProps.latitude !== this.props.latitude ||
      previousProps.longitude !== this.props.longitude;

    const baseMapConfigurationChanged =
      previousProps.mapTilerApiKey !== this.props.mapTilerApiKey;

    const overlayConfigurationChanged =
      previousProps.activeMapLayer !== this.props.activeMapLayer ||
      previousProps.weatherApiKey !== this.props.weatherApiKey;

    if (coordinatesChanged) {
      this.moveMapToCoordinates();
    }

    if (baseMapConfigurationChanged) {
      this.refreshBaseTileLayer();
    }

    if (overlayConfigurationChanged) {
      this.refreshWeatherOverlayLayer();
    }
  }

  componentWillUnmount() {
    this.destroyMap();
  }

  initializeMap() {
    const { latitude, longitude } = this.props;

    if (this.mapInstance || !this.mapContainerRef.current || !Number.isFinite(latitude)) {
      return;
    }

    this.mapInstance = L.map(this.mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: DEFAULT_MAP_ZOOM_LEVEL,
      scrollWheelZoom: false,
      worldCopyJump: true,
    });

    this.refreshBaseTileLayer();
    this.refreshWeatherOverlayLayer();
    this.placeLocationMarker();

    // The panel is often mounted inside a card that is still measuring itself.
    window.setTimeout(() => {
      this.mapInstance?.invalidateSize();
    }, 180);
  }

  destroyMap() {
    if (!this.mapInstance) {
      return;
    }

    this.mapInstance.remove();
    this.mapInstance = null;
    this.baseTileLayer = null;
    this.weatherOverlayLayer = null;
    this.locationMarker = null;
    this.locationHalo = null;
  }

  moveMapToCoordinates() {
    const { latitude, longitude, locationLabel } = this.props;

    if (!this.mapInstance || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return;
    }

    this.mapInstance.setView([latitude, longitude], DEFAULT_MAP_ZOOM_LEVEL);

    if (this.locationHalo) {
      this.locationHalo.setLatLng([latitude, longitude]);
    }

    if (this.locationMarker) {
      this.locationMarker.setLatLng([latitude, longitude]);

      if (locationLabel) {
        this.locationMarker.setPopupContent(locationLabel);
      }
    }
  }

  refreshBaseTileLayer() {
    if (!this.mapInstance) {
      return;
    }

    if (this.baseTileLayer) {
      this.baseTileLayer.remove();
      this.baseTileLayer = null;
    }

    const baseMapConfiguration = buildBaseMapTileConfiguration(this.props.mapTilerApiKey);

    this.baseTileLayer = L.tileLayer(baseMapConfiguration.tileUrlTemplate, {
      attribution: baseMapConfiguration.attribution,
      maxZoom: baseMapConfiguration.maximumZoomLevel,
    }).addTo(this.mapInstance);
  }

  refreshWeatherOverlayLayer() {
    if (!this.mapInstance) {
      return;
    }

    if (this.weatherOverlayLayer) {
      this.weatherOverlayLayer.remove();
      this.weatherOverlayLayer = null;
    }

    const overlayConfiguration = buildWeatherOverlayTileConfiguration({
      layerId: this.props.activeMapLayer,
      weatherApiKey: this.props.weatherApiKey,
    });

    if (!overlayConfiguration) {
      return;
    }

    this.weatherOverlayLayer = L.tileLayer(overlayConfiguration.tileUrlTemplate, {
      attribution: overlayConfiguration.attribution,
      opacity: overlayConfiguration.opacity,
      className: overlayConfiguration.className,
      zIndex: 420,
      maxZoom: 19,
    }).addTo(this.mapInstance);
  }

  placeLocationMarker() {
    const { latitude, longitude, locationLabel } = this.props;

    if (!this.mapInstance || !Number.isFinite(latitude)) {
      return;
    }

    this.locationHalo = L.circle([latitude, longitude], {
      radius: 2500,
      color: '#7cc4ff',
      weight: 1,
      opacity: 0.55,
      fillColor: '#7cc4ff',
      fillOpacity: 0.14,
      interactive: false,
    }).addTo(this.mapInstance);

    this.locationMarker = L.circleMarker([latitude, longitude], {
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: '#2f8fff',
      fillOpacity: 0.95,
    })
      .addTo(this.mapInstance)
      .bindPopup(locationLabel || 'Selected location');
  }

  renderLayerSelector() {
    const { activeMapLayer, onMapLayerChange, hasWeatherApiKey } = this.props;

    return (
      <Select
        size="small"
        value={hasWeatherApiKey ? (activeMapLayer ?? 'none') : 'none'}
        onChange={(event) => onMapLayerChange?.(event.target.value)}
        sx={{ minWidth: 156, fontSize: '0.85rem' }}
        inputProps={{ 'aria-label': 'Weather overlay layer' }}
        renderValue={(selectedValue) => {
          if (!hasWeatherApiKey) {
            return 'Overlay needs a key';
          }

          return (
            MAP_LAYER_OPTIONS.find((layerOption) => layerOption.value === selectedValue)?.label ??
            selectedValue
          );
        }}
      >
        {MAP_LAYER_OPTIONS.map((layerOption) => (
          <MenuItem
            key={layerOption.value}
            value={layerOption.value}
            disabled={layerOption.value !== 'none' && !hasWeatherApiKey}
          >
            {layerOption.label}
          </MenuItem>
        ))}
      </Select>
    );
  }

  renderOverlayLegend() {
    const { activeMapLayer, hasWeatherApiKey } = this.props;

    if (!hasWeatherApiKey || !activeMapLayer || activeMapLayer === 'none') {
      return null;
    }

    const overlayLegend = resolveWeatherOverlayLegend(activeMapLayer);

    if (!overlayLegend) {
      return null;
    }

    return (
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        sx={{ px: 2.5, pb: 1.5, flexWrap: 'wrap', rowGap: 0.75 }}
      >
        <Typography variant="caption" sx={{ color: 'text.secondary', mr: 'auto' }}>
          {overlayLegend.label} · OpenWeatherMap
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {overlayLegend.minimumLabel}
        </Typography>
        <Box
          sx={{
            width: 132,
            height: 8,
            borderRadius: '4px',
            border: '1px solid',
            borderColor: 'divider',
            background: `linear-gradient(90deg, ${overlayLegend.colorStops.join(', ')})`,
          }}
        />
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {overlayLegend.maximumLabel}
        </Typography>
      </Stack>
    );
  }

  render() {
    const { latitude, longitude, locationLabel, mapTilerApiKey } = this.props;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return (
        <Paper elevation={0} sx={{ p: 4, border: '1px dashed', borderColor: 'divider', textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            This location has no coordinates, so the map cannot be drawn.
          </Typography>
        </Paper>
      );
    }

    return (
      <Paper
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '12px' }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          sx={{ px: 2.5, py: 1.75, flexWrap: 'wrap', rowGap: 1 }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <MapOutlinedIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
            <Box>
              <Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>Weather map</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {locationLabel}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <Chip
              size="small"
              variant="outlined"
              label={mapTilerApiKey ? 'MapTiler base map' : 'OpenStreetMap base map'}
              sx={{ height: 24, fontSize: '0.7rem' }}
            />
            {this.renderLayerSelector()}
          </Stack>
        </Stack>

        {this.renderOverlayLegend()}

        <Box
          ref={this.mapContainerRef}
          className="weather-map-canvas"
          sx={{ height: { xs: 300, sm: 380 }, width: '100%', bgcolor: '#0b1220' }}
          aria-label={`Map of ${locationLabel}`}
        />
      </Paper>
    );
  }
}

export default WeatherMapPanel;
