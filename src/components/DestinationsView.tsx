import { ArrowRight, Bookmark, BookmarkCheck, MapPin, Plus, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CATEGORY_META,
  type ApiDestinationDTO,
  type DestinationCategory,
} from '../services/destinationsApi';
import type { AccommodationRecord, RegionSlug, SaveableItemType } from '../types';
import { OpenLicensedPhoto } from './OpenLicensedPhoto';

interface DestinationsViewProps {
  destinations: ApiDestinationDTO[];
  accommodations: AccommodationRecord[];
  loading: boolean;
  dataSource: 'live-api' | 'reference-fallback';
  pagesFetched: number;
  activeCategory: DestinationCategory | 'all';
  onChangeCategory: (category: DestinationCategory | 'all') => void;
  savedIds: Set<string>;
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
    mapX?: number;
    mapY?: number;
  }) => void;
  onOpenDetail: (dest: ApiDestinationDTO) => void;
  onViewOnMap: (dest: ApiDestinationDTO) => void;
}

export function DestinationsView({
  destinations,
  accommodations,
  loading,
  activeCategory,
  onChangeCategory,
  savedIds,
  onToggleSave,
  onAddToTrip,
  onOpenDetail,
  onViewOnMap,
}: DestinationsViewProps) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionSlug | 'all'>('all');
  const [coordFilter, setCoordFilter] = useState<'all' | 'verified' | 'pending'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      const matchCat = activeCategory === 'all' || activeCategory === 'accommodation' || d.destination_type === activeCategory;
      const matchRegion = regionFilter === 'all' || d.region.slug === regionFilter;
      const matchCoord =
        coordFilter === 'all' ||
        (coordFilter === 'verified' && d.location.coordinates_verified) ||
        (coordFilter === 'pending' && !d.location.coordinates_verified);
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.district.name.toLowerCase().includes(q) ||
        d.region.name.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q);
      return matchCat && matchRegion && matchCoord && matchQuery;
    });
  }, [destinations, activeCategory, regionFilter, coordFilter, query]);

  const filteredAccommodations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accommodations.filter((stay) => {
      const matchRegion = regionFilter === 'all' || stay.regionSlug === regionFilter;
      const matchQuery =
        !q ||
        stay.name.toLowerCase().includes(q) ||
        stay.district.toLowerCase().includes(q) ||
        stay.regionName.toLowerCase().includes(q) ||
        stay.summary.toLowerCase().includes(q) ||
        stay.accommodationType.toLowerCase().includes(q);
      return matchRegion && matchQuery;
    });
  }, [accommodations, regionFilter, query]);

  const hasFilters =
    activeCategory !== 'all' ||
    regionFilter !== 'all' ||
    coordFilter !== 'all' ||
    Boolean(query.trim());

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Destinations across Malawi
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Explore destinations across Northern, Central, and Southern
            Malawi — from Lake Malawi’s islands and sandy bays to highland peaks, national parks,
            and historic sites.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-64">
              <label htmlFor="dest-search" className="block text-xs font-medium text-slate-600">
                Search
              </label>
              <div className="mt-1 flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  id="dest-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Name, district, or keyword..."
                  className="w-full bg-transparent text-sm text-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="dest-region" className="block text-xs font-medium text-slate-600">
                Region
              </label>
              <select
                id="dest-region"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as RegionSlug | 'all')}
                className="mt-1 h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-primary focus:border-primary focus:outline-none"
              >
                <option value="all">All regions</option>
                <option value="northern-region">Northern Region</option>
                <option value="central-region">Central Region</option>
                <option value="southern-region">Southern Region</option>
              </select>
            </div>

            <div>
              <label htmlFor="dest-coord" className="block text-xs font-medium text-slate-600">
                Map status
              </label>
              <select
                id="dest-coord"
                value={coordFilter}
                onChange={(e) => setCoordFilter(e.target.value as 'all' | 'verified' | 'pending')}
                className="mt-1 h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-primary focus:border-primary focus:outline-none"
              >
                <option value="all">All</option>
                <option value="verified">On interactive map</option>
                <option value="pending">Directory only</option>
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRegionFilter('all');
                  setCoordFilter('all');
                  onChangeCategory('all');
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-slate-600 hover:bg-slate-200/70"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChangeCategory('all')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeCategory === 'all'
                ? 'bg-primary text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All categories
          </button>
          {(Object.keys(CATEGORY_META) as DestinationCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
                style={active ? { backgroundColor: meta.accentHex } : undefined}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : activeCategory === 'accommodation' ? (
          filteredAccommodations.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="font-display text-base font-semibold text-primary">
                No accommodation listings match those filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRegionFilter('all');
                }}
                className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-500 tabular-nums">
                Showing {filteredAccommodations.length} of {accommodations.length} accommodation listings
              </p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAccommodations.map((stay) => {
                  const isSaved = savedIds.has(stay.id);
                  return (
                    <article key={stay.id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                        {stay.galleryImages?.some((image) => image.reuseApproved && image.url) ? (
                          <img
                            src={stay.galleryImages.find((image) => image.reuseApproved && image.url)!.url}
                            alt={stay.galleryImages.find((image) => image.reuseApproved && image.url)!.alt || stay.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        ) : (
                          <OpenLicensedPhoto placeName={stay.name} district={stay.district} regionName={stay.regionName} />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                          <MapPin className="h-3 w-3" />
                          {stay.accommodationType}
                        </span>
                        <span className="text-[11px] text-slate-500">{stay.priceDisplay}</span>
                      </div>
                      <h2 className="mt-4 font-display text-lg font-bold text-primary">{stay.name}</h2>
                      <p className="mt-1 text-xs text-slate-500">{stay.district} · {stay.regionName}</p>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{stay.summary}</p>
                      <p className="mt-3 text-[11px] text-slate-500">
                        Directory reference · Contact the property to confirm current details.
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <a href={stay.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                          Listing source <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleSave({
                              itemType: 'accommodation',
                              refId: stay.id,
                              title: stay.name,
                              subtitle: `${stay.district} · ${stay.accommodationType}`,
                              regionName: stay.regionName,
                            })}
                            aria-label={isSaved ? `Remove ${stay.name}` : `Save ${stay.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                          >
                            {isSaved ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddToTrip({
                              itemType: 'accommodation',
                              refId: stay.id,
                              title: stay.name,
                              locationLabel: `${stay.district}, ${stay.regionName}`,
                              mapX: stay.mapX,
                              mapY: stay.mapY,
                            })}
                            aria-label={`Add ${stay.name} to trip`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-display text-base font-semibold text-primary">
              No destinations match those filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRegionFilter('all');
                setCoordFilter('all');
                onChangeCategory('all');
              }}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((dest) => {
              const meta = CATEGORY_META[dest.destination_type];
              const isSaved = savedIds.has(dest.id);
              return (
                <article
                  key={dest.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {dest.images[0]?.url ? (
                      <img
                        src={dest.images[0].url}
                        alt={dest.images[0].alt || dest.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <OpenLicensedPhoto
                        placeName={dest.name}
                        district={dest.district.name}
                        regionName={dest.region.name}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenDetail(dest)}
                      aria-label={`View details for ${dest.name}`}
                      className="absolute inset-0 z-10 h-full w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs text-slate-500">
                      {dest.district.name} · {dest.region.name} ·{' '}
                      <span className="font-medium" style={{ color: meta.accentHex }}>
                        {meta.shortLabel}
                      </span>
                    </p>
                    <h2 className="font-display mt-1 text-lg font-bold text-primary">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(dest)}
                        className="text-left hover:text-primary"
                      >
                        {dest.name}
                      </button>
                    </h2>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                      {dest.summary}
                    </p>

                    <p className="mt-3 text-xs text-slate-500">
                      {dest.location.coordinates_verified
                        ? 'Coordinates verified (on 3D map)'
                        : 'Coordinates pending verification (not plotted)'}
                    </p>

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(dest)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary"
                        >
                          Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        {dest.location.coordinates_verified && (
                          <button
                            type="button"
                            onClick={() => onViewOnMap(dest)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-primary"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            Map
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSave({
                              itemType: 'destination',
                              refId: dest.id,
                              title: dest.name,
                              subtitle: `${dest.district.name} · ${meta.shortLabel}`,
                              regionName: dest.region.name,
                            })
                          }
                          aria-label={isSaved ? `Remove ${dest.name}` : `Save ${dest.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-4 w-4 text-primary" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToTrip({
                              itemType: 'destination',
                              refId: dest.id,
                              title: dest.name,
                              locationLabel: `${dest.district.name}, ${dest.region.name}`,
                              ...(dest.location.coordinates_verified &&
                              typeof dest.location.latitude === 'number' &&
                              typeof dest.location.longitude === 'number'
                                ? {
                                    latitude: dest.location.latitude,
                                    longitude: dest.location.longitude,
                                  }
                                : {}),
                            })
                          }
                          aria-label={`Add ${dest.name} to trip`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
