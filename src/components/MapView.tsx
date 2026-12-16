import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Globe,
  Layers,
  LocateFixed,
  Minus,
  Plus,
  Ruler,
  Satellite,
  Search,
  Tag,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { GeoPlace, MapLayerMode, MeasurePoint } from '../types/geo';
import { formatCoord, getZoomForPlace, totalRouteDistanceKm } from '../utils/geo';

interface MapViewProps {
  t: TranslationStrings;
  layerMode: MapLayerMode;
  onChangeLayerMode: (mode: MapLayerMode) => void;
  showSatelliteLabels: boolean;
  onToggleSatelliteLabels: () => void;
  results: GeoPlace[];
  selectedPlace: GeoPlace | null;
  focusTrigger: number;
  worldViewTrigger: number;
  onSelectPlace: (place: GeoPlace) => void;
  onMapClick: (lat: number, lon: number) => void;
  isMeasuring: boolean;
  onToggleMeasure: () => void;
  measurePoints: MeasurePoint[];
  onAddMeasurePoint: (lat: number, lon: number) => void;
  onUndoMeasurePoint: () => void;
  onClearMeasurePoints: () => void;
  onOpenMobilePanel: () => void;
  isMobilePanelOpen: boolean;
}

const WORLD_CENTER: [number, number] = [24, 15];
const WORLD_ZOOM = 2.5;

function createPrimaryMarkerIcon(): L.DivIcon {
  return L.divIcon({
    className: 'mapworld-primary-pin',
    html: `
      <div class="mapworld-pin-animate" style="width:34px;height:42px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 4px 8px rgba(15,23,42,0.28));">
        <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 0C7.611 0 0 7.611 0 17C0 28.5 17 42 17 42C17 42 34 28.5 34 17C34 7.611 26.389 0 17 0Z" fill="#0284C7"/>
          <path d="M17 1.5C8.44 1.5 1.5 8.44 1.5 17C1.5 27.1 15.2 38.7 17 40.2C18.8 38.7 32.5 27.1 32.5 17C32.5 8.44 25.56 1.5 17 1.5Z" stroke="#FFFFFF" stroke-width="2"/>
          <circle cx="17" cy="17" r="6" fill="#FFFFFF"/>
        </svg>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
  });
}

function createSecondaryMarkerIcon(): L.DivIcon {
  return L.divIcon({
    className: 'mapworld-secondary-pin',
    html: `
      <div style="width:16px;height:16px;border-radius:9999px;background:#0EA5E9;border:2.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(15,23,42,0.3);"></div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
  });
}

function createMeasureMarkerIcon(index: number): L.DivIcon {
  return L.divIcon({
    className: 'mapworld-measure-pin',
    html: `
      <div style="width:24px;height:24px;border-radius:9999px;background:#2563EB;color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(15,23,42,0.3);display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;">
        ${index + 1}
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: 'mapworld-user-pin',
    html: `
      <div style="width:20px;height:20px;border-radius:9999px;background:rgba(37,99,235,0.2);display:flex;align-items:center;justify-content:center;">
        <div style="width:11px;height:11px;border-radius:9999px;background:#2563EB;border:2.5px solid #FFFFFF;box-shadow:0 1px 4px rgba(15,23,42,0.35);"></div>
      </div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function MapView({
  t,
  layerMode,
  onChangeLayerMode,
  showSatelliteLabels,
  onToggleSatelliteLabels,
  results,
  selectedPlace,
  focusTrigger,
  worldViewTrigger,
  onSelectPlace,
  onMapClick,
  isMeasuring,
  onToggleMeasure,
  measurePoints,
  onAddMeasurePoint,
  onUndoMeasurePoint,
  onClearMeasurePoints,
  onOpenMobilePanel,
  isMobilePanelOpen,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const standardLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);
  const labelsLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const measureLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);

  const isMeasuringRef = useRef(isMeasuring);
  const onMapClickRef = useRef(onMapClick);
  const onAddMeasurePointRef = useRef(onAddMeasurePoint);
  const onSelectPlaceRef = useRef(onSelectPlace);

  isMeasuringRef.current = isMeasuring;
  onMapClickRef.current = onMapClick;
  onAddMeasurePointRef.current = onAddMeasurePoint;
  onSelectPlaceRef.current = onSelectPlace;

  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(WORLD_ZOOM);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Initialize Leaflet Map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: WORLD_CENTER,
      zoom: WORLD_ZOOM,
      minZoom: 2,
      maxZoom: 19,
      zoomControl: false,
      worldCopyJump: true,
      zoomSnap: 0.5,
      zoomDelta: 0.5,
    });

    const standardLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    });

    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
        maxZoom: 19,
      }
    );

    const labelsLayer = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; CARTO',
        maxZoom: 19,
        pane: 'overlayPane',
      }
    );

    standardLayer.addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const measureLayer = L.layerGroup().addTo(map);
    const userLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    standardLayerRef.current = standardLayer;
    satelliteLayerRef.current = satelliteLayer;
    labelsLayerRef.current = labelsLayer;
    markersLayerRef.current = markersLayer;
    measureLayerRef.current = measureLayer;
    userLayerRef.current = userLayer;

    map.on('mousemove', (e: L.LeafletMouseEvent) => {
      const wrapped = e.latlng.wrap();
      setCursorCoords({ lat: wrapped.lat, lon: wrapped.lng });
    });

    map.on('zoomend', () => {
      setCurrentZoom(map.getZoom());
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      const wrapped = e.latlng.wrap();
      if (isMeasuringRef.current) {
        onAddMeasurePointRef.current(wrapped.lat, wrapped.lng);
      } else {
        onMapClickRef.current(wrapped.lat, wrapped.lng);
      }
    });

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch between Standard (OSM) and Satellite (Esri) + optional Labels overlay
  useEffect(() => {
    const map = mapRef.current;
    const standard = standardLayerRef.current;
    const satellite = satelliteLayerRef.current;
    const labels = labelsLayerRef.current;
    if (!map || !standard || !satellite || !labels) return;

    if (layerMode === 'satellite') {
      if (map.hasLayer(standard)) map.removeLayer(standard);
      if (!map.hasLayer(satellite)) satellite.addTo(map);
      if (showSatelliteLabels) {
        if (!map.hasLayer(labels)) labels.addTo(map);
      } else if (map.hasLayer(labels)) {
        map.removeLayer(labels);
      }
    } else {
      if (map.hasLayer(satellite)) map.removeLayer(satellite);
      if (map.hasLayer(labels)) map.removeLayer(labels);
      if (!map.hasLayer(standard)) standard.addTo(map);
    }
  }, [layerMode, showSatelliteLabels]);

  // Update cursor style when measuring
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.cursor = isMeasuring ? 'crosshair' : '';
  }, [isMeasuring]);

  // Render search results + selected place markers
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    // Render secondary markers for search results (skip selected)
    results.forEach((place) => {
      if (selectedPlace && place.id === selectedPlace.id) return;
      const marker = L.marker([place.lat, place.lon], {
        icon: createSecondaryMarkerIcon(),
        title: place.name,
      });
      marker.bindTooltip(escapeHtml(place.name), {
        direction: 'top',
        offset: [0, -8],
      });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (!isMeasuringRef.current) {
          onSelectPlaceRef.current(place);
        }
      });
      marker.addTo(layer);
    });

    // Render primary marker for selected place
    if (selectedPlace) {
      const marker = L.marker([selectedPlace.lat, selectedPlace.lon], {
        icon: createPrimaryMarkerIcon(),
        zIndexOffset: 500,
      });

      const popupHtml = `
        <div style="min-width:190px;max-width:260px;">
          <div style="font-weight:700;font-size:14px;color:#0f172a;margin-bottom:3px;">${escapeHtml(selectedPlace.name)}</div>
          <div style="font-size:12px;color:#475569;margin-bottom:6px;line-height:1.35;">${escapeHtml(selectedPlace.displayName)}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#0284c7;">
            ${selectedPlace.lat.toFixed(5)}, ${selectedPlace.lon.toFixed(5)}
          </div>
        </div>
      `;
      marker.bindPopup(popupHtml);
      marker.addTo(layer);
      marker.openPopup();
    }
  }, [results, selectedPlace]);

  // Fly to selected place when selection or focusTrigger changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPlace) return;

    if (
      selectedPlace.boundingBox &&
      selectedPlace.source !== 'reverse' &&
      (selectedPlace.type === 'country' || selectedPlace.type === 'state')
    ) {
      const [south, north, west, east] = selectedPlace.boundingBox;
      const bounds = L.latLngBounds([south, west], [north, east]);
      map.flyToBounds(bounds, {
        padding: [48, 48],
        maxZoom: 7,
        duration: 1.0,
      });
    } else {
      const targetZoom = getZoomForPlace(selectedPlace);
      map.flyTo([selectedPlace.lat, selectedPlace.lon], targetZoom, {
        duration: 0.9,
      });
    }
  }, [selectedPlace, focusTrigger]);

  // Reset to World View when worldViewTrigger increments
  useEffect(() => {
    const map = mapRef.current;
    if (!map || worldViewTrigger === 0) return;
    map.flyTo(WORLD_CENTER, WORLD_ZOOM, { duration: 0.9 });
  }, [worldViewTrigger]);

  // Render Distance Measurement points & polyline
  useEffect(() => {
    const layer = measureLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (measurePoints.length === 0) return;

    const latLngs = measurePoints.map((p) => [p.lat, p.lon] as [number, number]);
    if (latLngs.length >= 2) {
      L.polyline(latLngs, {
        color: '#2563EB',
        weight: 3,
        dashArray: '7, 7',
        opacity: 0.9,
      }).addTo(layer);
    }

    measurePoints.forEach((pt, idx) => {
      L.marker([pt.lat, pt.lon], {
        icon: createMeasureMarkerIcon(idx),
        interactive: false,
      }).addTo(layer);
    });
  }, [measurePoints]);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleWorldReset = () => {
    mapRef.current?.flyTo(WORLD_CENTER, WORLD_ZOOM, { duration: 0.9 });
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError(t.map.locationUnavailable);
      window.setTimeout(() => setLocationError(null), 4000);
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude } = pos.coords;
        const map = mapRef.current;
        const userLayer = userLayerRef.current;
        if (map && userLayer) {
          userLayer.clearLayers();
          L.marker([latitude, longitude], {
            icon: createUserLocationIcon(),
          }).addTo(userLayer);
          map.flyTo([latitude, longitude], 14, { duration: 1.0 });
        }
        onMapClickRef.current(latitude, longitude);
      },
      (err) => {
        setIsLocating(false);
        const msg =
          err.code === err.PERMISSION_DENIED
            ? t.map.locationDenied
            : t.map.locationUnavailable;
        setLocationError(msg);
        window.setTimeout(() => setLocationError(null), 4500);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const totalKm = totalRouteDistanceKm(measurePoints);

  return (
    <div className="relative flex-1 h-full w-full overflow-hidden bg-sky-50">
      {/* Leaflet Canvas */}
      <div ref={containerRef} className="w-full h-full z-0" aria-label="Interactive World Map" />

      {/* Mobile Floating Search / Panel Trigger */}
      {!isMobilePanelOpen && (
        <button
          type="button"
          onClick={onOpenMobilePanel}
          className="md:hidden absolute top-3 left-3 z-[450] inline-flex items-center gap-2 px-3.5 py-2.5 bg-white/95 backdrop-blur-md text-slate-900 text-xs font-semibold rounded-xl border border-slate-200 shadow-md hover:bg-white transition-colors"
        >
          <Search className="w-4 h-4 text-sky-600" />
          <span>{t.map.openPanel}</span>
        </button>
      )}

      {/* Measure Mode Active Top Banner */}
      {isMeasuring && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[450] max-w-[92vw] bg-white/95 backdrop-blur-md border border-sky-200 shadow-md rounded-xl px-3.5 py-2 flex items-center gap-3">
          <Ruler className="w-4 h-4 text-sky-600 shrink-0" />
          <div className="text-xs font-medium text-slate-800 whitespace-nowrap">
            <span className="hidden sm:inline">{t.measure.activeBanner} · </span>
            <span className="font-mono font-bold text-sky-700 tabular-nums">
              {totalKm >= 1 ? `${totalKm.toFixed(2)} ${t.measure.km}` : `${(totalKm * 1000).toFixed(0)} m`}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {measurePoints.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={onUndoMeasurePoint}
                  title={t.measure.undo}
                  className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClearMeasurePoints}
                  title={t.measure.clear}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onToggleMeasure}
              title={t.measure.stopMeasuring}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top-Right Map Layer & Zoom Toolbar */}
      <div className="absolute top-3 right-3 z-[450] flex flex-col items-end gap-2">
        {/* Layer Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-sm">
          <button
            type="button"
            onClick={() => onChangeLayerMode('standard')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              layerMode === 'standard'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t.map.standardMode}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeLayerMode('satellite')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              layerMode === 'satellite'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Satellite className="w-3.5 h-3.5" />
            <span>{t.map.satelliteMode}</span>
          </button>
        </div>

        {/* Optional Satellite Labels Toggle */}
        {layerMode === 'satellite' && (
          <button
            type="button"
            onClick={onToggleSatelliteLabels}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border shadow-sm transition-colors ${
              showSatelliteLabels
                ? 'bg-sky-50/95 text-sky-800 border-sky-200'
                : 'bg-white/95 text-slate-600 border-slate-200 hover:bg-white'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>{t.map.labelsOverlay}</span>
          </button>
        )}

        {/* Zoom & Utility Controls */}
        <div className="flex flex-col bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-sm overflow-hidden divide-y divide-slate-200">
          <button
            type="button"
            onClick={handleZoomIn}
            title={t.map.zoomIn}
            aria-label={t.map.zoomIn}
            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            title={t.map.zoomOut}
            aria-label={t.map.zoomOut}
            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleWorldReset}
            title={t.map.worldView}
            aria-label={t.map.worldView}
            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
          >
            <Globe className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            title={isLocating ? t.map.locating : t.map.myLocation}
            aria-label={t.map.myLocation}
            className={`w-10 h-10 flex items-center justify-center transition-colors ${
              isLocating
                ? 'text-sky-600 bg-sky-50'
                : 'text-slate-700 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            <LocateFixed className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onToggleMeasure}
            title={t.nav.measure}
            aria-label={t.nav.measure}
            className={`w-10 h-10 flex items-center justify-center transition-colors ${
              isMeasuring
                ? 'bg-sky-600 text-white'
                : 'text-slate-700 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            <Ruler className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Geolocation Error Toast */}
      {locationError && (
        <div
          role="status"
          className="absolute bottom-14 left-3 z-[450] max-w-xs bg-white border border-rose-200 text-rose-700 text-xs font-medium px-3.5 py-2.5 rounded-xl shadow-md"
        >
          {locationError}
        </div>
      )}

      {/* Bottom-Left Live Coordinate & Zoom Telemetry */}
      <div className="hidden sm:flex items-center gap-3 absolute bottom-3 left-3 z-[450] bg-white/92 backdrop-blur-md border border-slate-200 rounded-xl px-3.5 py-2 shadow-sm text-xs text-slate-600">
        {cursorCoords ? (
          <div className="flex items-center gap-2 font-mono tabular-nums text-slate-800">
            <span className="text-slate-400 font-sans font-medium">{t.map.cursorLabel}:</span>
            <span>{formatCoord(cursorCoords.lat, 'lat')}</span>
            <span className="text-slate-300">/</span>
            <span>{formatCoord(cursorCoords.lon, 'lon')}</span>
          </div>
        ) : (
          <span className="text-slate-500">{t.map.clickHint}</span>
        )}
        <span className="text-slate-300" aria-hidden="true">
          |
        </span>
        <div className="font-mono tabular-nums text-slate-700">
          <span className="text-slate-400 font-sans font-medium mr-1">{t.map.zoomLabel}:</span>
          <span>{currentZoom.toFixed(1)}</span>
        </div>
      </div>
    </div>
  );
}
