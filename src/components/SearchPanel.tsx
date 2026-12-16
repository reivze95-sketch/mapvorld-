import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  Compass,
  Copy,
  Globe,
  Loader2,
  MapPin,
  Navigation,
  Ruler,
  Search,
  Trash2,
  Undo2,
  X,
  AlertCircle,
} from 'lucide-react';
import { POPULAR_CITIES } from '../data/popularCities';
import { TranslationStrings } from '../i18n/translations';
import { GeoPlace, LanguageCode, MeasurePoint, PopularCity, SidebarTab } from '../types/geo';
import {
  formatCategoryLabel,
  formatCoord,
  formatSignedCoords,
  totalRouteDistanceKm,
} from '../utils/geo';

interface SearchPanelProps {
  lang: LanguageCode;
  t: TranslationStrings;
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  onClearSearch: () => void;
  isSearching: boolean;
  searchError: string | null;
  emptyValidationError: boolean;
  hasSearched: boolean;
  results: GeoPlace[];
  selectedPlace: GeoPlace | null;
  onSelectPlace: (place: GeoPlace) => void;
  onClearSelectedPlace: () => void;
  onSelectPopularCity: (city: PopularCity) => void;
  savedPlaces: GeoPlace[];
  onToggleSavePlace: (place: GeoPlace) => void;
  onRemoveSavedPlace: (id: string) => void;
  onClearAllSaved: () => void;
  onFocusPlace: (place: GeoPlace) => void;
  onResetWorldView: () => void;
  isMeasuring: boolean;
  onToggleMeasure: () => void;
  measurePoints: MeasurePoint[];
  onUndoMeasurePoint: () => void;
  onClearMeasurePoints: () => void;
  onCloseMobilePanel?: () => void;
}

export function SearchPanel({
  lang,
  t,
  activeTab,
  onSelectTab,
  query,
  onQueryChange,
  onSearchSubmit,
  onClearSearch,
  isSearching,
  searchError,
  emptyValidationError,
  hasSearched,
  results,
  selectedPlace,
  onSelectPlace,
  onClearSelectedPlace,
  onSelectPopularCity,
  savedPlaces,
  onToggleSavePlace,
  onRemoveSavedPlace,
  onClearAllSaved,
  onFocusPlace,
  onResetWorldView,
  isMeasuring,
  onToggleMeasure,
  measurePoints,
  onUndoMeasurePoint,
  onClearMeasurePoints,
  onCloseMobilePanel,
}: SearchPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(query);
  };

  const handleCopyCoords = async (place: GeoPlace) => {
    const text = formatSignedCoords(place.lat, place.lon);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(place.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback
      const input = document.createElement('input');
      input.value = text;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedId(place.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const isSaved = (place: GeoPlace) =>
    savedPlaces.some(
      (p) =>
        p.id === place.id ||
        (Math.abs(p.lat - place.lat) < 0.0005 && Math.abs(p.lon - place.lon) < 0.0005)
    );

  const totalKm = totalRouteDistanceKm(measurePoints);
  const totalMi = totalKm * 0.621371;

  const mobileTabs: { id: SidebarTab; label: string }[] = [
    { id: 'search', label: t.nav.search },
    { id: 'popular', label: t.nav.popular },
    { id: 'saved', label: savedPlaces.length > 0 ? `${t.nav.saved} (${savedPlaces.length})` : t.nav.saved },
    { id: 'measure', label: t.nav.measure },
  ];

  return (
    <aside className="flex flex-col h-full bg-white border-r border-slate-200 w-full">
      {/* Top Search Bar */}
      <div className="p-4 border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center justify-between gap-2 md:hidden mb-3">
          <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {t.brand}
          </span>
          {onCloseMobilePanel && (
            <button
              type="button"
              onClick={onCloseMobilePanel}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 rounded-lg"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.map.closePanel}</span>
            </button>
          )}
        </div>

        <form onSubmit={handleFormSubmit} className="flex items-center gap-2" noValidate>
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t.search.placeholder}
              aria-label={t.search.placeholder}
              className={`w-full pl-9 pr-8 py-2.5 text-sm bg-slate-50 border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                emptyValidationError
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-sky-500 focus:ring-sky-100'
              }`}
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label={t.search.clear}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 active:bg-sky-800 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1"
          >
            {isSearching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              t.search.button
            )}
          </button>
        </form>

        {emptyValidationError && (
          <p className="mt-2 text-xs text-rose-600 flex items-center gap-1.5" role="alert">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{t.search.emptyInputError}</span>
          </p>
        )}

        {/* Mobile Tab Navigation */}
        <div className="grid grid-cols-4 gap-1 p-1 mt-3 bg-slate-100 rounded-xl md:hidden">
          {mobileTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-2 py-1.5 text-xs font-medium rounded-lg transition-colors truncate ${
                  active ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto mapworld-scroll p-4">
        {/* Selected Place Details Inspector */}
        {selectedPlace ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClearSelectedPlace}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 py-1 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.place.backToResults}</span>
              </button>

              <button
                type="button"
                onClick={onResetWorldView}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-sky-700 py-1 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{t.place.returnToWorld}</span>
              </button>
            </div>

            {/* Place Title & Metadata */}
            <div>
              <p className="text-xs font-medium text-sky-700 mb-1">
                {selectedPlace.source === 'reverse'
                  ? t.place.inspectingPoint
                  : formatCategoryLabel(selectedPlace.category, selectedPlace.type, lang)}
                {selectedPlace.country ? ` · ${selectedPlace.country}` : ''}
              </p>
              <h2 className="text-xl font-bold text-slate-900 leading-snug text-balance">
                {selectedPlace.name}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {selectedPlace.displayName}
              </p>
            </div>

            {/* Coordinates Block */}
            <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-sky-900">
                  {t.place.coordinates}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCoords(selectedPlace)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white hover:bg-sky-100/70 text-sky-700 border border-sky-200 rounded-lg transition-colors"
                >
                  {copiedId === selectedPlace.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">{t.place.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.place.copyCoords}</span>
                    </>
                  )}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="block text-[11px] text-slate-500">{t.place.latitude}</span>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatCoord(selectedPlace.lat, 'lat')}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-500">{t.place.longitude}</span>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatCoord(selectedPlace.lon, 'lon')}
                  </span>
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-sky-200/60 font-mono text-xs text-slate-600 tabular-nums">
                {formatSignedCoords(selectedPlace.lat, selectedPlace.lon)}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onFocusPlace(selectedPlace)}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors"
              >
                <Navigation className="w-4 h-4" />
                <span>{t.place.focusOnMap}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSavePlace(selectedPlace)}
                className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-semibold rounded-xl border transition-colors ${
                  isSaved(selectedPlace)
                    ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {isSaved(selectedPlace) ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-blue-600" />
                    <span>{t.place.savedPlace}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>{t.place.savePlace}</span>
                  </>
                )}
              </button>
            </div>

            {/* Structured Geographic Metadata */}
            <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
              {selectedPlace.country && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">{t.place.country}</span>
                  <span className="font-medium text-slate-900 text-right">
                    {selectedPlace.country}
                  </span>
                </div>
              )}
              {selectedPlace.region && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">{t.place.region}</span>
                  <span className="font-medium text-slate-900 text-right">
                    {selectedPlace.region}
                  </span>
                </div>
              )}
              {selectedPlace.city && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">{t.place.city}</span>
                  <span className="font-medium text-slate-900 text-right">
                    {selectedPlace.city}
                  </span>
                </div>
              )}
              {selectedPlace.road && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">{t.place.street}</span>
                  <span className="font-medium text-slate-900 text-right">
                    {selectedPlace.road}
                  </span>
                </div>
              )}
              {selectedPlace.postcode && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">{t.place.postcode}</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    {selectedPlace.postcode}
                  </span>
                </div>
              )}
              {selectedPlace.population && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">{t.place.population}</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    {Number(selectedPlace.population).toLocaleString()}
                  </span>
                </div>
              )}
              {selectedPlace.elevation && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">{t.place.elevation}</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    {selectedPlace.elevation} m
                  </span>
                </div>
              )}
              <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="text-slate-500">{t.place.category}</span>
                <span className="font-medium text-slate-900 text-right">
                  {formatCategoryLabel(selectedPlace.category, selectedPlace.type, lang)}
                </span>
              </div>
            </div>
          </div>
        ) : activeTab === 'search' ? (
          <div className="space-y-4">
            {/* Searching Skeleton */}
            {isSearching && (
              <div className="space-y-3" aria-busy="true">
                <p className="text-xs font-medium text-sky-700 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{t.search.searching}</span>
                </p>
                {[1, 2, 3, 4].map((idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 animate-pulse space-y-2"
                  >
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                    <div className="h-3 bg-slate-200/80 rounded w-full" />
                    <div className="h-3 bg-slate-200/60 rounded w-1/3" />
                  </div>
                ))}
              </div>
            )}

            {/* Network / Rate Limit Error */}
            {!isSearching && searchError && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                <div className="flex items-start gap-2.5 text-rose-800">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold">{t.search.networkErrorTitle}</h3>
                    <p className="text-xs text-rose-700 mt-1 leading-relaxed">{searchError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSearchSubmit(query)}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
                >
                  {t.search.retry}
                </button>
              </div>
            )}

            {/* Empty Results State */}
            {!isSearching && !searchError && hasSearched && results.length === 0 && (
              <div className="py-10 px-4 text-center border border-slate-200 rounded-2xl bg-slate-50/60">
                <Compass className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.search.noResultsTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-[260px] mx-auto">
                  {t.search.noResultsHint}
                </p>
              </div>
            )}

            {/* Search Results List */}
            {!isSearching && !searchError && results.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                  <span className="font-semibold text-slate-700">{t.search.resultsCount}</span>
                  <span className="font-mono tabular-nums">{results.length}</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {results.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => onSelectPlace(place)}
                      className="w-full text-left py-3 px-2.5 hover:bg-sky-50/70 rounded-xl transition-colors group flex items-start gap-3"
                    >
                      <span className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {place.name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                          {place.displayName}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                          <span className="text-sky-700 font-medium">
                            {formatCategoryLabel(place.category, place.type, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {place.lat.toFixed(3)}, {place.lon.toFixed(3)}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Initial Idle Search State + Quick Popular Preview */}
            {!isSearching && !searchError && !hasSearched && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50/60 border border-sky-100">
                  <h2 className="text-base font-bold text-slate-900">
                    {t.search.initialPromptTitle}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {t.search.initialPromptBody}
                  </p>
                  <div className="mt-3.5">
                    <p className="text-[11px] font-medium text-slate-500 mb-2">
                      {t.search.quickExamplesLabel}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {t.search.examples.map((example) => (
                        <button
                          key={example}
                          type="button"
                          onClick={() => {
                            onQueryChange(example);
                            onSearchSubmit(example);
                          }}
                          className="px-2.5 py-1 text-xs font-medium text-sky-700 bg-white hover:bg-sky-600 hover:text-white border border-sky-200 rounded-lg transition-colors"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Popular Cities Quick Jump */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-bold text-slate-900">{t.popular.title}</h3>
                    <button
                      type="button"
                      onClick={() => onSelectTab('popular')}
                      className="text-xs font-semibold text-sky-700 hover:underline"
                    >
                      {POPULAR_CITIES.length}
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {POPULAR_CITIES.slice(0, 5).map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => onSelectPopularCity(city)}
                        className="w-full text-left py-2.5 px-2 hover:bg-slate-50 rounded-xl transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {city.names[lang]}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {city.countries[lang]}
                          </div>
                        </div>
                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                          {city.lat.toFixed(2)}°, {city.lon.toFixed(2)}°
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : activeTab === 'popular' ? (
          /* Popular Cities Tab */
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.popular.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.popular.subtitle}</p>
            </div>
            <div className="divide-y divide-slate-100">
              {POPULAR_CITIES.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectPopularCity(city)}
                  className="w-full text-left py-3 px-2.5 hover:bg-sky-50/70 rounded-xl transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 transition-colors">
                      {city.names[lang]}
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {city.lat.toFixed(2)}, {city.lon.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-sky-700 font-medium mt-0.5">
                    {city.countries[lang]} · {t.popular.populationShort} {city.population}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {city.descriptions[lang]}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : activeTab === 'saved' ? (
          /* Saved Places Tab */
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">{t.saved.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{t.saved.subtitle}</p>
              </div>
              {savedPlaces.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAllSaved}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700 shrink-0 py-1"
                >
                  {t.saved.clearAll}
                </button>
              )}
            </div>

            {savedPlaces.length === 0 ? (
              <div className="py-10 px-4 text-center border border-slate-200 rounded-2xl bg-slate-50/60">
                <Bookmark className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
                <h3 className="text-sm font-semibold text-slate-900">{t.saved.emptyTitle}</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-[260px] mx-auto">
                  {t.saved.emptyBody}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {savedPlaces.map((place) => (
                  <div
                    key={place.id}
                    className="py-3 px-2 flex items-start justify-between gap-2 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPlace(place)}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-sm font-semibold text-slate-900 truncate hover:text-sky-700">
                        {place.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {place.displayName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-1">
                        {formatSignedCoords(place.lat, place.lon)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSavedPlace(place.id)}
                      aria-label={t.saved.remove}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Measure Distance Tab */
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.measure.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {t.measure.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleMeasure}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors ${
                isMeasuring
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-sky-600 text-white hover:bg-sky-700'
              }`}
            >
              <Ruler className="w-4 h-4" />
              <span>{isMeasuring ? t.measure.stopMeasuring : t.measure.startMeasuring}</span>
            </button>

            <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-slate-600">
                  {t.measure.totalDistance}
                </span>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {t.measure.pointsCount}: {measurePoints.length}
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                  {totalKm >= 100
                    ? totalKm.toFixed(1)
                    : totalKm >= 1
                      ? totalKm.toFixed(2)
                      : (totalKm * 1000).toFixed(0)}
                </span>
                <span className="text-sm font-semibold text-sky-700">
                  {totalKm >= 1 || totalKm === 0 ? t.measure.km : 'm'}
                </span>
                {totalKm > 0 && (
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    ({totalMi.toFixed(2)} {t.measure.mi})
                  </span>
                )}
              </div>

              {measurePoints.length > 0 && (
                <div className="flex items-center gap-2 pt-2 border-t border-sky-200/60">
                  <button
                    type="button"
                    onClick={onUndoMeasurePoint}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg transition-colors"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>{t.measure.undo}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearMeasurePoints}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.measure.clear}</span>
                  </button>
                </div>
              )}
            </div>

            {measurePoints.length < 2 ? (
              <p className="text-xs text-slate-500 leading-relaxed">{t.measure.hint}</p>
            ) : (
              <div className="divide-y divide-slate-100 border-t border-slate-100">
                {measurePoints.map((pt, idx) => (
                  <div
                    key={pt.id}
                    className="py-2 flex items-center justify-between text-xs font-mono tabular-nums"
                  >
                    <span className="font-semibold text-sky-700">#{idx + 1}</span>
                    <span className="text-slate-600">{formatSignedCoords(pt.lat, pt.lon)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
