const CACHE_TTL_MS = 15 * 60 * 1000;
const MIN_REQUEST_INTERVAL_MS = 1100;
const cache = new Map();
const inFlight = new Map();
let nextRequestAt = 0;

function waitForRequestSlot() {
  const delay = Math.max(0, nextRequestAt - Date.now());
  nextRequestAt = Date.now() + delay + MIN_REQUEST_INTERVAL_MS;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

async function searchPlaces(query) {
  const normalizedQuery = query.trim().replace(/\s+/g, ' ');
  const cacheKey = normalizedQuery.toLocaleLowerCase();
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.results;
  if (inFlight.has(cacheKey)) return inFlight.get(cacheKey);

  const search = fetchPlaces(normalizedQuery, cacheKey);
  inFlight.set(cacheKey, search);
  try {
    return await search;
  } finally {
    inFlight.delete(cacheKey);
  }
}

async function fetchPlaces(query, cacheKey) {
  await waitForRequestSlot();
  const endpoint = process.env.PLACE_SEARCH_URL || 'https://nominatim.openstreetmap.org/search';
  const url = new URL(endpoint);
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('limit', '8');

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': process.env.PLACE_SEARCH_USER_AGENT || 'SanskritiSetu/1.0 (travel discovery app)',
    },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    throw new Error(`Place search provider returned HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Place search provider returned an invalid response');
  }
  const results = data.map((item) => ({
    id: `${item.osm_type || 'place'}:${item.osm_id || item.place_id}`,
    name: item.name || item.display_name.split(',')[0],
    displayName: item.display_name,
    category: item.category || item.class || '',
    type: item.type || '',
    latitude: Number(item.lat),
    longitude: Number(item.lon),
    country: item.address?.country || '',
    address: item.address || {},
    mapUrl: `https://www.openstreetmap.org/${item.osm_type || 'node'}/${item.osm_id || item.place_id}`,
  })).filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude));

  cache.set(cacheKey, { results, expiresAt: Date.now() + CACHE_TTL_MS });
  if (cache.size > 500) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  return results;
}

module.exports = searchPlaces;
