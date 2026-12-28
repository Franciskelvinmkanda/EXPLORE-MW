import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Landmark,
  Mountain,
  Mouse,
  PawPrint,
  Users,
  Waves,
} from 'lucide-react';
import {
  getActiveStageFromProgress,
  MAP_CAMERA_STAGES,
  type MapStageId,
} from '../data/malawiGeography';
import {
  CATEGORY_META,
  type ApiDestinationDTO,
  type DestinationCategory,
} from '../services/destinationsApi';
import { MalawiMap3D } from './MalawiMap3D';
import type { AppRoute } from './Header';

interface MapHomeExperienceProps {
  destinations: ApiDestinationDTO[];
  loading: boolean;
  dataSource: 'live-api' | 'reference-fallback';
  pagesFetched: number;
  activeCategory: DestinationCategory | 'all';
  onChangeCategory: (category: DestinationCategory | 'all') => void;
  selectedDestination: ApiDestinationDTO | null;
  onSelectDestination: (dest: ApiDestinationDTO | null) => void;
  onExploreDestination: (dest: ApiDestinationDTO) => void;
  onNavigate: (route: AppRoute) => void;
}

const REGION_COPY: Record<
  Exclude<MapStageId, 'overview'>,
  { title: string; subtitle: string; summary: string; anchorProgress: number }
> = {
  north: {
    title: 'Northern Region',
    subtitle: 'High plateaus, escarpment missions, and clear northern bays',
    summary:
      'From the rolling montane grasslands of Nyika Plateau down to Nkhata Bay and Likoma Island, the North pairs dramatic altitude with quiet lakeshore coves.',
    anchorProgress: 0.32,
  },
  central: {
    title: 'Central Region',
    subtitle: 'Capital crossroads, UNESCO rock art, and ancient woodlands',
    summary:
      'Spanning Lilongwe, Senga Bay, Nkhotakota Wildlife Reserve, and Dedza’s granite hills, Central Malawi links urban access with cultural heritage.',
    anchorProgress: 0.64,
  },
  south: {
    title: 'Southern Region',
    subtitle: 'Granite massifs, river safaris, and the southern lakeshore',
    summary:
      'Explore Cape Maclear, Nankoma Island, the Shire River floodplains of Liwonde, Zomba Plateau, and the towering cliffs of Mount Mulanje.',
    anchorProgress: 0.96,
  },
};

const CATEGORY_ORDER: DestinationCategory[] = [
  'wildlife',
  'lakeshore',
  'mountains',
  'heritage',
  'culture',
];

function CategoryIcon({ cat }: { cat: DestinationCategory }) {
  switch (cat) {
    case 'wildlife':
      return <PawPrint className="h-4 w-4" />;
    case 'lakeshore':
      return <Waves className="h-4 w-4" />;
    case 'mountains':
      return <Mountain className="h-4 w-4" />;
    case 'heritage':
      return <Landmark className="h-4 w-4" />;
    case 'culture':
      return <Users className="h-4 w-4" />;
  }
}

export function MapHomeExperience({
  destinations,
  activeCategory,
  onChangeCategory,
  selectedDestination,
  onSelectDestination,
  onExploreDestination,
  onNavigate,
}: MapHomeExperienceProps) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [legendOpen, setLegendOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
      const progressed = Math.max(0, Math.min(1, -rect.top / maxScroll));
      setScrollProgress(progressed);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeStage = useMemo(
    () => getActiveStageFromProgress(scrollProgress),
    [scrollProgress]
  );

  const regionStats = useMemo(() => {
    const regionSlug = activeStage.regionSlug;
    if (regionSlug === 'all') {
      const verified = destinations.filter((d) => d.location.coordinates_verified).length;
      return {
        verified,
        unverified: destinations.length - verified,
        featured: [],
      };
    }

    const inRegion = destinations.filter((d) => d.region.slug === regionSlug);
    const verifiedItems = inRegion.filter(
      (d) =>
        d.location.coordinates_verified &&
        (activeCategory === 'all' || d.destination_type === activeCategory)
    );
    return {
      verified: inRegion.filter((d) => d.location.coordinates_verified).length,
      unverified: inRegion.filter((d) => !d.location.coordinates_verified).length,
      featured: verifiedItems,
    };
  }, [destinations, activeStage.regionSlug, activeCategory]);

  const jumpToStage = (stageId: MapStageId) => {
    const runway = runwayRef.current;
    if (!runway) return;
    const targetProgress =
      stageId === 'overview'
        ? 0
        : stageId === 'north'
        ? 0.32
        : stageId === 'central'
        ? 0.64
        : 0.96;

    const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: runway.offsetTop + targetProgress * maxScroll,
      behavior: 'smooth',
    });
  };

  const isOverview = activeStage.id === 'overview';
  const activeRegionCopy =
    activeStage.id !== 'overview' ? REGION_COPY[activeStage.id] : null;

  return (
    <div id="map-experience-runway" ref={runwayRef} className="relative h-[410vh] w-full bg-primary-deep">
      {/* Continuous full-viewport sticky 3D map canvas */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <MalawiMap3D
          destinations={destinations}
          scrollProgress={scrollProgress}
          activeStageId={activeStage.id}
          activeCategory={activeCategory}
          selectedDestination={selectedDestination}
          onSelectDestination={onSelectDestination}
          onExploreDestination={onExploreDestination}
          onJumpToStage={jumpToStage}
        />

        {/* Subtle atmospheric scrim: wide left on desktop, light top on mobile so 3D map stays vibrant & unobstructed */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-full max-w-xl md:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(0, 43, 92, 0.82) 0%, rgba(0, 43, 92, 0.44) 55%, rgba(0, 43, 92, 0) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-44 md:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(0, 43, 92, 0.78) 0%, rgba(0, 43, 92, 0.34) 58%, rgba(0, 43, 92, 0) 100%)',
          }}
        />

        {/* Left Editorial Overlay: Seamlessly transitions from Hero -> North -> Central -> South */}
        <div className="pointer-events-none absolute inset-x-0 top-[70px] z-20 mx-auto flex max-w-[1440px] flex-col px-3.5 sm:px-6 md:top-24 lg:px-10">
          {isOverview ? (
            <div className="pointer-events-auto max-w-[270px] sm:max-w-md md:pt-4 lg:pt-6">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-primary-on-dark uppercase sm:text-[11px] sm:tracking-[0.22em]">
                Discover · Explore · Experience
              </p>
              <h1 className="font-display mt-1 text-3xl font-extrabold leading-[0.98] tracking-tight text-white sm:mt-2.5 sm:text-6xl lg:text-[68px]">
                Explore{' '}
                <span className="text-primary-on-dark sm:block">Malawi</span>
              </h1>
              <p className="mt-1.5 hidden max-w-sm text-sm leading-relaxed text-white sm:mt-4 sm:block sm:text-base">
                From the shores of Lake Malawi to majestic mountains, discover the beauty of
                Malawi through an interactive geographical journey.
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
                <button
                  type="button"
                  onClick={() => jumpToStage('north')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-primary shadow-lg transition-colors hover:bg-primary-soft sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  Start Exploring
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('destinations')}
                  className="inline-flex items-center gap-1 rounded-full border border-white/30 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/12 sm:gap-1.5 sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  All Destinations
                </button>
              </div>
            </div>
          ) : (
            activeRegionCopy && (() => {
              const regionStages = MAP_CAMERA_STAGES.filter((s) => s.id !== 'overview');
              const activeIdx = Math.max(
                0,
                regionStages.findIndex((s) => s.id === activeStage.id)
              );
              const fillPercent = (activeIdx / Math.max(1, regionStages.length - 1)) * 100;

              return (
                <>
                  {/* Dedicated Compact Mobile Regional Journey Bar (< md or short landscape phone) — never covers the 3D map */}
                  <div
                    className="pointer-events-auto w-full rounded-xl border border-white/18 px-3 py-2 text-white shadow-xl md:hidden [@media(max-height:500px)]:block"
                    style={{ backgroundColor: 'rgba(0, 43, 92, 0.9)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {/* Compact 3-stage connected indicator */}
                      <div
                        aria-label="Regional journey progress"
                        className="relative flex flex-1 items-center justify-between pr-2"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-2 right-4 top-1/2 h-[2px] -translate-y-1/2 bg-white/25"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute left-2 top-1/2 h-[2px] -translate-y-1/2 bg-primary transition-all duration-300"
                          style={{
                            width: `calc(${fillPercent}% - ${fillPercent > 0 ? 16 : 0}px)`,
                          }}
                        />
                        {regionStages.map((stage, idx) => {
                          const isActive = idx === activeIdx;
                          const isComplete = idx < activeIdx;
                          const shortName =
                            stage.id === 'north'
                              ? 'North'
                              : stage.id === 'central'
                              ? 'Central'
                              : 'South';
                          return (
                            <button
                              key={stage.id}
                              type="button"
                              onClick={() => jumpToStage(stage.id)}
                              aria-current={isActive ? 'step' : undefined}
                              className="relative z-10 inline-flex items-center gap-1 rounded-full bg-primary-deep/90 px-1.5 py-0.5 text-[10px] font-semibold focus-visible:outline-none"
                            >
                              <span
                                className={`flex h-4 w-4 items-center justify-center rounded-full border text-[9px] font-bold transition-colors ${
                                  isActive
                                    ? 'border-white bg-primary text-white shadow-[0_0_0_2px_rgba(0,123,255,0.4)]'
                                    : isComplete
                                    ? 'border-primary-on-dark bg-primary text-white'
                                    : 'border-white/40 bg-primary-deep text-white/65'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className={isActive ? 'text-white' : 'text-white/65'}>
                                {shortName}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          jumpToStage(
                            activeStage.id === 'north'
                              ? 'central'
                              : activeStage.id === 'central'
                              ? 'south'
                              : 'overview'
                          )
                        }
                        className="shrink-0 rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/20"
                      >
                        {activeStage.id === 'south' ? 'Top ↑' : 'Next ↓'}
                      </button>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-white/12 pt-1.5">
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-sm font-bold leading-tight text-white">
                          {activeRegionCopy.title}
                        </h2>
                        <p className="truncate text-[11px] text-primary-on-dark">
                          {activeRegionCopy.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate('destinations')}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-white"
                      >
                        Directory
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Preserved Desktop Regional Card (md+ and tall enough height) */}
                  <div
                    className="pointer-events-auto hidden max-w-sm rounded-2xl border border-white/15 p-5 text-white shadow-2xl md:block [@media(max-height:500px)]:hidden"
                    style={{ backgroundColor: 'rgba(0, 43, 92, 0.88)' }}
                  >
                    {/* Integrated 3-Stage Regional Journey Progress Indicator */}
                    <div aria-label="Regional journey progress" className="mb-4">
                      <div className="relative flex items-center justify-between">
                        {/* Base track */}
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 top-1/2 h-[2px] -translate-y-1/2 bg-white/25"
                        />
                        {/* Animated progress line */}
                        <span
                          aria-hidden="true"
                          className="absolute left-3 top-1/2 h-[2px] -translate-y-1/2 bg-primary transition-all duration-300"
                          style={{
                            width: `calc(${fillPercent}% - ${fillPercent > 0 ? 12 : 0}px)`,
                          }}
                        />
                        {regionStages.map((stage, idx) => {
                          const isActive = idx === activeIdx;
                          const isComplete = idx < activeIdx;
                          const shortName =
                            stage.id === 'north'
                              ? 'North'
                              : stage.id === 'central'
                              ? 'Central'
                              : 'South';
                          return (
                            <button
                              key={stage.id}
                              type="button"
                              onClick={() => jumpToStage(stage.id)}
                              aria-current={isActive ? 'step' : undefined}
                              className="relative z-10 flex flex-col items-center gap-1 focus-visible:outline-none"
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border-2 text-[9px] font-bold transition-all ${
                                  isActive
                                    ? 'scale-110 border-white bg-primary text-white shadow-[0_0_0_3px_rgba(255,255,255,0.28)]'
                                    : isComplete
                                    ? 'border-white/80 bg-primary text-white'
                                    : 'border-white/45 bg-primary-deep text-white/60 hover:border-white/80'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span
                                className={`text-[10px] font-semibold tracking-wide transition-colors ${
                                  isActive ? 'text-white' : 'text-white/60'
                                }`}
                              >
                                {shortName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                      {activeRegionCopy.title}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-primary-on-dark">
                      {activeRegionCopy.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-200">
                      {activeRegionCopy.summary}
                    </p>

                    <p className="mt-3 border-t border-white/12 pt-3 text-xs font-medium text-white/85">
                      Featured places to explore
                    </p>

                    {/* Direct clickable destination pins list inside the region (desktop) */}
                    {regionStats.featured.length > 0 && (
                      <div className="mt-3 max-h-44 space-y-1 overflow-y-auto pr-1">
                        {regionStats.featured.map((dest) => {
                          const active = selectedDestination?.id === dest.id;
                          const catMeta = CATEGORY_META[dest.destination_type];
                          return (
                            <button
                              key={dest.id}
                              type="button"
                              onClick={() => onSelectDestination(dest)}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                                active
                                  ? 'bg-primary text-white ring-1 ring-white/40'
                                  : 'text-slate-100 hover:bg-white/12'
                              }`}
                            >
                              <span className="flex items-center gap-2 truncate font-medium">
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full ring-1 ring-white/70"
                                  style={{ backgroundColor: catMeta.pinColor }}
                                  aria-hidden="true"
                                />
                                {dest.name}
                              </span>
                              <span className={active ? 'text-white/90' : 'text-primary-on-dark'}>
                                {catMeta.shortLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-white/12 pt-3">
                      <button
                        type="button"
                        onClick={() => onNavigate('destinations')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-on-dark hover:text-white"
                      >
                        Explore directory
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          jumpToStage(
                            activeStage.id === 'north'
                              ? 'central'
                              : activeStage.id === 'central'
                              ? 'south'
                              : 'overview'
                          )
                        }
                        className="text-xs font-medium text-white/85 hover:text-white"
                      >
                        {activeStage.id === 'south' ? 'Back to top ↑' : 'Next region ↓'}
                      </button>
                    </div>
                  </div>
                </>
              );
            })()
          )}

          {/* Compact Connected Mobile Regional Progress Strip (shown in Overview before card opens) */}
          {isOverview && (
            <nav
              aria-label="Mobile regional navigation"
              className="pointer-events-auto mt-2.5 flex items-center gap-1.5 md:hidden"
            >
              {MAP_CAMERA_STAGES.filter((s) => s.id !== 'overview').map((stage, idx, arr) => {
                const shortLabel =
                  stage.id === 'north' ? 'North' : stage.id === 'central' ? 'Central' : 'South';
                return (
                  <div key={stage.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => jumpToStage(stage.id)}
                      className="flex items-center gap-1.5 rounded-full border border-white/25 bg-primary-deep/80 px-2.5 py-1 text-[11px] font-semibold text-white/90 transition-colors hover:bg-primary"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white/70" aria-hidden="true" />
                      {shortLabel}
                    </button>
                    {idx < arr.length - 1 && (
                      <span aria-hidden="true" className="h-[1.5px] w-2 bg-white/30" />
                    )}
                  </div>
                );
              })}
            </nav>
          )}

          {/* Vertical Region Progress Rail (Desktop — Connected 3-Stage Storytelling Rail) */}
          <nav
            aria-label="Regional scroll progress"
            className="pointer-events-auto mt-6 hidden flex-col md:flex"
          >
            {isOverview &&
              MAP_CAMERA_STAGES.filter((s) => s.id !== 'overview').map((stage, i, arr) => {
                const isCurrent = activeStage.id === stage.id;
                return (
                  <div key={stage.id} className="relative flex items-start gap-3">
                    {i < arr.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[9px] top-6 h-6 w-[1.5px] bg-white/30"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => jumpToStage(stage.id)}
                      className="group flex h-9 items-center gap-3 text-left focus-visible:outline-none"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                          isCurrent
                            ? 'border-white bg-primary shadow-[0_0_0_4px_rgba(0,123,255,0.4)]'
                            : 'border-white/55 bg-primary-deep/70 group-hover:border-white group-hover:bg-primary'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isCurrent ? 'bg-white' : 'bg-white/65'
                          }`}
                        />
                      </span>
                      <span
                        className={`text-xs font-semibold transition-colors ${
                          isCurrent ? 'text-white' : 'text-white/80 group-hover:text-white'
                        }`}
                      >
                        {stage.label}
                      </span>
                    </button>
                  </div>
                );
              })}
          </nav>
        </div>

        {/* Bottom Interactive Category Strip & Compact Category Pin Legend */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[1440px] px-3 pb-3 sm:px-6 sm:pb-4 lg:px-10">
          {/* Desktop Scroll Hint + Inline Category Pin Legend */}
          <div className="mb-2 flex items-end justify-between gap-3">
            {/* Mobile Collapsible Legend Trigger */}
            <div className="pointer-events-auto relative md:hidden">
              {legendOpen && (
                <div
                  role="region"
                  aria-label="Map pin category legend"
                  className="mb-1.5 w-44 rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-xl"
                >
                  <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                    Pin legend
                  </p>
                  <div className="flex flex-col gap-1">
                    {CATEGORY_ORDER.map((cat) => {
                      const meta = CATEGORY_META[cat];
                      const isSelected = activeCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => onChangeCategory(isSelected ? 'all' : cat)}
                          className={`flex items-center gap-2 rounded-md px-1.5 py-1 text-left text-[11px] font-medium transition-colors ${
                            isSelected
                              ? 'bg-primary-soft text-primary font-semibold'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-white shadow-xs"
                            style={{ backgroundColor: meta.pinColor }}
                            aria-hidden="true"
                          />
                          <span>{meta.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => setLegendOpen((open) => !open)}
                aria-expanded={legendOpen}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-primary shadow-md"
              >
                <span className="flex items-center -space-x-1" aria-hidden="true">
                  {CATEGORY_ORDER.slice(0, 3).map((cat) => (
                    <span
                      key={cat}
                      className="h-2 w-2 rounded-full border border-white"
                      style={{ backgroundColor: CATEGORY_META[cat].pinColor }}
                    />
                  ))}
                </span>
                <span>Legend</span>
                {legendOpen ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronUp className="h-3 w-3" />
                )}
              </button>
            </div>

            {/* Subtle Desktop Scroll Prompt */}
            {isOverview ? (
              <div className="hidden flex-1 flex-col items-center text-white/85 md:flex">
                <Mouse className="h-4 w-4" />
                <span className="mt-1 text-[11px] font-medium tracking-wide">Scroll to explore</span>
                <ArrowDown className="mt-0.5 h-3.5 w-3.5" />
              </div>
            ) : (
              <div className="hidden flex-1 md:block" />
            )}

            {/* Desktop Compact Category Pin Legend */}
            <div
              role="region"
              aria-label="Map pin category legend"
              className="pointer-events-auto hidden items-center gap-1 rounded-full border border-slate-200/90 bg-white/95 px-2.5 py-1.5 shadow-lg md:flex"
            >
              {CATEGORY_ORDER.map((cat) => {
                const meta = CATEGORY_META[cat];
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onChangeCategory(isSelected ? 'all' : cat)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? 'bg-primary text-white'
                        : 'text-slate-700 hover:bg-primary-soft hover:text-primary'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        isSelected ? 'ring-1 ring-white' : 'border border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: meta.pinColor }}
                      aria-hidden="true"
                    />
                    <span>{meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pointer-events-auto flex items-stretch gap-2 overflow-x-auto pb-0.5 no-scrollbar sm:gap-2.5 sm:pb-1">
            {CATEGORY_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onChangeCategory(isSelected ? 'all' : cat)}
                  className={`group relative h-14 min-w-[116px] flex-1 overflow-hidden rounded-xl border text-left transition-transform duration-200 hover:-translate-y-0.5 sm:h-24 sm:min-w-[148px] ${
                    isSelected
                      ? 'border-white ring-2 ring-primary'
                      : 'border-white/25 hover:border-white/60'
                  }`}
                >
                  <img
                    src={meta.image}
                    alt={`${meta.shortLabel} in Malawi`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: isSelected
                        ? `linear-gradient(to top, ${meta.accentHex}E6 0%, rgba(0,0,0,0.2) 100%)`
                        : 'linear-gradient(to top, rgba(0, 43, 92, 0.88) 0%, rgba(0, 43, 92, 0.18) 100%)',
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-2.5 pb-1.5 text-white sm:px-3 sm:pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <CategoryIcon cat={cat} />
                      <span className="font-display text-xs font-bold sm:text-sm">
                        {meta.shortLabel}
                      </span>
                    </div>
                    <ArrowRight className="hidden h-3.5 w-3.5 opacity-80 transition-transform group-hover:translate-x-0.5 sm:block" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
