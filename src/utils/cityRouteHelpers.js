/**
 * City coordinates travel in the URL so a detail page can be refreshed,
 * bookmarked or shared without losing which place it refers to.
 */
export function buildCityDetailPath(cityRecord) {
  const cityName = String(cityRecord?.cityName ?? '').trim();

  if (!cityName) {
    return '/';
  }

  const searchParams = new URLSearchParams();

  if (Number.isFinite(cityRecord.latitude) && Number.isFinite(cityRecord.longitude)) {
    searchParams.set('lat', cityRecord.latitude.toFixed(4));
    searchParams.set('lon', cityRecord.longitude.toFixed(4));
  }

  if (cityRecord.countryName) {
    searchParams.set('country', cityRecord.countryName);
  }

  if (cityRecord.countryCode) {
    searchParams.set('cc', cityRecord.countryCode);
  }

  const queryString = searchParams.toString();

  return `/city/${encodeURIComponent(cityName)}${queryString ? `?${queryString}` : ''}`;
}

export function readCityQueryFromLocation(routeParams, routeLocation) {
  const searchParams = new URLSearchParams(routeLocation?.search ?? '');
  const latitude = Number.parseFloat(searchParams.get('lat'));
  const longitude = Number.parseFloat(searchParams.get('lon'));

  return {
    cityName: decodeURIComponent(routeParams?.cityName ?? ''),
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
    countryName: searchParams.get('country') ?? '',
    countryCode: searchParams.get('cc') ?? '',
  };
}
