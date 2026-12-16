import { GeoPlace, LanguageCode, MeasurePoint, NominatimResult, PopularCity } from '../types/geo';

export function formatCoord(value: number, axis: 'lat' | 'lon'): string {
  const dir = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${Math.abs(value).toFixed(4)}° ${dir}`;
}

export function formatSignedCoords(lat: number, lon: number): string {
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

export function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371.0088;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

export function totalRouteDistanceKm(points: MeasurePoint[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineKm(points[i - 1], points[i]);
  }
  return total;
}

export function popularCityToGeoPlace(city: PopularCity, lang: LanguageCode): GeoPlace {
  return {
    id: `popular-${city.id}`,
    name: city.names[lang],
    displayName: `${city.names[lang]}, ${city.countries[lang]}`,
    lat: city.lat,
    lon: city.lon,
    category: 'place',
    type: 'city',
    country: city.countries[lang],
    countryCode: city.countryCode,
    city: city.names[lang],
    population: city.population,
    source: 'popular',
    zoomHint: city.zoom,
  };
}

export function getZoomForPlace(place: GeoPlace): number {
  if (place.zoomHint) return place.zoomHint;
  if (place.type === 'country') return 5;
  if (place.type === 'state' || place.type === 'region') return 7;
  if (place.type === 'city' || place.type === 'administrative') return 11;
  if (place.type === 'town' || place.type === 'suburb') return 13;
  if (place.type === 'village') return 14;
  if (place.category === 'highway' || place.type === 'road' || place.type === 'residential') return 16;
  if (place.type === 'house' || place.type === 'building') return 17;
  if (place.category === 'tourism' || place.category === 'historic' || place.category === 'amenity') return 16;
  return 13;
}

export function formatCategoryLabel(category: string, type: string, lang: LanguageCode): string {
  const key = `${category}:${type}`.toLowerCase();
  const typeLower = type.toLowerCase();

  const dict: Record<string, Record<LanguageCode, string>> = {
    country: { ru: 'Страна', en: 'Country', uz: 'Davlat' },
    state: { ru: 'Регион / Область', en: 'State / Region', uz: 'Viloyat / Hudud' },
    region: { ru: 'Регион', en: 'Region', uz: 'Hudud' },
    city: { ru: 'Город', en: 'City', uz: 'Shahar' },
    town: { ru: 'Город', en: 'Town', uz: 'Shaharcha' },
    village: { ru: 'Посёлок / Село', en: 'Village', uz: 'Qishloq' },
    administrative: { ru: 'Адм. единица', en: 'Administrative area', uz: 'Ma’muriy hudud' },
    suburb: { ru: 'Район', en: 'District / Suburb', uz: 'Tuman / Dahasi' },
    road: { ru: 'Улица', en: 'Street', uz: 'Ko‘cha' },
    residential: { ru: 'Улица', en: 'Street', uz: 'Ko‘cha' },
    house: { ru: 'Здание / Адрес', en: 'Address', uz: 'Manzil' },
    building: { ru: 'Здание', en: 'Building', uz: 'Bino' },
    attraction: { ru: 'Достопримечательность', en: 'Landmark', uz: 'Diqqatga sazovor joy' },
    monument: { ru: 'Монумент', en: 'Monument', uz: 'Yodgorlik' },
    museum: { ru: 'Музей', en: 'Museum', uz: 'Muzey' },
    airport: { ru: 'Аэропорт', en: 'Airport', uz: 'Aeroport' },
    aerodrome: { ru: 'Аэропорт', en: 'Airport', uz: 'Aeroport' },
    station: { ru: 'Станция', en: 'Station', uz: 'Bekat' },
    park: { ru: 'Парк', en: 'Park', uz: 'Bog‘' },
    peak: { ru: 'Горная вершина', en: 'Mountain peak', uz: 'Tog‘ cho‘qqisi' },
    water: { ru: 'Водоём', en: 'Water body', uz: 'Suv havzasi' },
    river: { ru: 'Река', en: 'River', uz: 'Daryo' },
    point: { ru: 'Точка на карте', en: 'Map point', uz: 'Xarita nuqtasi' },
  };

  if (dict[typeLower]) return dict[typeLower][lang];
  if (key.startsWith('highway:')) return dict.road[lang];
  if (key.startsWith('tourism:') || key.startsWith('historic:')) return dict.attraction[lang];

  const clean = (type || category || 'place').replace(/_/g, ' ');
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function normalizeNominatimResult(
  item: NominatimResult,
  lang: LanguageCode,
  source: 'nominatim' | 'reverse' = 'nominatim'
): GeoPlace {
  const lat = parseFloat(item.lat);
  const lon = parseFloat(item.lon);
  const addr = item.address || {};

  const localizedName =
    item.namedetails?.[`name:${lang}`] ||
    item.name ||
    item.namedetails?.name ||
    item.display_name.split(',')[0]?.trim() ||
    'Location';

  const city = addr.city || addr.town || addr.village || addr.municipality;
  const region = addr.state || addr.region || addr.county;
  const street = addr.road
    ? addr.house_number
      ? `${addr.road}, ${addr.house_number}`
      : addr.road
    : undefined;

  let boundingBox: [number, number, number, number] | undefined;
  if (item.boundingbox && item.boundingbox.length === 4) {
    const parsed = item.boundingbox.map(Number);
    if (parsed.every((n) => Number.isFinite(n))) {
      boundingBox = [parsed[0], parsed[1], parsed[2], parsed[3]];
    }
  }

  return {
    id: `${source}-${item.place_id}`,
    name: localizedName,
    displayName: item.display_name,
    lat,
    lon,
    category: item.category || 'place',
    type: item.type || item.addresstype || 'point',
    country: addr.country,
    countryCode: addr.country_code?.toUpperCase(),
    region,
    city,
    road: street,
    postcode: addr.postcode,
    boundingBox,
    population: item.extratags?.population,
    elevation: item.extratags?.ele,
    wikipedia: item.extratags?.wikipedia,
    source,
  };
}
