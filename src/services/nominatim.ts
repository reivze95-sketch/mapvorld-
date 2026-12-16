import { GeoPlace, LanguageCode, NominatimResult } from '../types/geo';
import { normalizeNominatimResult } from '../utils/geo';

export class NominatimError extends Error {
  code: 'EMPTY_QUERY' | 'RATE_LIMITED' | 'NETWORK_ERROR' | 'ABORTED';

  constructor(code: 'EMPTY_QUERY' | 'RATE_LIMITED' | 'NETWORK_ERROR' | 'ABORTED', message: string) {
    super(message);
    this.code = code;
  }
}

const searchCache = new Map<string, GeoPlace[]>();
const reverseCache = new Map<string, GeoPlace>();
let lastNetworkCallAt = 0;
const MIN_REQUEST_INTERVAL_MS = 650;

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new NominatimError('ABORTED', 'Request aborted'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new NominatimError('ABORTED', 'Request aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function throttleRequest(signal?: AbortSignal): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastNetworkCallAt;
  if (elapsed < MIN_REQUEST_INTERVAL_MS) {
    await sleep(MIN_REQUEST_INTERVAL_MS - elapsed, signal);
  }
  lastNetworkCallAt = Date.now();
}

function getAcceptLanguage(lang: LanguageCode): string {
  if (lang === 'uz') return 'uz,ru,en';
  if (lang === 'ru') return 'ru,en';
  return 'en,ru';
}

export async function searchLocations(
  rawQuery: string,
  lang: LanguageCode,
  signal?: AbortSignal
): Promise<GeoPlace[]> {
  const query = rawQuery.trim();
  if (!query) {
    throw new NominatimError('EMPTY_QUERY', 'Search query is empty');
  }

  const cacheKey = `${lang}:${query.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  await throttleRequest(signal);

  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    addressdetails: '1',
    extratags: '1',
    namedetails: '1',
    limit: '10',
    'accept-language': getAcceptLanguage(lang),
  });

  let response: Response;
  try {
    response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new NominatimError('ABORTED', 'Search aborted');
    }
    throw new NominatimError('NETWORK_ERROR', 'Failed to connect to Nominatim');
  }

  if (response.status === 429) {
    throw new NominatimError('RATE_LIMITED', 'Too many requests');
  }
  if (!response.ok) {
    throw new NominatimError('NETWORK_ERROR', `HTTP ${response.status}`);
  }

  const rawData = (await response.json()) as NominatimResult[];
  if (!Array.isArray(rawData)) {
    throw new NominatimError('NETWORK_ERROR', 'Unexpected response format');
  }

  const normalized = rawData
    .filter((item) => {
      const lat = parseFloat(item.lat);
      const lon = parseFloat(item.lon);
      return Number.isFinite(lat) && Number.isFinite(lon);
    })
    .map((item) => normalizeNominatimResult(item, lang, 'nominatim'));

  const seen = new Set<string>();
  const deduplicated: GeoPlace[] = [];
  for (const place of normalized) {
    const key = `${place.displayName.toLowerCase()}|${place.lat.toFixed(2)}|${place.lon.toFixed(2)}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduplicated.push(place);
    }
  }

  searchCache.set(cacheKey, deduplicated);
  return deduplicated;
}

export async function reverseGeocode(
  lat: number,
  lon: number,
  lang: LanguageCode,
  signal?: AbortSignal
): Promise<GeoPlace> {
  const roundedLat = lat.toFixed(5);
  const roundedLon = lon.toFixed(5);
  const cacheKey = `${lang}:${roundedLat},${roundedLon}`;
  const cached = reverseCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  await throttleRequest(signal);

  const params = new URLSearchParams({
    lat: roundedLat,
    lon: roundedLon,
    format: 'jsonv2',
    addressdetails: '1',
    extratags: '1',
    namedetails: '1',
    zoom: '14',
    'accept-language': getAcceptLanguage(lang),
  });

  let response: Response;
  try {
    response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new NominatimError('ABORTED', 'Reverse geocode aborted');
    }
    throw new NominatimError('NETWORK_ERROR', 'Failed to reverse geocode');
  }

  if (response.status === 429) {
    throw new NominatimError('RATE_LIMITED', 'Too many requests');
  }
  if (!response.ok) {
    throw new NominatimError('NETWORK_ERROR', `HTTP ${response.status}`);
  }

  const data = (await response.json()) as NominatimResult & { error?: string };
  if (data.error || !data.lat || !data.lon) {
    // Ocean or remote unmapped coordinates — return a valid coordinate-based GeoPlace
    return {
      id: `reverse-${roundedLat}-${roundedLon}`,
      name: `${roundedLat}, ${roundedLon}`,
      displayName: `${roundedLat}, ${roundedLon}`,
      lat,
      lon,
      category: 'coordinates',
      type: 'point',
      source: 'reverse',
      zoomHint: 6,
    };
  }

  const place = normalizeNominatimResult(data, lang, 'reverse');
  reverseCache.set(cacheKey, place);
  return place;
}
