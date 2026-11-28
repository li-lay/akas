/**
 * Approximate, key-free location lookup for the very first visit.
 *
 * Both providers answer over HTTPS with CORS enabled and need no key. They are
 * tried in order and the first usable answer wins; every failure is swallowed
 * so a blocked request simply leaves the built-in default city in place.
 */

const IP_LOCATION_LOOKUP_TIMEOUT_MILLISECONDS = 4500;

async function fetchJsonWithTimeout(requestUrl) {
  const abortController = new AbortController();
  const timeoutHandle = window.setTimeout(
    () => abortController.abort(),
    IP_LOCATION_LOOKUP_TIMEOUT_MILLISECONDS,
  );

  try {
    const response = await fetch(requestUrl, { signal: abortController.signal });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } finally {
    window.clearTimeout(timeoutHandle);
  }
}

function buildApproximateCity(candidate) {
  if (!candidate) {
    return null;
  }

  const latitude = Number(candidate.latitude);
  const longitude = Number(candidate.longitude);
  const cityName = String(candidate.cityName ?? '').trim();

  if (!cityName || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  return {
    cityName,
    countryName: String(candidate.countryName ?? '').trim(),
    countryCode: String(candidate.countryCode ?? '').trim().toUpperCase(),
    latitude,
    longitude,
  };
}

async function lookupWithGeojs() {
  const payload = await fetchJsonWithTimeout('https://get.geojs.io/v1/ip/geo.json');

  return buildApproximateCity({
    cityName: payload?.city,
    countryName: payload?.country,
    countryCode: payload?.country_code,
    latitude: payload?.latitude,
    longitude: payload?.longitude,
  });
}

async function lookupWithIpWhoIs() {
  const payload = await fetchJsonWithTimeout('https://ipwho.is/');

  if (payload?.success === false) {
    return null;
  }

  return buildApproximateCity({
    cityName: payload?.city,
    countryName: payload?.country,
    countryCode: payload?.country_code,
    latitude: payload?.latitude,
    longitude: payload?.longitude,
  });
}

const IP_LOCATION_PROVIDERS = [lookupWithGeojs, lookupWithIpWhoIs];

export async function fetchApproximateLocationFromIpAddress() {
  for (const locationProvider of IP_LOCATION_PROVIDERS) {
    try {
      const approximateCity = await locationProvider();

      if (approximateCity) {
        return approximateCity;
      }
    } catch {
      // Provider blocked, offline or timed out: try the next one.
    }
  }

  return null;
}
