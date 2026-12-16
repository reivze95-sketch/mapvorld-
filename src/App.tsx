import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { MapView } from './components/MapView';
import { SearchPanel } from './components/SearchPanel';
import { translations } from './i18n/translations';
import { NominatimError, reverseGeocode, searchLocations } from './services/nominatim';
import {
  GeoPlace,
  LanguageCode,
  MapLayerMode,
  MeasurePoint,
  PopularCity,
  SidebarTab,
} from './types/geo';
import { popularCityToGeoPlace } from './utils/geo';

const STORAGE_LANG_KEY = 'mapworld_lang';
const STORAGE_SAVED_KEY = 'mapworld_saved_places';

function loadInitialLang(): LanguageCode {
  try {
    const stored = localStorage.getItem(STORAGE_LANG_KEY);
    if (stored === 'ru' || stored === 'en' || stored === 'uz') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'ru';
}

function loadSavedPlaces(): GeoPlace[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is GeoPlace =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.lat === 'number' &&
          typeof item.lon === 'number'
      );
    }
  } catch {
    // Ignore parse errors
  }
  return [];
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(loadInitialLang);
  const [activeTab, setActiveTab] = useState<SidebarTab>('search');
  const [layerMode, setLayerMode] = useState<MapLayerMode>('standard');
  const [showSatelliteLabels, setShowSatelliteLabels] = useState<boolean>(true);

  const [query, setQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [emptyValidationError, setEmptyValidationError] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<GeoPlace | null>(null);

  const [savedPlaces, setSavedPlaces] = useState<GeoPlace[]>(loadSavedPlaces);
  const [isMeasuring, setIsMeasuring] = useState<boolean>(false);
  const [measurePoints, setMeasurePoints] = useState<MeasurePoint[]>([]);

  const [focusTrigger, setFocusTrigger] = useState<number>(0);
  const [worldViewTrigger, setWorldViewTrigger] = useState<number>(0);
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState<boolean>(false);

  const searchAbortRef = useRef<AbortController | null>(null);
  const reverseAbortRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const t = translations[lang];

  // Persist language choice
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  // Persist saved places
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedPlaces));
    } catch {
      // Ignore storage errors
    }
  }, [savedPlaces]);

  const executeSearch = useCallback(
    async (rawQuery: string, autoSelectTop = false) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) {
        setEmptyValidationError(true);
        return;
      }

      setEmptyValidationError(false);
      setSearchError(null);
      setIsSearching(true);
      setHasSearched(true);

      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
      const controller = new AbortController();
      searchAbortRef.current = controller;

      try {
        const found = await searchLocations(trimmed, lang, controller.signal);
        setResults(found);
        setSelectedPlace(null);
        setActiveTab('search');

        if (autoSelectTop && found.length > 0) {
          setSelectedPlace(found[0]);
          setFocusTrigger((c) => c + 1);
        }
      } catch (err) {
        if (err instanceof NominatimError) {
          if (err.code === 'ABORTED') return;
          if (err.code === 'RATE_LIMITED') {
            setSearchError(translations[lang].search.rateLimitError);
          } else if (err.code === 'EMPTY_QUERY') {
            setEmptyValidationError(true);
          } else {
            setSearchError(translations[lang].search.networkErrorHint);
          }
        } else {
          setSearchError(translations[lang].search.networkErrorHint);
        }
      } finally {
        if (searchAbortRef.current === controller) {
          setIsSearching(false);
        }
      }
    },
    [lang]
  );

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (emptyValidationError && value.trim().length > 0) {
      setEmptyValidationError(false);
    }

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
      setIsSearching(false);
      setSearchError(null);
      setHasSearched(false);
      setResults([]);
      return;
    }

    if (trimmed.length >= 2) {
      debounceTimerRef.current = window.setTimeout(() => {
        executeSearch(trimmed, false);
      }, 500);
    }
  };

  const handleSearchSubmit = (value: string) => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    executeSearch(value, true);
  };

  const handleClearSearch = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    setQuery('');
    setEmptyValidationError(false);
    setSearchError(null);
    setIsSearching(false);
    setHasSearched(false);
    setResults([]);
    setSelectedPlace(null);
  };

  const handleSelectPlace = (place: GeoPlace) => {
    setSelectedPlace(place);
    setFocusTrigger((c) => c + 1);
    setIsMobilePanelOpen(false);
  };

  const handleSelectPopularCity = (city: PopularCity) => {
    const place = popularCityToGeoPlace(city, lang);
    setSelectedPlace(place);
    setFocusTrigger((c) => c + 1);
    setIsMobilePanelOpen(false);
  };

  const handleMapClick = useCallback(
    async (lat: number, lon: number) => {
      if (reverseAbortRef.current) {
        reverseAbortRef.current.abort();
      }
      const controller = new AbortController();
      reverseAbortRef.current = controller;

      // Show immediate coordinate place while reverse-geocoding resolves
      const provisional: GeoPlace = {
        id: `reverse-${lat.toFixed(5)}-${lon.toFixed(5)}`,
        name: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
        displayName: `${lat.toFixed(5)}, ${lon.toFixed(5)}`,
        lat,
        lon,
        category: 'coordinates',
        type: 'point',
        source: 'reverse',
        zoomHint: 12,
      };
      setSelectedPlace(provisional);

      try {
        const resolved = await reverseGeocode(lat, lon, lang, controller.signal);
        setSelectedPlace(resolved);
      } catch (err) {
        if (err instanceof NominatimError && err.code === 'ABORTED') return;
        // Keep provisional coordinate readout if reverse geocoding is temporarily unavailable
      }
    },
    [lang]
  );

  const handleToggleSavePlace = (place: GeoPlace) => {
    setSavedPlaces((prev) => {
      const exists = prev.some(
        (p) =>
          p.id === place.id ||
          (Math.abs(p.lat - place.lat) < 0.0005 && Math.abs(p.lon - place.lon) < 0.0005)
      );
      if (exists) {
        return prev.filter(
          (p) =>
            p.id !== place.id &&
            !(Math.abs(p.lat - place.lat) < 0.0005 && Math.abs(p.lon - place.lon) < 0.0005)
        );
      }
      return [{ ...place, source: 'saved' }, ...prev];
    });
  };

  const handleRemoveSavedPlace = (id: string) => {
    setSavedPlaces((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearAllSaved = () => {
    setSavedPlaces([]);
  };

  const handleResetWorldView = () => {
    setWorldViewTrigger((c) => c + 1);
  };

  const handleSelectTab = (tab: SidebarTab) => {
    setActiveTab(tab);
    setSelectedPlace(null);
    if (tab === 'measure') {
      setIsMeasuring(true);
    }
    setIsMobilePanelOpen(true);
  };

  const handleToggleMeasure = () => {
    setIsMeasuring((prev) => {
      const next = !prev;
      if (next) {
        setActiveTab('measure');
      }
      return next;
    });
  };

  const handleAddMeasurePoint = (lat: number, lon: number) => {
    setMeasurePoints((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, lat, lon },
    ]);
  };

  const handleUndoMeasurePoint = () => {
    setMeasurePoints((prev) => prev.slice(0, -1));
  };

  const handleClearMeasurePoints = () => {
    setMeasurePoints([]);
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-white text-slate-900">
      <Header
        lang={lang}
        onChangeLang={setLang}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        savedCount={savedPlaces.length}
        t={t}
      />

      <main className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Desktop Persistent Left Explorer + Mobile Slide-Over Drawer */}
        <div
          className={`fixed md:static inset-y-0 left-0 top-14 md:top-0 z-[500] md:z-10 w-full max-w-[390px] md:w-[370px] lg:w-[400px] shrink-0 h-[calc(100vh-3.5rem)] md:h-full transition-transform duration-200 ease-out md:translate-x-0 ${
            isMobilePanelOpen ? 'translate-x-0 shadow-2xl md:shadow-none' : '-translate-x-full'
          }`}
        >
          <SearchPanel
            lang={lang}
            t={t}
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            query={query}
            onQueryChange={handleQueryChange}
            onSearchSubmit={handleSearchSubmit}
            onClearSearch={handleClearSearch}
            isSearching={isSearching}
            searchError={searchError}
            emptyValidationError={emptyValidationError}
            hasSearched={hasSearched}
            results={results}
            selectedPlace={selectedPlace}
            onSelectPlace={handleSelectPlace}
            onClearSelectedPlace={() => setSelectedPlace(null)}
            onSelectPopularCity={handleSelectPopularCity}
            savedPlaces={savedPlaces}
            onToggleSavePlace={handleToggleSavePlace}
            onRemoveSavedPlace={handleRemoveSavedPlace}
            onClearAllSaved={handleClearAllSaved}
            onFocusPlace={(place) => {
              setFocusTrigger((c) => c + 1);
              setSelectedPlace(place);
              setIsMobilePanelOpen(false);
            }}
            onResetWorldView={handleResetWorldView}
            isMeasuring={isMeasuring}
            onToggleMeasure={handleToggleMeasure}
            measurePoints={measurePoints}
            onUndoMeasurePoint={handleUndoMeasurePoint}
            onClearMeasurePoints={handleClearMeasurePoints}
            onCloseMobilePanel={() => setIsMobilePanelOpen(false)}
          />
        </div>

        {/* Mobile Backdrop when panel is open */}
        {isMobilePanelOpen && (
          <div
            className="fixed inset-0 top-14 bg-slate-900/30 z-[480] md:hidden"
            onClick={() => setIsMobilePanelOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Interactive Leaflet Map Stage */}
        <MapView
          t={t}
          layerMode={layerMode}
          onChangeLayerMode={setLayerMode}
          showSatelliteLabels={showSatelliteLabels}
          onToggleSatelliteLabels={() => setShowSatelliteLabels((v) => !v)}
          results={results}
          selectedPlace={selectedPlace}
          focusTrigger={focusTrigger}
          worldViewTrigger={worldViewTrigger}
          onSelectPlace={handleSelectPlace}
          onMapClick={handleMapClick}
          isMeasuring={isMeasuring}
          onToggleMeasure={handleToggleMeasure}
          measurePoints={measurePoints}
          onAddMeasurePoint={handleAddMeasurePoint}
          onUndoMeasurePoint={handleUndoMeasurePoint}
          onClearMeasurePoints={handleClearMeasurePoints}
          onOpenMobilePanel={() => setIsMobilePanelOpen(true)}
          isMobilePanelOpen={isMobilePanelOpen}
        />
      </main>
    </div>
  );
}
