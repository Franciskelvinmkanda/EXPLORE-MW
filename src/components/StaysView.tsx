import {
  Bookmark,
  BookmarkCheck,
  Building2,
  ExternalLink,
  ImageOff,
  List,
  Map as MapIcon,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ALL_AMENITIES } from '../data/catalog';
import { REFERENCE_ACCOMMODATIONS } from '../data/accommodations';
import type { AccommodationRecord, RegionSlug, SaveableItemType } from '../types';
import { MalawiMap } from './MalawiMap';

interface StaysViewProps {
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
    mapX?: number;
    mapY?: number;
  }) => void;
}

const STAY_TYPES = ['All', 'Lodge', 'Guesthouse', 'Hotel', 'Eco-lodge', 'Campsite'];

export function StaysView({ savedIds, onToggleSave, onAddToTrip }: StaysViewProps) {
  const [stays, setStays] = useState<AccommodationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [regionFilter, setRegionFilter] = useState<RegionSlug | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState('All');
  const [amenityFilter, setAmenityFilter] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedStay, setSelectedStay] = useState<AccommodationRecord | null>(null);
  const [externalNotice, setExternalNotice] = useState<AccommodationRecord | null>(null);

  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
    if (!baseUrl || !baseUrl.startsWith('http')) {
      setStays(REFERENCE_ACCOMMODATIONS);
      return;
    }

    let active = true;
    setLoading(true);
    fetch(`${baseUrl.replace(/\/$/, '')}/accommodation/`, {
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const rows = Array.isArray(data) ? data : Array.isArray(data.results) ? data.results : [];
        setStays(rows as AccommodationRecord[]);
      })
      .catch(() => {
        if (active) setStays([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredStays = useMemo(() => {
    return stays.filter((s) => {
      const matchRegion = regionFilter === 'all' || s.regionSlug === regionFilter;
      const matchType = typeFilter === 'All' || s.accommodationType === typeFilter;
      const matchAmenity = !amenityFilter || s.amenities.includes(amenityFilter);
      return matchRegion && matchType && matchAmenity;
    });
  }, [stays, regionFilter, typeFilter, amenityFilter]);

  const hasFilters = regionFilter !== 'all' || typeFilter !== 'All' || Boolean(amenityFilter);

  const resetFilters = () => {
    setRegionFilter('all');
    setTypeFilter('All');
    setAmenityFilter('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-slate-200 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Places to stay
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Explore a growing directory of hotels, resorts, lodges, guesthouses and camps across Malawi. These reference listings are sourced from public tourism directories; EXPLORE MW verification is shown separately, and bookings are handled directly by each provider.
          </p>
        </div>

        {/* Filters & View Toggle */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="stay-region" className="block text-xs font-medium text-[#555E5B]">
                Region
              </label>
              <select
                id="stay-region"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as RegionSlug | 'all')}
                className="mt-1 h-10 rounded-md border border-[#D4D8D3] bg-white px-3 text-sm text-[#171C1B] focus:border-primary focus:outline-none"
              >
                <option value="all">All regions</option>
                <option value="northern-region">Northern Region</option>
                <option value="central-region">Central Region</option>
                <option value="southern-region">Southern Region</option>
              </select>
            </div>

            <div>
              <label htmlFor="stay-type" className="block text-xs font-medium text-[#555E5B]">
                Type
              </label>
              <select
                id="stay-type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="mt-1 h-10 rounded-md border border-[#D4D8D3] bg-white px-3 text-sm text-[#171C1B] focus:border-primary focus:outline-none"
              >
                {STAY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="stay-amenity" className="block text-xs font-medium text-[#555E5B]">
                Confirmed amenity
              </label>
              <select
                id="stay-amenity"
                value={amenityFilter}
                onChange={(e) => setAmenityFilter(e.target.value)}
                className="mt-1 h-10 rounded-md border border-[#D4D8D3] bg-white px-3 text-sm text-[#171C1B] focus:border-primary focus:outline-none"
              >
                <option value="">Any amenity</option>
                {ALL_AMENITIES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-[#555E5B] hover:bg-[#F3F4F2] hover:text-[#171C1B]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 self-start rounded-lg bg-[#F3F4F2] p-1 md:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'list' ? 'bg-white text-[#171C1B] shadow-xs' : 'text-[#555E5B]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List view
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'map' ? 'bg-white text-[#171C1B] shadow-xs' : 'text-[#555E5B]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map view
            </button>
          </div>
        </div>

        {/* Results Count */}
        {!loading && stays.length > 0 && (
          <p className="text-xs text-[#555E5B] tabular-nums">
            Showing {filteredStays.length} of {stays.length} directory listings · Default sort:
            region, then name
          </p>
        )}

        {loading ? (
          <div className="rounded-xl border border-[#E4E5E2] bg-white p-10 text-center text-sm text-[#555E5B]">
            Loading approved accommodation listings…
          </div>
        ) : stays.length === 0 ? (
          <div className="rounded-xl border border-[#E4E5E2] bg-white p-12 text-center">
            <Building2 className="mx-auto h-8 w-8 text-primary/70" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-semibold text-[#171C1B]">
              No accommodation listings available yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#555E5B]">
              Publicly sourced accommodation references will appear here when available.
            </p>
          </div>
        ) : filteredStays.length === 0 ? (
          <div className="rounded-lg border border-[#E4E5E2] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#171C1B]">No listings match those filters.</p>
            <p className="mt-1 text-sm text-[#555E5B]">
              Reset filters to view all approved accommodation records.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Reset filters
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <MalawiMap
                title="Filtered accommodation areas"
                pins={filteredStays.map((s) => ({
                  id: s.id,
                  label: s.district,
                  sublabel: s.name,
                  x: s.mapX,
                  y: s.mapY,
                  kind: 'stay',
                  active: selectedStay?.id === s.id,
                }))}
                onSelectPin={(id) => {
                  const found = filteredStays.find((s) => s.id === id);
                  if (found) setSelectedStay(found);
                }}
              />
            </div>
            <div className="space-y-3 lg:col-span-7">
              {filteredStays.map((stay) => (
                <div
                  key={stay.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#E4E5E2] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-xs text-[#555E5B]">
                      {stay.district} · {stay.accommodationType} ·{' '}
                      {stay.premiumStatus === 'sponsored' ? 'Sponsored placement' : 'Free listing'} ·{' '}
                      {stay.verificationStatus === 'verified'
                        ? 'Verified'
                        : stay.verificationStatus === 'pending'
                        ? 'Verification pending'
                        : 'Unverified'}
                    </p>
                    <h3 className="mt-1 font-medium text-[#171C1B]">{stay.name}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStay(stay)}
                    className="whitespace-nowrap shrink-0 text-sm font-medium text-primary hover:text-primary-hover"
                  >
                    Inspect record
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredStays.map((stay) => {
              const isSaved = savedIds.has(stay.id);
              return (
                <article
                  key={stay.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-[#E4E5E2] bg-white transition-colors hover:border-slate-300"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                    {stay.galleryImages?.[0]?.url ? (
                      <img
                        src={stay.galleryImages[0].url}
                        alt={stay.galleryImages[0].alt || stay.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/5 text-primary">
                        <Building2 className="h-6 w-6" aria-hidden="true" />
                        <span className="text-[11px] font-medium">Photo not yet verified</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#555E5B]">
                    <span>{stay.district}</span>
                    <span aria-hidden="true">·</span>
                    <span>{stay.accommodationType}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        stay.premiumStatus === 'sponsored' ? 'font-medium text-[#78350F]' : ''
                      }
                    >
                      {stay.premiumStatus === 'sponsored' ? 'Sponsored placement' : 'Free listing'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        stay.verificationStatus === 'verified' ? 'font-medium text-[#1E5631]' : ''
                      }
                    >
                      {stay.verificationStatus === 'verified'
                        ? 'Verified'
                        : stay.verificationStatus === 'pending'
                        ? 'Verification pending'
                        : 'Unverified'}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-xl font-medium text-[#171C1B]">
                    {stay.name}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#555E5B]">
                    {stay.summary}
                  </p>

                  <p className="mt-3 text-xs text-[#555E5B]">
                    Amenities: {stay.amenities.join(' · ')}
                  </p>
                  <p className="mt-1 text-xs text-[#555E5B]">Price: {stay.priceDisplay}</p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEEEB] pt-4">
                    <div className="flex items-center gap-2">
                      {stay.providerWebsiteUrl ? (
                        <a
                          href={stay.providerWebsiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-white hover:bg-primary-hover"
                        >
                          Provider website
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-500" title="A verified provider website has not been found yet">
                          Website unavailable
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedStay(stay)}
                        className="rounded-md border border-[#D4D8D3] px-3 py-2 text-xs font-medium text-[#171C1B] hover:bg-[#F3F4F2]"
                      >
                        Details
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSave({
                            itemType: 'accommodation',
                            refId: stay.id,
                            title: stay.name,
                            subtitle: `${stay.district} · ${stay.accommodationType}`,
                            regionName: stay.regionName,
                          })
                        }
                        aria-label={isSaved ? 'Remove from saved places' : 'Save place'}
                        className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#555E5B] hover:bg-[#F3F4F2] hover:text-[#171C1B]"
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
                            itemType: 'accommodation',
                            refId: stay.id,
                            title: stay.name,
                            locationLabel: `${stay.district}, ${stay.regionName}`,
                            mapX: stay.mapX,
                            mapY: stay.mapY,
                          })
                        }
                        aria-label="Add to trip"
                        className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#555E5B] hover:bg-[#F3F4F2] hover:text-[#171C1B]"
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

        {/* Detail Modal */}
        {selectedStay && createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4"
            onClick={() => setSelectedStay(null)}
          >
            <div
              className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#555E5B]">
                    {selectedStay.district}, {selectedStay.regionName}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-medium text-[#171C1B]">
                    {selectedStay.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStay(null)}
                  aria-label="Close"
                  className="rounded-md p-2 text-[#555E5B] hover:bg-[#F3F4F2]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:grid-rows-2">
                {selectedStay.galleryImages?.[0] ? (
                  <a href={selectedStay.galleryImages[0].url} target="_blank" rel="noreferrer" className="group relative col-span-2 row-span-2 min-h-52 overflow-hidden rounded-lg bg-slate-100 sm:min-h-80">
                    <img src={selectedStay.galleryImages[0].url} alt={selectedStay.galleryImages[0].alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  </a>
                ) : (
                  <div className="col-span-2 row-span-2 flex min-h-52 flex-col items-center justify-center gap-2 rounded-lg bg-slate-100 text-slate-500 sm:min-h-80">
                    <ImageOff className="h-7 w-7" />
                    <span className="text-xs">No verified property photo yet</span>
                  </div>
                )}
                {[1, 2].map((index) => {
                  const photo = selectedStay.galleryImages?.[index];
                  return photo ? (
                    <a key={index} href={photo.url} target="_blank" rel="noreferrer" className="group relative min-h-24 overflow-hidden rounded-lg bg-slate-100 sm:min-h-0">
                      <img src={photo.url} alt={photo.alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    </a>
                  ) : (
                    <div key={index} className="flex min-h-24 items-center justify-center rounded-lg bg-slate-100 text-slate-400 sm:min-h-0">
                      <ImageOff className="h-5 w-5" />
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-[10px] text-slate-500">
                {selectedStay.galleryImages?.length ? 'Property photos from the provider’s official website.' : 'Property photography is awaiting verification. No unrelated or generated photos are shown.'}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#252B29]">
                {selectedStay.description}
              </p>

              <dl className="mt-5 divide-y divide-[#ECEEEB] border-y border-[#E4E5E2] text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#555E5B]">Listing status</dt>
                  <dd className="font-medium text-[#171C1B]">{selectedStay.listingStatus}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#555E5B]">Verification status</dt>
                  <dd className="font-medium text-[#171C1B]">{selectedStay.verificationStatus}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#555E5B]">Commercial placement</dt>
                  <dd className="font-medium text-[#171C1B]">
                    {selectedStay.premiumStatus === 'sponsored'
                      ? 'Sponsored'
                      : 'Free basic listing'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#555E5B]">Price</dt>
                  <dd className="text-right text-[#555E5B]">{selectedStay.priceDisplay}</dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-[#555E5B]">
                {selectedStay.contactNote}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {selectedStay.providerWebsiteUrl && (
                  <a href={selectedStay.providerWebsiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover">
                    Visit provider website <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {selectedStay.sourceUrl && (
                  <a href={selectedStay.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:underline">
                    Directory source <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onAddToTrip({
                      itemType: 'accommodation',
                      refId: selectedStay.id,
                      title: selectedStay.name,
                      locationLabel: `${selectedStay.district}, ${selectedStay.regionName}`,
                      mapX: selectedStay.mapX,
                      mapY: selectedStay.mapY,
                    });
                    setSelectedStay(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  <Plus className="h-4 w-4" />
                  Add to trip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedStay.providerWebsiteUrl) window.open(selectedStay.providerWebsiteUrl, '_blank', 'noopener,noreferrer');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D8D3] px-4 py-2 text-sm font-medium text-[#171C1B] hover:bg-[#F3F4F2]"
                >
                  Visit provider website
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* External Booking Boundary Notice Modal */}
        {externalNotice && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
            onClick={() => setExternalNotice(null)}
          >
            <div
              className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-xl font-medium text-[#171C1B]">
                External booking provider boundary
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#555E5B]">
                Per Decision D-003, EXPLORE MW connects travellers directly to the external
                provider (<strong className="font-medium text-[#171C1B]">{externalNotice.name}</strong>
                ). An outbound click or enquiry is never a confirmed reservation or guarantee of
                availability.
              </p>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setExternalNotice(null)}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  Understood
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
