import React from 'react';
import {
  Box,
  CircularProgress,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { SettingsContext } from '../context/SettingsContext.js';
import { describeWeatherRequestError, fetchCitySuggestions } from '../services/weatherApiProviders.js';

const SUGGESTION_DEBOUNCE_MILLISECONDS = 350;
const SUGGESTION_MINIMUM_CHARACTERS = 2;

/**
 * Debounced, keyboard friendly city search. All async results are guarded by a
 * request counter so a slow response for "Ph" can never overwrite the results
 * of a later "Phnom Penh" request.
 */
class CitySearchBar extends React.Component {
  static contextType = SettingsContext;

  constructor(props) {
    super(props);

    this.state = {
      queryValue: props.initialQueryValue ?? '',
      suggestions: [],
      activeSuggestionIndex: -1,
      isSearching: false,
      isSuggestionListOpen: false,
      searchErrorMessage: '',
    };

    this.debounceTimer = null;
    this.latestRequestSequence = 0;
    this.blurCloseTimer = null;
  }

  componentWillUnmount() {
    window.clearTimeout(this.debounceTimer);
    window.clearTimeout(this.blurCloseTimer);
  }

  handleQueryChange = (event) => {
    const nextQueryValue = event.target.value;

    this.setState({
      queryValue: nextQueryValue,
      activeSuggestionIndex: -1,
      isSuggestionListOpen: true,
      searchErrorMessage: '',
    });

    window.clearTimeout(this.debounceTimer);

    if (nextQueryValue.trim().length < SUGGESTION_MINIMUM_CHARACTERS) {
      this.setState({ suggestions: [], isSearching: false });
      return;
    }

    this.debounceTimer = window.setTimeout(() => {
      this.loadSuggestions(nextQueryValue);
    }, SUGGESTION_DEBOUNCE_MILLISECONDS);
  };

  async loadSuggestions(queryValue) {
    const requestSequence = this.latestRequestSequence + 1;
    this.latestRequestSequence = requestSequence;

    this.setState({ isSearching: true });

    try {
      const suggestions = await fetchCitySuggestions({
        query: queryValue,
        settings: this.context.settings,
      });

      if (requestSequence !== this.latestRequestSequence) {
        return;
      }

      this.setState({ suggestions, isSearching: false, activeSuggestionIndex: -1 });
    } catch (error) {
      if (requestSequence !== this.latestRequestSequence) {
        return;
      }

      this.setState({
        suggestions: [],
        isSearching: false,
        searchErrorMessage: describeWeatherRequestError(error),
      });
    }
  }

  handleSubmit = (event) => {
    event.preventDefault();

    const { queryValue, suggestions, activeSuggestionIndex } = this.state;
    const trimmedQueryValue = queryValue.trim();

    if (!trimmedQueryValue) {
      return;
    }

    const preferredSuggestion =
      suggestions[activeSuggestionIndex] ?? suggestions[0] ?? { cityName: trimmedQueryValue };

    this.commitCitySelection(preferredSuggestion);
  };

  handleSuggestionMouseDown = (suggestion) => {
    // mousedown fires before blur, so the selection is not swallowed.
    this.commitCitySelection(suggestion);
  };

  handleKeyDown = (event) => {
    const { suggestions, activeSuggestionIndex, isSuggestionListOpen } = this.state;

    if (event.key === 'Escape') {
      this.setState({ isSuggestionListOpen: false, activeSuggestionIndex: -1 });
      return;
    }

    if (!isSuggestionListOpen || suggestions.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.setState({
        activeSuggestionIndex: (activeSuggestionIndex + 1) % suggestions.length,
      });
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.setState({
        activeSuggestionIndex:
          activeSuggestionIndex <= 0 ? suggestions.length - 1 : activeSuggestionIndex - 1,
      });
    }
  };

  commitCitySelection = (cityRecord) => {
    window.clearTimeout(this.debounceTimer);

    this.setState({
      queryValue: cityRecord.displayLabel ?? cityRecord.cityName,
      isSuggestionListOpen: false,
      activeSuggestionIndex: -1,
      suggestions: [],
      searchErrorMessage: '',
    });

    this.props.onCitySelected?.(cityRecord);
  };

  handleFocus = () => {
    if (this.state.suggestions.length > 0) {
      this.setState({ isSuggestionListOpen: true });
    }
  };

  handleBlur = () => {
    this.blurCloseTimer = window.setTimeout(() => {
      this.setState({ isSuggestionListOpen: false, activeSuggestionIndex: -1 });
    }, 140);
  };

  handleClear = () => {
    window.clearTimeout(this.debounceTimer);

    this.setState({
      queryValue: '',
      suggestions: [],
      isSuggestionListOpen: false,
      activeSuggestionIndex: -1,
      searchErrorMessage: '',
    });
  };

  render() {
    const {
      placeholder = 'Search for a city',
      helperText,
      autoFocus = false,
      size = 'medium',
    } = this.props;

    const {
      queryValue,
      suggestions,
      activeSuggestionIndex,
      isSearching,
      isSuggestionListOpen,
      searchErrorMessage,
    } = this.state;

    const shouldShowSuggestionList = isSuggestionListOpen && suggestions.length > 0;

    return (
      <Box component="form" onSubmit={this.handleSubmit} sx={{ position: 'relative', width: '100%' }}>
        <TextField
          fullWidth
          size={size}
          value={queryValue}
          autoFocus={autoFocus}
          placeholder={placeholder}
          onChange={this.handleQueryChange}
          onKeyDown={this.handleKeyDown}
          onFocus={this.handleFocus}
          onBlur={this.handleBlur}
          error={Boolean(searchErrorMessage)}
          helperText={searchErrorMessage || helperText}
          inputProps={{
            'aria-label': 'Search for a city',
            autoComplete: 'off',
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                {isSearching ? (
                  <CircularProgress size={16} sx={{ mr: 0.5 }} />
                ) : queryValue ? (
                  <IconButton size="small" onClick={this.handleClear} aria-label="Clear search">
                    <CloseIcon fontSize="small" />
                  </IconButton>
                ) : null}
              </InputAdornment>
            ),
            sx: {
              borderRadius: '8px',
              bgcolor: 'rgba(148, 163, 184, 0.08)',
              '& fieldset': { borderColor: 'divider' },
            },
          }}
        />

        {shouldShowSuggestionList ? (
          <Paper
            elevation={9}
            sx={{
              position: 'absolute',
              zIndex: 30,
              top: 'calc(100% + 6px)',
              left: 0,
              right: 0,
              borderRadius: '8px',
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
            }}
          >
            <List dense disablePadding>
              {suggestions.map((suggestion, suggestionIndex) => (
                <ListItemButton
                  key={suggestion.cityKey ?? `${suggestion.cityName}-${suggestionIndex}`}
                  selected={suggestionIndex === activeSuggestionIndex}
                  onMouseDown={() => this.handleSuggestionMouseDown(suggestion)}
                  sx={{ py: 1 }}
                >
                  <ListItemText
                    primary={suggestion.cityName}
                    secondary={[suggestion.regionName, suggestion.countryName].filter(Boolean).join(', ')}
                    primaryTypographyProps={{ fontWeight: 600, fontSize: '0.92rem' }}
                    secondaryTypographyProps={{ fontSize: '0.78rem' }}
                  />
                  <Typography variant="caption" sx={{ color: 'text.secondary', ml: 2 }}>
                    {suggestion.countryCode}
                  </Typography>
                </ListItemButton>
              ))}
            </List>
          </Paper>
        ) : null}
      </Box>
    );
  }
}

export default CitySearchBar;
