import React from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { SettingsContext, DATA_SOURCE_MODE_OPTIONS } from '../context/SettingsContext.js';
import { MAP_LAYER_OPTIONS } from '../services/browserSettingsStorage.js';
import {
  DATA_SOURCE_LABELS,
  resolveActiveDataSourceId,
  validateOpenWeatherMapApiKey,
} from '../services/weatherApiProviders.js';
import SectionHeading from '../components/SectionHeading.jsx';

function SettingsSection({ title, description, children }) {
  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3.5 }, border: '1px solid', borderColor: 'divider' }}>
      <Typography variant="h4" component="h2" gutterBottom>
        {title}
      </Typography>
      {description ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, maxWidth: 700 }}>
          {description}
        </Typography>
      ) : null}
      {children}
    </Paper>
  );
}

class SettingsPage extends React.Component {
  static contextType = SettingsContext;

  constructor(props) {
    super(props);

    this.state = {
      apiKeyDraft: '',
      mapTilerKeyDraft: '',
      isApiKeyVisible: false,
      isMapTilerKeyVisible: false,
      isApiKeyValidating: false,
      apiKeyValidationResult: null,
      isResetDialogOpen: false,
    };
  }

  componentDidMount() {
    const { settings } = this.context;

    this.setState({
      apiKeyDraft: settings.weatherApiKey,
      mapTilerKeyDraft: settings.mapTilerApiKey,
    });
  }

  handleApiKeyDraftChange = (event) => {
    this.setState({
      apiKeyDraft: event.target.value,
      apiKeyValidationResult: null,
    });
  };

  handleSaveApiKey = async () => {
    const trimmedApiKey = this.state.apiKeyDraft.trim();

    this.context.updateSettings({ weatherApiKey: trimmedApiKey });
    this.setState({ apiKeyDraft: trimmedApiKey });

    if (!trimmedApiKey) {
      this.setState({ apiKeyValidationResult: null });
      return;
    }

    this.setState({ isApiKeyValidating: true });

    const validationResult = await validateOpenWeatherMapApiKey(trimmedApiKey);

    this.setState({ isApiKeyValidating: false, apiKeyValidationResult: validationResult });
  };

  handleValidateApiKey = async () => {
    this.setState({ isApiKeyValidating: true, apiKeyValidationResult: null });

    const validationResult = await validateOpenWeatherMapApiKey(this.state.apiKeyDraft);

    this.setState({ isApiKeyValidating: false, apiKeyValidationResult: validationResult });
  };

  handleDataSourceModeChange = (event) => {
    this.context.updateSettings({ dataSourceMode: event.target.value });
  };

  handleTemperatureUnitChange = (unusedEvent, nextTemperatureUnit) => {
    if (nextTemperatureUnit) {
      this.context.updateSettings({ temperatureUnit: nextTemperatureUnit });
    }
  };

  handleThemeModeChange = (unusedEvent, nextThemeMode) => {
    if (nextThemeMode) {
      this.context.updateSettings({ themeMode: nextThemeMode });
    }
  };

  handleSaveMapTilerKey = () => {
    const trimmedApiKey = this.state.mapTilerKeyDraft.trim();

    this.context.updateSettings({ mapTilerApiKey: trimmedApiKey });
    this.setState({ mapTilerKeyDraft: trimmedApiKey });
  };

  handleMapLayerChange = (event) => {
    this.context.updateSettings({ mapWeatherLayer: event.target.value });
  };

  openResetDialog = () => this.setState({ isResetDialogOpen: true });
  closeResetDialog = () => this.setState({ isResetDialogOpen: false });

  handleConfirmReset = () => {
    this.context.resetAllSettings();

    this.setState({
      apiKeyDraft: '',
      mapTilerKeyDraft: '',
      apiKeyValidationResult: null,
      isResetDialogOpen: false,
    });
  };

  renderValidationResult() {
    const { apiKeyValidationResult, isApiKeyValidating } = this.state;

    if (isApiKeyValidating) {
      return (
        <Alert severity="info" variant="outlined" icon={<CircularProgress size={18} />} sx={{ borderRadius: '8px' }}>
          Asking OpenWeatherMap to validate the key…
        </Alert>
      );
    }

    if (!apiKeyValidationResult) {
      return null;
    }

    return (
      <Alert
        severity={apiKeyValidationResult.isValid ? 'success' : 'error'}
        variant="outlined"
        icon={
          apiKeyValidationResult.isValid ? (
            <CheckCircleOutlineIcon fontSize="inherit" />
          ) : (
            <ErrorOutlineIcon fontSize="inherit" />
          )
        }
        sx={{ borderRadius: '8px' }}
      >
        {apiKeyValidationResult.message}
      </Alert>
    );
  }

  render() {
    const { settings, favoriteCities } = this.context;
    const {
      apiKeyDraft,
      mapTilerKeyDraft,
      isApiKeyVisible,
      isMapTilerKeyVisible,
      isApiKeyValidating,
      isResetDialogOpen,
    } = this.state;

    const activeDataSourceId = resolveActiveDataSourceId(settings);

    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
        <SectionHeading
          overline="Configuration"
          title="Settings"
          description="Everything on this page is saved in this browser's local storage. Nothing is sent to a server except the weather requests themselves."
          action={
            <Chip
              variant="outlined"
              label={`Active source: ${DATA_SOURCE_LABELS[activeDataSourceId]}`}
              sx={{ height: 28 }}
            />
          }
        />

        <SettingsSection
          title="Data source"
          description="Automatic mode uses your OpenWeatherMap key when one is saved and falls back to the keyless Open-Meteo demo source otherwise."
        >
          <FormControl component="fieldset">
            <RadioGroup
              value={settings.dataSourceMode}
              onChange={this.handleDataSourceModeChange}
              aria-label="Data source mode"
            >
              {DATA_SOURCE_MODE_OPTIONS.map((dataSourceOption) => (
                <FormControlLabel
                  key={dataSourceOption.value}
                  value={dataSourceOption.value}
                  control={<Radio size="small" />}
                  label={
                    <Box>
                      <Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                        {dataSourceOption.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {dataSourceOption.description}
                      </Typography>
                    </Box>
                  }
                  sx={{ alignItems: 'flex-start', mb: 1.25, '& .MuiRadio-root': { pt: 0.25 } }}
                />
              ))}
            </RadioGroup>
          </FormControl>
        </SettingsSection>

        <SettingsSection
          title="Your OpenWeatherMap API key"
          description="Sign in at OpenWeatherMap, open the API keys page and create a free key. New keys can take up to two hours to activate."
        >
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="OpenWeatherMap API key"
              value={apiKeyDraft}
              onChange={this.handleApiKeyDraftChange}
              type={isApiKeyVisible ? 'text' : 'password'}
              placeholder="Paste your personal key"
              helperText="Saved only in this browser. Never commit it to the repository."
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => this.setState({ isApiKeyVisible: !isApiKeyVisible })}
                      aria-label={isApiKeyVisible ? 'Hide API key' : 'Show API key'}
                    >
                      {isApiKeyVisible ? (
                        <VisibilityOffOutlinedIcon fontSize="small" />
                      ) : (
                        <VisibilityOutlinedIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                variant="contained"
                onClick={this.handleSaveApiKey}
                disabled={isApiKeyValidating || apiKeyDraft === settings.weatherApiKey}
              >
                Save key
              </Button>
              <Button
                variant="outlined"
                onClick={this.handleValidateApiKey}
                disabled={isApiKeyValidating || !apiKeyDraft.trim()}
              >
                Validate key
              </Button>
              <Link
                href="https://home.openweathermap.org/api_keys"
                target="_blank"
                rel="noreferrer"
                variant="body2"
                sx={{ alignSelf: 'center' }}
              >
                Get a free key
              </Link>
            </Stack>

            {this.renderValidationResult()}

            <Alert severity="warning" variant="outlined" sx={{ borderRadius: '8px' }}>
              A key stored in a browser is readable by anyone using that browser. This app is
              deliberately bring-your-own-key: each visitor uses their own key, and no key is shipped
              inside the bundle.
            </Alert>
          </Stack>
        </SettingsSection>

        <SettingsSection
          title="Display"
          description="Switching units or theme is instant: readings stay in metric and are converted while rendering, so nothing is fetched again."
        >
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                Temperature unit
              </Typography>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={settings.temperatureUnit}
                onChange={this.handleTemperatureUnitChange}
                aria-label="Temperature unit"
                sx={{ display: 'flex', mt: 0.75 }}
              >
                <ToggleButton value="celsius" sx={{ px: 2.5 }}>
                  Celsius (°C)
                </ToggleButton>
                <ToggleButton value="fahrenheit" sx={{ px: 2.5 }}>
                  Fahrenheit (°F)
                </ToggleButton>
              </ToggleButtonGroup>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
                25 °C = 77 °F. Wind speeds follow the same choice: km/h or mph.
              </Typography>
            </Box>

            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                Colour theme
              </Typography>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={settings.themeMode}
                onChange={this.handleThemeModeChange}
                aria-label="Colour theme"
                sx={{ display: 'flex', mt: 0.75 }}
              >
                <ToggleButton value="dark" sx={{ px: 2.5 }}>
                  Dark
                </ToggleButton>
                <ToggleButton value="light" sx={{ px: 2.5 }}>
                  Light
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Stack>
        </SettingsSection>

        <SettingsSection
          title="Map"
          description="The base map is free with OpenStreetMap. Add a MapTiler key for a sharper base style, and use your OpenWeatherMap key for the weather overlays."
        >
          <Stack spacing={2.5}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'flex-start' }}>
              <TextField
                fullWidth
                label="MapTiler API key (optional)"
                value={mapTilerKeyDraft}
                onChange={(event) => this.setState({ mapTilerKeyDraft: event.target.value })}
                type={isMapTilerKeyVisible ? 'text' : 'password'}
                placeholder="Leave empty to use OpenStreetMap tiles"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => this.setState({ isMapTilerKeyVisible: !isMapTilerKeyVisible })}
                        aria-label={isMapTilerKeyVisible ? 'Hide MapTiler key' : 'Show MapTiler key'}
                      >
                        {isMapTilerKeyVisible ? (
                          <VisibilityOffOutlinedIcon fontSize="small" />
                        ) : (
                          <VisibilityOutlinedIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                variant="outlined"
                onClick={this.handleSaveMapTilerKey}
                disabled={mapTilerKeyDraft === settings.mapTilerApiKey}
                sx={{ whiteSpace: 'nowrap', height: 40 }}
              >
                Save map key
              </Button>
            </Stack>

            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                Weather overlay
              </Typography>
              <Select
                fullWidth
                size="small"
                value={settings.mapWeatherLayer}
                onChange={this.handleMapLayerChange}
                sx={{ mt: 0.75 }}
                inputProps={{ 'aria-label': 'Weather overlay layer' }}
              >
                {MAP_LAYER_OPTIONS.map((layerOption) => (
                  <MenuItem
                    key={layerOption.value}
                    value={layerOption.value}
                    disabled={layerOption.value !== 'none' && !settings.weatherApiKey}
                  >
                    {layerOption.label}
                    {layerOption.value !== 'none' && !settings.weatherApiKey ? ' · needs a key' : ''}
                  </MenuItem>
                ))}
              </Select>
            </Box>
          </Stack>
        </SettingsSection>

        <SettingsSection
          title="Saved data"
          description="Favourite cities and preferences live in this browser. Resetting clears all of them and returns every setting to its default."
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', flexGrow: 1 }}>
              Home city: <strong>{settings.homeCity.cityName}</strong> · Saved favourites:{' '}
              <strong>{favoriteCities.length}</strong>
            </Typography>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteForeverOutlinedIcon sx={{ fontSize: 18 }} />}
              onClick={this.openResetDialog}
            >
              Reset everything
            </Button>
          </Stack>
        </SettingsSection>

        <Dialog open={isResetDialogOpen} onClose={this.closeResetDialog}>
          <DialogTitle>Reset all saved data?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              This removes your saved API keys, favourite cities and display preferences from this
              browser. It cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={this.closeResetDialog}>Cancel</Button>
            <Button color="error" variant="contained" onClick={this.handleConfirmReset}>
              Reset everything
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }
}

export default SettingsPage;
