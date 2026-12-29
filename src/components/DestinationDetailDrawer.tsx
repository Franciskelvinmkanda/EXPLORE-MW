import { useState } from 'react';
import { Bookmark, BookmarkCheck, Flag, MapPin, Navigation, Plus, X } from 'lucide-react';
import { CATEGORY_META, type ApiDestinationDTO } from '../services/destinationsApi';
import type { SaveableItemType } from '../types';

interface DestinationDetailDrawerProps {
  destination: ApiDestinationDTO | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (item: {
    itemType: SaveableItemType;
    refId: string;
    title: string;
    subtitle: string;
    regionName: string;
  }) => void;
  onAddToTrip: (item: {
    itemType: SaveableItemType;
    refId: string;
    title: string;
    locationLabel: string;
    latitude?: number;
    longitude?: number;
  }) => void;
  onViewOnMap: (dest: ApiDestinationDTO) => void;
  onOpenCorrection: (targetTitle: string, targetType: string) => void;
}

export function DestinationDetailDrawer({
  destination,
  isSaved,
  onClose,
  onToggleSave,
  onAddToTrip,
  onViewOnMap,
  onOpenCorrection,
}: DestinationDetailDrawerProps) {
  if (!destination) return null;
  const meta = CATEGORY_META[destination.destination_type];
  const img = destination.images[0];
  const [showDirectionsPrompt, setShowDirectionsPrompt] = useState(false);
  const mapsDestination = destination.location.coordinates_verified &&
    typeof destination.location.latitude === 'number' &&
    typeof destination.location.longitude === 'number'
    ? `${destination.location.latitude},${destination.location.longitude}`
    : `${destination.name}, ${destination.district.name}, Malawi`;
  const openGoogleMapsDirections = (useCurrentLocation: boolean) => {
    const params = new URLSearchParams({ api: '1', destination: mapsDestination });
    if (useCurrentLocation) params.set('dir_action', 'navigate');
    window.open(`https://www.google.com/maps/dir/?${params.toString()}`, '_blank', 'noopener,noreferrer');
    setShowDirectionsPrompt(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-dest-title"
      className="anim-fade-in fixed inset-0 z-50 flex items-center justify-end bg-black/50 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="anim-drawer-in flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-64 shrink-0 bg-slate-200">
          {img?.url ? (
            <img
              src={img.url}
              alt={img.alt || destination.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-primary/5 text-primary">
              <MapPin className="h-8 w-8" aria-hidden="true" />
              <span className="text-xs font-medium">Photo not yet verified</span>
              <a
                href={`https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(`${destination.name} Malawi`)}&title=Special:MediaSearch&type=image`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-primary underline underline-offset-2"
              >
                Find openly licensed photos
              </a>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close destination detail"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-primary shadow-sm hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 p-6">
          <div>
            <p className="text-xs text-slate-500">
              {destination.region.name} · {destination.district.name} District ·{' '}
              <span className="font-semibold" style={{ color: meta.accentHex }}>
                {meta.label}
              </span>
            </p>
            <h2
              id="drawer-dest-title"
              className="font-display mt-1 text-3xl font-bold tracking-tight text-primary"
            >
              {destination.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{destination.description}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowDirectionsPrompt((visible) => !visible)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Navigation className="h-4 w-4" />
              Get directions
            </button>
            <button
              type="button"
              onClick={() =>
                onAddToTrip({
                  itemType: 'destination',
                  refId: destination.id,
                  title: destination.name,
                  locationLabel: `${destination.district.name}, ${destination.region.name}`,
                  ...(destination.location.coordinates_verified &&
                  typeof destination.location.latitude === 'number' &&
                  typeof destination.location.longitude === 'number'
                    ? {
                        latitude: destination.location.latitude,
                        longitude: destination.location.longitude,
                      }
                    : {}),
                })
              }
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Plus className="h-4 w-4" />
              Add to trip
            </button>

            <button
              type="button"
              onClick={() =>
                onToggleSave({
                  itemType: 'destination',
                  refId: destination.id,
                  title: destination.name,
                  subtitle: `${destination.district.name} · ${meta.shortLabel}`,
                  regionName: destination.region.name,
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-primary hover:bg-slate-50"
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-primary" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  Save
                </>
              )}
            </button>

            {destination.location.coordinates_verified && (
              <button
                type="button"
                onClick={() => {
                  onViewOnMap(destination);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-primary-border bg-primary-soft px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary-muted"
              >
                <MapPin className="h-4 w-4" />
                Focus on 3D map
              </button>
            )}
          </div>

          {showDirectionsPrompt && (
            <section className="rounded-xl border border-primary/15 bg-primary/5 p-4" aria-label="Google Maps directions">
              <h3 className="text-sm font-semibold text-primary">Where are you starting your journey?</h3>
              <p className="mt-1 text-sm text-slate-600">Would you like Google Maps to use your current location as the starting point?</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => openGoogleMapsDirections(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-hover">
                  <Navigation className="h-4 w-4" /> Yes, use my current location
                </button>
                <button type="button" onClick={() => openGoogleMapsDirections(false)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-primary hover:bg-slate-50">
                  I’ll choose my starting point
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">Google Maps opens in a new tab. It may ask for location permission if your current location is not available.</p>
            </section>
          )}

          <dl className="divide-y divide-slate-100 border-y border-slate-200 text-sm">
            <div className="py-3">
              <dt className="font-semibold text-primary">Coordinates & verification</dt>
              <dd className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                {destination.location.coordinates_verified &&
                destination.location.latitude !== null &&
                destination.location.longitude !== null
                  ? `${destination.location.latitude.toFixed(2)}° S, ${destination.location.longitude.toFixed(2)}° E · Verified area reference`
                  : 'Pending verification — intentionally excluded from map pins'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold text-primary">Practical information</dt>
              <dd className="mt-1 text-slate-600">
                {destination.practical_information || 'Pending field verification.'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold text-primary">Image attribution & licence</dt>
              <dd className="mt-1 text-xs text-slate-600">
                {img ? (
                  <>
                    {img.source_name} · {img.licence_note}
                    {img.source_url && (
                      <>
                        {' · '}
                        <a href={img.source_url} target="_blank" rel="noreferrer" className="font-medium text-primary underline">
                          View source
                        </a>
                      </>
                    )}
                  </>
                ) : 'No destination-specific photograph has passed the source and licence check yet.'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-semibold text-primary">Record source</dt>
              <dd className="mt-1 text-xs text-slate-600">{destination.source_name}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onOpenCorrection(destination.name, 'Destination')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary"
          >
            <Flag className="h-3.5 w-3.5" />
            Suggest a sourced correction
          </button>
        </div>
      </div>
    </div>
  );
}
