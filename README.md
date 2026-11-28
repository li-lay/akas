# Akas

A simple bring-your-own-key weather dashboard — អាកាស (Khmer for "sky" / "weather").

Built with Vite, React 18 (class components), MUI, React Router v6, Context API and Leaflet.

## Features

- Current conditions, hourly chart and 5-day forecast for any searched city
- Map with weather overlays (precipitation, clouds, temperature, wind)
- Favourites and settings saved in `localStorage`
- °C / °F, light / dark theme
- Works without a key using Open-Meteo as a demo source

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## API keys

No keys are stored in the repo. Add your own OpenWeatherMap key (and optionally a MapTiler key) on the **Settings** page — keys stay in your browser's `localStorage` and are sent only to the provider.

Without a key the app runs on the free Open-Meteo demo source. Maps use OpenStreetMap tiles.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 5173 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the build on port 4173 |
| `npm run lint` | Lint with oxlint |
