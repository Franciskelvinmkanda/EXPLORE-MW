import { useState } from 'react';
import type { ApiDestinationDTO } from '../services/destinationsApi';
import { Compass, ExternalLink, LocateFixed, MapPin, RefreshCw } from 'lucide-react';
import {
  findNearbyPlaces,
  formatDistance,
  type NearbyPlace,
  type NearbyPlaceCategory,
} from '../services/nearbyPlaces';

const CATEGORY_LABELS: Record<NearbyPlaceCategory, string> = {
  attraction: 'Attraction',
  accommodation: 'Stay',
  food: 'Food & drink',
  heritage: 'Heritage',
  viewpoint: 'Viewpoint',
};

const CATEGORY_ORDER: NearbyPlaceCategory[] = [
  'attraction',
  'accommodation',
  'heritage',
  'viewpoint',
  'food',
];

export function NearbyPlaces({ destinations }: { destinations: ApiDestinationDTO[] }) {
  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [position, setPosition] = useState<{ latitude: number; longitude: number } | null>(null);
  const [originLabel, setOriginLabel] = useState('your location');
  const [selectedDestination, setSelectedDestination] = useState('');
  const [radius, setRadius] = useState(10_000);
  const [activeCategory, setActiveCategory] = useState<NearbyPlaceCategory | 'all'>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const searchAt = async (latitude: number, longitude: number, label: string) => {
    setPosition({ latitude, longitude });
    setOriginLabel(label);
    setLoading(true);
    setError('');
    try {
      setPlaces(await findNearbyPlaces(latitude, longitude, radius));
      setSearched(true);
      setActiveCategory('all');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nearby places could not be loaded.');
      setPlaces([]);
      setSearched(false);
    } finally {
      setLoading(false);
    }
  };

  const searchSelectedDestination = () => {
    const destination = destinations.find((item) => item.slug === selectedDestination);
    if (!destination || typeof destination.location.latitude !== 'number' || typeof destination.location.longitude !== 'number') return;
    void searchAt(destination.location.latitude, destination.location.longitude, destination.name);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setError('Location access is not supported by this browser.');
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        await searchAt(coords.latitude, coords.longitude, 'your current location');
      },
      (geoError) => {
        setLoading(false);
        setError(
          geoError.code === 1
            ? 'Location permission was not granted. You can enable it in your browser settings and try again.'
            : 'Your location could not be determined. Check your device location settings and try again.',
        );
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 300_000 },
    );
  };

  const changeRadius = async (nextRadius: number) => {
    setRadius(nextRadius);
    if (!position) return;
    setLoading(true);
    setError('');
    try {
      setPlaces(await findNearbyPlaces(position.latitude, position.longitude, nextRadius));
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nearby places could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  const filteredPlaces =
    activeCategory === 'all' ? places : places.filter((place) => place.category === activeCategory);

  return (
    <section aria-labelledby="nearby-heading" className="bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/65">Discover around you</p>
            <h2 id="nearby-heading" className="mt-2 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              What’s nearby?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Find attractions, places to stay and places to eat around your current location or a mapped destination in Malawi.
              Your location is only requested when you choose to search.
            </p>
          </div>
          <button
            type="button"
            onClick={locate}
            disabled={loading}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
            {loading ? 'Finding places…' : searched && originLabel === 'your current location' ? 'Refresh nearby places' : 'Use my location'}
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="min-w-0 flex-1">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">Or explore around a destination</span>
            <select
              value={selectedDestination}
              onChange={(event) => setSelectedDestination(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-primary"
            >
              <option value="">Choose a mapped destination</option>
              {destinations.filter((item) => item.location.coordinates_verified && typeof item.location.latitude === 'number' && typeof item.location.longitude === 'number').map((item) => (
                <option key={item.id} value={item.slug}>{item.name} · {item.region.name}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={searchSelectedDestination}
            disabled={!selectedDestination || loading}
            className="mt-5 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-primary px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40 sm:mt-5"
          >
            Search destination
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {error}
          </p>
        )}

        {searched && !error && (
          <div className="mt-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[2_000, 5_000, 10_000, 25_000].map((metres) => (
                  <button
                    key={metres}
                    type="button"
                    onClick={() => changeRadius(metres)}
                    aria-pressed={radius === metres}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${radius === metres ? 'border-primary bg-primary text-white' : 'border-slate-200 text-slate-600 hover:border-primary/50'}`}
                  >
                    {metres / 1_000} km
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500">{filteredPlaces.length} places within {radius / 1_000} km of {originLabel}</span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              <button type="button" onClick={() => setActiveCategory('all')} aria-pressed={activeCategory === 'all'} className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${activeCategory === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>All places</button>
              {CATEGORY_ORDER.map((category) => (
                <button key={category} type="button" onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${activeCategory === category ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {CATEGORY_LABELS[category]}
                </button>
              ))}
            </div>

            {filteredPlaces.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPlaces.map((place) => {
                  const directions = position
                    ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${position.latitude}%2C${position.longitude}%3B${place.latitude}%2C${place.longitude}`
                    : place.osmUrl;
                  return (
                    <article key={place.id} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-primary/30 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-primary/70">{CATEGORY_LABELS[place.category]}</span>
                          <h3 className="mt-1 font-semibold text-slate-900">{place.name}</h3>
                          {place.address && <p className="mt-1 text-xs text-slate-500">{place.address}</p>}
                        </div>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-700">
                          {formatDistance(place.distanceMetres)}
                        </span>
                      </div>
                      {(place.openingHours || place.phone || place.website) && (
                        <div className="mt-3 space-y-1 text-xs text-slate-500">
                          {place.openingHours && <p>Hours: {place.openingHours}</p>}
                          {place.phone && <p>Phone: <a href={`tel:${place.phone}`} className="hover:text-primary">{place.phone}</a></p>}
                          {place.website && <p><a href={place.website} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">Visit website</a></p>}
                        </div>
                      )}
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <a href={place.osmUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-primary">
                          <MapPin className="h-3.5 w-3.5" /> OpenStreetMap
                        </a>
                        <a href={directions} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                          Directions <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center">
                <Compass className="mx-auto h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-700">No mapped places found in this area.</p>
                <p className="mt-1 text-xs text-slate-500">Try a wider search radius. OpenStreetMap coverage varies by location.</p>
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-slate-500">
              Place data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="font-medium underline">OpenStreetMap contributors</a>, available under the Open Database Licence (ODbL).
              Distances are straight-line estimates, so travel routes may be longer. Search coordinates are sent to OpenStreetMap only when you search and are not saved by EXPLORE MW. Listings may be incomplete or out of date; confirm details with the provider before travelling.
            </p>
          </div>
        )}

        {!searched && !error && (
          <div className="mt-7 flex items-center gap-3 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">
            <LocateFixed className="h-5 w-5 shrink-0 text-primary" />
            <p>Allow location access when prompted to see nearby hotels, lodges, attractions, restaurants and more.</p>
          </div>
        )}
      </div>
    </section>
  );
}
