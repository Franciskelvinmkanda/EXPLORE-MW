import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { AlertTriangle, MapPin, Navigation, Route as RouteIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

export interface TripMapStop {
  id: string;
  order: number;
  dayNumber: number;
  title: string;
  itemType: string;
  locationLabel: string;
  lat: number;
  lng: number;
}

interface TripRouteMapProps {
  stops: TripMapStop[];
  unmappedCount: number;
}

type RouteStatus =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'verified'; distanceKm: number | null; durationMinutes: number | null }
  | { state: 'estimated'; reason: string };

const MALAWI_CENTER = { lat: -13.2543, lng: 34.3015 };
const MALAWI_DEFAULT_ZOOM = 6;
const PRIMARY_BLUE = '#007BFF';

function isQuotaError(err: unknown): boolean {
  const text =
    typeof err === 'string'
      ? err
      : err instanceof Error
      ? err.message
      : JSON.stringify(err ?? '');
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('429') ||
    text.includes('QuotaExceededError')
  );
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = Math.round(minutes % 60);
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

function RouteLayer({
  stops,
  onStatusChange,
  onSelectStop,
  activeStopId,
}: {
  stops: TripMapStop[];
  onStatusChange: (status: RouteStatus) => void;
  onSelectStop: (stop: TripMapStop | null) => void;
  activeStopId: string | null;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const coreLib = useMapsLibrary('core');
  const mapsLib = useMapsLibrary('maps');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const statusCbRef = useRef(onStatusChange);
  statusCbRef.current = onStatusChange;

  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  // Primitive serialized key prevents unnecessary re-fetches / StrictMode loops
  const stopsKey = useMemo(
    () => stops.map((s) => `${s.id}:${s.lat.toFixed(5)},${s.lng.toFixed(5)}`).join('|'),
    [stops]
  );

  // Fit bounds smoothly whenever the set of stops changes
  useEffect(() => {
    if (!map || !coreLib || stops.length === 0) return;

    if (stops.length === 1) {
      map.panTo({ lat: stops[0].lat, lng: stops[0].lng });
      map.setZoom(10);
      return;
    }

    const bounds = new coreLib.LatLngBounds();
    stops.forEach((s) => bounds.extend({ lat: s.lat, lng: s.lng }));
    map.fitBounds(bounds, { top: 48, right: 40, bottom: 48, left: 40 });
  }, [map, coreLib, stopsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clear imperative polylines helper
  const clearPolylines = () => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearPolylines();
    };
  }, []);

  // Compute verified road route via modern Route.computeRoutes(), or render clearly dashed estimate
  useEffect(() => {
    if (!map || !mapsLib) return;

    if (stops.length < 2) {
      clearPolylines();
      lastFetchedKeyRef.current = stopsKey;
      statusCbRef.current({ state: 'idle' });
      return;
    }

    const drawEstimatedLines = (reason: string) => {
      clearPolylines();
      const dashSymbol: google.maps.Symbol = {
        path: 'M 0,-1 0,1',
        strokeOpacity: 0.9,
        scale: 3,
      };
      const line = new mapsLib.Polyline({
        path: stops.map((s) => ({ lat: s.lat, lng: s.lng })),
        geodesic: true,
        strokeColor: '#475569',
        strokeOpacity: 0,
        icons: [
          {
            icon: dashSymbol,
            offset: '0',
            repeat: '14px',
          },
        ],
        map,
      });
      polylinesRef.current = [line];
      statusCbRef.current({ state: 'estimated', reason });
    };

    if (!routesLib) {
      return;
    }

    if (lastFetchedKeyRef.current === stopsKey) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      statusCbRef.current({ state: 'loading' });

      try {
        const origin = { lat: stops[0].lat, lng: stops[0].lng };
        const destination = {
          lat: stops[stops.length - 1].lat,
          lng: stops[stops.length - 1].lng,
        };
        const intermediates = stops.slice(1, -1).map((s) => ({
          location: { lat: s.lat, lng: s.lng },
        }));

        const request: google.maps.routes.ComputeRoutesRequest = {
          origin,
          destination,
          ...(intermediates.length > 0 ? { intermediates } : {}),
          travelMode: 'DRIVING',
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
        };

        const result = await routesLib.Route.computeRoutes(request);
        if (cancelled) return;

        lastFetchedKeyRef.current = stopsKey;
        const route = result?.routes?.[0];

        if (!route || !route.path || route.path.length === 0) {
          drawEstimatedLines(
            'No continuous road route found for this stop order (for example, island or ferry crossings). Dashed lines show direct connections only.'
          );
          return;
        }

        clearPolylines();
        const created = route.createPolylines({
          polylineOptions: {
            strokeColor: PRIMARY_BLUE,
            strokeWeight: 4,
            strokeOpacity: 0.92,
          },
        });
        created.forEach((p) => p.setMap(map));
        polylinesRef.current = created;

        if (route.viewport) {
          map.fitBounds(route.viewport, { top: 48, right: 40, bottom: 48, left: 40 });
        }

        const distanceKm =
          typeof route.distanceMeters === 'number'
            ? Math.round(route.distanceMeters / 100) / 10
            : null;
        const durationMinutes =
          typeof route.durationMillis === 'number' ? route.durationMillis / 60000 : null;

        statusCbRef.current({
          state: 'verified',
          distanceKm,
          durationMinutes,
        });
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (cancelled) return;
        lastFetchedKeyRef.current = stopsKey;
        drawEstimatedLines(
          'Road routing is unavailable for this connection right now. Dashed lines indicate direct estimated connections, not actual roads.'
        );
      } finally {
        if (inFlightRef.current?.key === stopsKey) {
          inFlightRef.current = null;
        }
      }
    };

    if (inFlightRef.current?.key === stopsKey) {
      return;
    }

    const promise = run();
    inFlightRef.current = { key: stopsKey, promise };

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, mapsLib, stopsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeStop = stops.find((s) => s.id === activeStopId) ?? null;

  return (
    <>
      {stops.map((stop) => {
        const isActive = stop.id === activeStopId;
        return (
          <AdvancedMarker
            key={stop.id}
            position={{ lat: stop.lat, lng: stop.lng }}
            title={`Stop ${stop.order}: ${stop.title}`}
            zIndex={isActive ? 50 : stop.order}
            onClick={() => onSelectStop(isActive ? null : stop)}
          >
            <button
              type="button"
              aria-label={`Stop ${stop.order}: ${stop.title}, Day ${stop.dayNumber}`}
              className={`flex items-center justify-center rounded-full border-2 border-white font-display text-xs font-bold text-white shadow-md transition-transform ${
                isActive ? 'h-9 w-9 scale-110 ring-4 ring-primary/35' : 'h-7 w-7 hover:scale-110'
              }`}
              style={{ backgroundColor: PRIMARY_BLUE }}
            >
              {stop.order}
            </button>
          </AdvancedMarker>
        );
      })}

      {activeStop && (
        <InfoWindow
          position={{ lat: activeStop.lat, lng: activeStop.lng }}
          pixelOffset={[0, -28]}
          onCloseClick={() => onSelectStop(null)}
        >
          <div className="min-w-[180px] max-w-[240px] pr-2 text-left font-sans">
            <p className="text-[11px] font-semibold text-primary">
              Stop {activeStop.order} · Day {activeStop.dayNumber}
            </p>
            <p className="mt-0.5 font-display text-sm font-bold text-slate-900">
              {activeStop.title}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">{activeStop.locationLabel}</p>
            <p className="mt-1 text-[10px] font-medium tracking-wide text-slate-500 uppercase">
              {activeStop.itemType}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function TripRouteMap({ stops, unmappedCount }: TripRouteMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const mapId = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined;
  const [routeStatus, setRouteStatus] = useState<RouteStatus>({ state: 'idle' });
  const [activeStopId, setActiveStopId] = useState<string | null>(null);

  return (
    <section
      aria-label="Planned route map"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <Navigation className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-primary">Planned route map</h2>
        </div>
        {routeStatus.state === 'loading' && (
          <span className="text-[11px] font-medium text-slate-500">Calculating route…</span>
        )}
        {routeStatus.state === 'verified' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            <RouteIcon className="h-3 w-3" aria-hidden="true" />
            Verified road route
          </span>
        )}
        {routeStatus.state === 'estimated' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
            <AlertTriangle className="h-3 w-3 text-slate-500" aria-hidden="true" />
            Estimated connection
          </span>
        )}
      </div>

      {/* Explicit sized container prevents 0x0 map collapse */}
      <div className="relative h-[340px] w-full bg-slate-100 sm:h-[380px]">
        {apiKey && mapId ? (
          <APIProvider apiKey={apiKey} language="en" region="MW">
            <GoogleMap
              style={{ width: '100%', height: '100%' }}
              defaultCenter={MALAWI_CENTER}
              defaultZoom={MALAWI_DEFAULT_ZOOM}
              mapId={mapId}
              mapTypeId="terrain"
              gestureHandling="cooperative"
              mapTypeControl={true}
              streetViewControl={false}
              fullscreenControl={true}
              zoomControl={true}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              onClick={() => setActiveStopId(null)}
            >
              <RouteLayer
                stops={stops}
                onStatusChange={setRouteStatus}
                onSelectStop={(stop) => setActiveStopId(stop ? stop.id : null)}
                activeStopId={activeStopId}
              />
            </GoogleMap>
          </APIProvider>
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <MapPin className="h-7 w-7 text-primary" aria-hidden="true" />
            <p className="mt-2 font-display text-sm font-bold text-primary">
              Interactive map unavailable
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-600">
              Google Maps is not configured for this environment yet.
            </p>
          </div>
        )}
      </div>

      {/* Route Legend & Summary Footer */}
      <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
        {stops.length === 0 ? (
          <p>
            Add destinations with verified coordinates to your itinerary to plot them on this
            interactive map.
          </p>
        ) : stops.length === 1 ? (
          <p>
            Add a second destination with verified coordinates to calculate the connecting route.
          </p>
        ) : routeStatus.state === 'verified' ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-medium text-slate-700">
              <span
                className="inline-block h-1 w-5 rounded-full"
                style={{ backgroundColor: PRIMARY_BLUE }}
                aria-hidden="true"
              />
              Solid blue line follows road directions
            </span>
            {(routeStatus.distanceKm !== null || routeStatus.durationMinutes !== null) && (
              <span className="font-semibold text-primary tabular-nums">
                {routeStatus.distanceKm !== null ? `${routeStatus.distanceKm} km` : ''}
                {routeStatus.distanceKm !== null && routeStatus.durationMinutes !== null
                  ? ' · '
                  : ''}
                {routeStatus.durationMinutes !== null
                  ? `~${formatDuration(routeStatus.durationMinutes)}`
                  : ''}
              </span>
            )}
          </div>
        ) : routeStatus.state === 'estimated' ? (
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 font-medium text-slate-700">
              <span
                className="inline-block h-0.5 w-5 border-t-2 border-dashed border-slate-600"
                aria-hidden="true"
              />
              {routeStatus.reason}
            </p>
          </div>
        ) : (
          <p>Stops are numbered in your planned visiting order.</p>
        )}

        {unmappedCount > 0 && (
          <p className="text-[11px] text-slate-500">
            Note: {unmappedCount} {unmappedCount === 1 ? 'item in your trip does' : 'items in your trip do'}{' '}
            not yet have verified coordinates and {unmappedCount === 1 ? 'is' : 'are'} not plotted.
          </p>
        )}
      </div>
    </section>
  );
}
