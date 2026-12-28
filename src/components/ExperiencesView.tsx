import { Bookmark, BookmarkCheck, Compass, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ExperienceRecord, RegionSlug, SaveableItemType } from '../types';

interface ExperiencesViewProps {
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
  }) => void;
}

const EXP_TYPES = [
  'All',
  'Hiking & Trekking',
  'Water & Lake',
  'Wildlife & River',
  'Culture & Heritage',
];

export function ExperiencesView({ savedIds, onToggleSave, onAddToTrip }: ExperiencesViewProps) {
  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [regionFilter, setRegionFilter] = useState<RegionSlug | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
    if (!baseUrl || !baseUrl.startsWith('http')) {
      setExperiences([]);
      return;
    }

    let active = true;
    setLoading(true);
    fetch(`${baseUrl.replace(/\/$/, '')}/experiences/`, {
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const rows = Array.isArray(data) ? data : Array.isArray(data.results) ? data.results : [];
        setExperiences(rows as ExperienceRecord[]);
      })
      .catch(() => {
        if (active) setExperiences([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return experiences.filter((e) => {
      const matchRegion = regionFilter === 'all' || e.regionSlug === regionFilter;
      const matchType = typeFilter === 'All' || e.experienceType === typeFilter;
      return matchRegion && matchType;
    });
  }, [experiences, regionFilter, typeFilter]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Experiences and activities
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Every experience in the approved schema links directly to a tourism business listing so
            travellers always reach a real provider. Safety notes and durations stay marked pending
            verification until source-checked.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="exp-region" className="block text-xs font-medium text-slate-600">
              Region
            </label>
            <select
              id="exp-region"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as RegionSlug | 'all')}
              className="mt-1 h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-primary"
            >
              <option value="all">All regions</option>
              <option value="northern-region">Northern Region</option>
              <option value="central-region">Central Region</option>
              <option value="southern-region">Southern Region</option>
            </select>
          </div>
          <div>
            <label htmlFor="exp-type" className="block text-xs font-medium text-slate-600">
              Category
            </label>
            <select
              id="exp-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="mt-1 h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-primary"
            >
              {EXP_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          {(regionFilter !== 'all' || typeFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setRegionFilter('all');
                setTypeFilter('All');
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-slate-600 hover:bg-slate-200/70"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            Loading approved experiences…
          </div>
        ) : experiences.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <Compass className="mx-auto h-8 w-8 text-primary/70" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-semibold text-slate-900">
              No experiences available yet
            </h2>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No experiences match those filters.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((exp) => {
              const isSaved = savedIds.has(exp.id);
              return (
                <article
                  key={exp.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"
                >
                  <p className="text-xs text-slate-500">
                    {exp.district} · {exp.experienceType} ·{' '}
                    {exp.verificationStatus === 'verified'
                      ? 'Verified'
                      : exp.verificationStatus === 'pending'
                      ? 'Verification pending'
                      : 'Unverified'}
                  </p>
                  <h2 className="font-display mt-1.5 text-xl font-bold text-primary">{exp.name}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{exp.summary}</p>

                  <dl className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div>
                      <span className="font-semibold text-primary">Provider:</span>{' '}
                      {exp.providerName}
                    </div>
                    <div>
                      <span className="font-semibold text-primary">Duration:</span>{' '}
                      {exp.durationNote}
                    </div>
                    <div>
                      <span className="font-semibold text-primary">Safety note:</span>{' '}
                      {exp.safetyNote}
                    </div>
                  </dl>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        onAddToTrip({
                          itemType: 'experience',
                          refId: exp.id,
                          title: exp.name,
                          locationLabel: `${exp.district}, ${exp.regionName}`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add to trip
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleSave({
                          itemType: 'experience',
                          refId: exp.id,
                          title: exp.name,
                          subtitle: `${exp.district} · ${exp.experienceType}`,
                          regionName: exp.regionName,
                        })
                      }
                      aria-label={isSaved ? 'Remove saved experience' : 'Save experience'}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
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
