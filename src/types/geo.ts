export type LanguageCode = 'ru' | 'en' | 'uz';

export type MapLayerMode = 'standard' | 'satellite';

export type SidebarTab = 'search' | 'popular' | 'saved' | 'measure';

export interface NominatimAddress {
  country?: string;
  country_code?: string;
  state?: string;
  region?: string;
  county?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  suburb?: string;
  city_district?: string;
  road?: string;
  house_number?: string;
  postcode?: string;
  tourism?: string;
  historic?: string;
  amenity?: string;
  natural?: string;
}

export interface NominatimResult {
  place_id: number;
  osm_type?: string;
  osm_id?: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  category?: string;
  type?: string;
  addresstype?: string;
  importance?: number;
  boundingbox?: [string, string, string, string];
  address?: NominatimAddress;
  extratags?: {
    population?: string;
    ele?: string;
    wikipedia?: string;
    website?: string;
    capital?: string;
    timezone?: string;
  };
  namedetails?: Record<string, string>;
}

export interface GeoPlace {
  id: string;
  name: string;
  displayName: string;
  lat: number;
  lon: number;
  category: string;
  type: string;
  country?: string;
  countryCode?: string;
  region?: string;
  city?: string;
  road?: string;
  postcode?: string;
  boundingBox?: [number, number, number, number]; // [south, north, west, east]
  population?: string;
  elevation?: string;
  wikipedia?: string;
  source: 'nominatim' | 'popular' | 'reverse' | 'saved';
  zoomHint?: number;
}

export interface PopularCity {
  id: string;
  lat: number;
  lon: number;
  zoom: number;
  countryCode: string;
  names: Record<LanguageCode, string>;
  countries: Record<LanguageCode, string>;
  descriptions: Record<LanguageCode, string>;
  population: string;
}

export interface MeasurePoint {
  id: string;
  lat: number;
  lon: number;
}
