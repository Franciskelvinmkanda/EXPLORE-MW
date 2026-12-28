import { ArrowDown, ArrowUp, Calendar, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import type { ApiDestinationDTO } from '../services/destinationsApi';
import type { SavedPlaceItem, TripPlan } from '../types';
import { TripRouteMap, type TripMapStop } from './TripRouteMap';

interface TripPlannerViewProps {
  trip: TripPlan;
  destinations: ApiDestinationDTO[];
  savedPlaces: SavedPlaceItem[];
  onUpdateTrip: (next: TripPlan) => void;
  onRemoveSaved: (refId: string) => void;
  onAddSavedToTrip: (saved: SavedPlaceItem) => void;
  onExploreDestinations: () => void;
}

export function TripPlannerView({
  trip,
  destinations,
  savedPlaces,
  onUpdateTrip,
  onRemoveSaved,
  onAddSavedToTrip,
  onExploreDestinations,
}: TripPlannerViewProps) {
  const days = Array.from({ length: trip.dayCount }, (_, i) => i + 1);

  const moveItemDay = (itemId: string, delta: number) => {
    const nextItems = trip.items.map((item) => {
      if (item.id !== itemId) return item;
      const targetDay = Math.max(1, Math.min(trip.dayCount, item.dayNumber + delta));
      return { ...item, dayNumber: targetDay };
    });
    onUpdateTrip({ ...trip, items: nextItems, updatedAt: new Date().toISOString() });
  };

  const removeTripItem = (itemId: string) => {
    onUpdateTrip({
      ...trip,
      items: trip.items.filter((i) => i.id !== itemId),
      updatedAt: new Date().toISOString(),
    });
  };

  // Resolve strictly verified WGS84 coordinates in visiting order (day, then list order)
  const { mapStops, unmappedCount } = useMemo(() => {
    const ordered = [...trip.items]
      .map((item, originalIndex) => ({ item, originalIndex }))
      .sort((a, b) =>
        a.item.dayNumber !== b.item.dayNumber
          ? a.item.dayNumber - b.item.dayNumber
          : a.originalIndex - b.originalIndex
      )
      .map((entry) => entry.item);

    const stops: TripMapStop[] = [];
    let missing = 0;

    ordered.forEach((item) => {
      let lat = typeof item.latitude === 'number' ? item.latitude : null;
      let lng = typeof item.longitude === 'number' ? item.longitude : null;

      if (lat === null || lng === null) {
        const matched = destinations.find(
          (d) => d.id === item.refId || d.slug === item.refId
        );
        if (
          matched?.location.coordinates_verified &&
          typeof matched.location.latitude === 'number' &&
          typeof matched.location.longitude === 'number'
        ) {
          lat = matched.location.latitude;
          lng = matched.location.longitude;
        }
      }

      if (lat !== null && lng !== null) {
        stops.push({
          id: item.id,
          order: stops.length + 1,
          dayNumber: item.dayNumber,
          title: item.title,
          itemType: item.itemType,
          locationLabel: item.locationLabel,
          lat,
          lng,
        });
      } else {
        missing += 1;
      }
    });

    return { mapStops: stops, unmappedCount: missing };
  }, [trip.items, destinations]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Plan a trip
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Organise saved destinations, stays, and experiences across flexible days and preview
            how your stops connect across Malawi on the interactive route map.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Trip Meta Controls */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="trip-title" className="block text-xs font-medium text-slate-600">
                    Trip title
                  </label>
                  <input
                    id="trip-title"
                    type="text"
                    value={trip.title}
                    onChange={(e) =>
                      onUpdateTrip({
                        ...trip,
                        title: e.target.value,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-medium text-primary focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="trip-days" className="block text-xs font-medium text-slate-600">
                    Days
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTrip({
                          ...trip,
                          dayCount: Math.max(1, trip.dayCount - 1),
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="h-10 w-10 rounded-lg border border-slate-300 text-sm font-semibold hover:bg-slate-50"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center text-sm font-semibold tabular-nums">
                      {trip.dayCount} {trip.dayCount === 1 ? 'day' : 'days'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTrip({
                          ...trip,
                          dayCount: Math.min(14, trip.dayCount + 1),
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="h-10 w-10 rounded-lg border border-slate-300 text-sm font-semibold hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <label htmlFor="trip-notes" className="block text-xs font-medium text-slate-600">
                  Private planning notes
                </label>
                <textarea
                  id="trip-notes"
                  rows={2}
                  value={trip.notes}
                  onChange={(e) =>
                    onUpdateTrip({
                      ...trip,
                      notes: e.target.value,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  placeholder="Optional notes about pace, transport questions to verify, or provider links..."
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm text-primary focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Day-by-Day Itinerary */}
            <div className="space-y-4">
              {days.map((day) => {
                const itemsForDay = trip.items.filter((i) => i.dayNumber === day);
                return (
                  <section key={day} className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <h2 className="font-display flex items-center gap-2 text-lg font-bold text-primary">
                        <Calendar className="h-4 w-4 text-primary" />
                        Day {day}
                      </h2>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {itemsForDay.length} {itemsForDay.length === 1 ? 'stop' : 'stops'}
                      </span>
                    </div>

                    {itemsForDay.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">
                        No stops assigned yet. Add from Saved Places or browse destinations.
                      </p>
                    ) : (
                      <div className="mt-3 divide-y divide-slate-100">
                        {itemsForDay.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 py-3"
                          >
                            <div>
                              <p className="text-xs text-slate-500">
                                {item.itemType} · {item.locationLabel}
                              </p>
                              <p className="font-medium text-primary">{item.title}</p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => moveItemDay(item.id, -1)}
                                disabled={day === 1}
                                aria-label="Move to previous day"
                                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                              >
                                <ArrowUp className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveItemDay(item.id, 1)}
                                disabled={day === trip.dayCount}
                                aria-label="Move to next day"
                                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                              >
                                <ArrowDown className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTripItem(item.id)}
                                aria-label={`Remove ${item.title}`}
                                className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-4">
            {/* Saved Places */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
                <h2 className="font-display text-base font-bold text-primary">Saved places</h2>
                <span className="text-xs text-slate-500 tabular-nums">{savedPlaces.length}</span>
              </div>

              {savedPlaces.length === 0 ? (
                <div className="mt-4">
                  <p className="text-sm text-slate-500">
                    Bookmark destinations from the 3D map or directory to gather them here.
                  </p>
                  <button
                    type="button"
                    onClick={onExploreDestinations}
                    className="mt-3 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                  >
                    Browse destinations
                  </button>
                </div>
              ) : (
                <div className="mt-3 divide-y divide-slate-100">
                  {savedPlaces.map((saved) => (
                    <div key={saved.refId} className="flex items-start justify-between gap-2 py-2.5">
                      <div>
                        <p className="text-sm font-medium text-primary">{saved.title}</p>
                        <p className="text-xs text-slate-500">{saved.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAddSavedToTrip(saved)}
                          title="Add to trip"
                          className="rounded-md p-1.5 text-primary hover:bg-primary-soft"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSaved(saved.refId)}
                          title="Remove saved place"
                          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Realistic interactive route map */}
            <TripRouteMap stops={mapStops} unmappedCount={unmappedCount} />
          </div>
        </div>
      </div>
    </div>
  );
}
