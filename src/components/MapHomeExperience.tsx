import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
  Landmark,
  MapPin,
  Mountain,
  Mouse,
  Navigation,
  PawPrint,
  Users,
  Waves,
} from 'lucide-react';
import {
  getActiveStageFromProgress,
  interpolateTerrainCamera,
  MAP_CAMERA_STAGES,
  type MapStageId,
} from '../data/malawiGeography';
import {
  CATEGORY_META,
  type ApiDestinationDTO,
  type DestinationCategory,
} from '../services/destinationsApi';
import { MalawiMap3D } from './MalawiMap3D';
import type { AccommodationRecord } from '../types';
import type { AppRoute } from './Header';

interface MapHomeExperienceProps {
  destinations: ApiDestinationDTO[];
  accommodations: AccommodationRecord[];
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
  'accommodation',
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
    case 'accommodation':
      return <Building2 className="h-4 w-4" />;
  }
}

export function MapHomeExperience({
  destinations,
  accommodations,
  activeCategory,
  onChangeCategory,
  selectedDestination,
  onSelectDestination,
  onExploreDestination,
  onNavigate,
}: MapHomeExperienceProps) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);
  const isFlightRef = useRef(false);
  const flightCameraRef = useRef<{ focusU: number; focusV: number; scale: number } | null>(null);
  const flightRafRef = useRef<number | null>(null);
  const runwayMetricsRef = useRef({ top: 0, maxScroll: 1 });
  const [activeStageId, setActiveStageId] = useState<MapStageId>('overview');
  const activeStageIdRef = useRef<MapStageId>('overview');
  const [legendOpen, setLegendOpen] = useState(false);

  const cancelFlight = () => {
    if (flightRafRef.current !== null) {
      cancelAnimationFrame(flightRafRef.current);
      flightRafRef.current = null;
    }
    isFlightRef.current = false;
    flightCameraRef.current = null;
  };

  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    const measure = () => {
      const rect = runway.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const vh = stickyRef.current?.clientHeight || window.innerHeight;
      const maxScroll = Math.max(1, runway.offsetHeight - vh);
      runwayMetricsRef.current = { top, maxScroll };
    };

    const onScroll = () => {
      // Ignore synthetic scroll updates emitted by an active button camera flight
      if (isFlightRef.current) return;
      const { top, maxScroll } = runwayMetricsRef.current;
      const progressed = Math.max(0, Math.min(1, (window.scrollY - top) / maxScroll));
      scrollProgressRef.current = progressed;
      const nextStageId = getActiveStageFromProgress(progressed).id;
      if (nextStageId !== activeStageIdRef.current) {
        activeStageIdRef.current = nextStageId;
        setActiveStageId(nextStageId);
      }
    };

    // Immediately yield to manual user input so flights never fight scrolling or touch gestures
    const onUserInterrupt = () => {
      if (isFlightRef.current) cancelFlight();
    };

    measure();
    onScroll();

    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(runway);
    if (stickyRef.current) ro.observe(stickyRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onUserInterrupt, { passive: true });
    window.addEventListener('touchstart', onUserInterrupt, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      cancelFlight();
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onUserInterrupt);
      window.removeEventListener('touchstart', onUserInterrupt);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const activeStage = useMemo(
    () => MAP_CAMERA_STAGES.find((s) => s.id === activeStageId) ?? MAP_CAMERA_STAGES[0],
    [activeStageId]
  );

  // Group stays by their linked destination area. The pin marks the destination area,
  // not an independently verified property entrance or exact building coordinate.
  const accommodationAreaPins = useMemo<ApiDestinationDTO[]>(() => {
    const groups = new Map<string, AccommodationRecord[]>();
    for (const stay of accommodations) {
      const current = groups.get(stay.destinationSlug) ?? [];
      current.push(stay);
      groups.set(stay.destinationSlug, current);
    }
    return Array.from(groups.entries()).flatMap(([destinationSlug, stays]) => {
      const destination = destinations.find((item) => item.slug === destinationSlug);
      if (
        !destination?.location.coordinates_verified ||
        typeof destination.location.latitude !== 'number' ||
        typeof destination.location.longitude !== 'number'
      ) return [];
      return [{
        id: `accommodation-area-${destinationSlug}`,
        slug: `accommodation-${destinationSlug}`,
        name: `${stays.length} stays near ${destination.name}`,
        summary: `${stays.length} accommodation listings are associated with this destination area. Individual property coordinates have not been independently verified.`,
        description: `Accommodation area for ${destination.name}.`,
        destination_type: 'accommodation',
        region: destination.region,
        district: destination.district,
        location: destination.location,
        images: [],
        practical_information: 'Open Accommodation to review listings and contact providers directly.',
        source_name: 'EXPLORE MW accommodation directory',
        updated_at: new Date().toISOString(),
        is_reference_fallback: true,
      }];
    });
  }, [accommodations, destinations]);

  const mapDestinations = useMemo(
    () => activeCategory === 'accommodation'
      ? accommodationAreaPins
      : activeCategory === 'all'
        ? [...destinations, ...accommodationAreaPins]
        : destinations,
    [activeCategory, accommodationAreaPins, destinations]
  );

  const regionStats = useMemo(() => {
    const regionSlug = activeStage.regionSlug;
    if (regionSlug === 'all') {
      const verified = mapDestinations.filter((d) => d.location.coordinates_verified).length;
      return { verified, unverified: mapDestinations.length - verified, featured: [] };
    }

    const inRegion = mapDestinations.filter((d) => d.region.slug === regionSlug);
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
  }, [mapDestinations, activeStage.regionSlug, activeCategory]);

  // Unified, interruptible ease-in-out cartographic camera flight between regions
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

    const startProgress = scrollProgressRef.current;
    const distance = Math.abs(targetProgress - startProgress);

    // Gracefully skip redundant animation when already settled on the requested region
    if (distance < 0.004 && !isFlightRef.current) {
      if (activeStageIdRef.current !== stageId) {
        activeStageIdRef.current = stageId;
        setActiveStageId(stageId);
      }
      return;
    }

    // Start direct camera flight from exact current camera state (even if interrupting mid-flight!)
    const startCam = flightCameraRef.current
      ? { ...flightCameraRef.current }
      : interpolateTerrainCamera(startProgress);
    const endCam = interpolateTerrainCamera(targetProgress);

    // Cancel any ongoing flight and smoothly redirect from the exact current position
    cancelFlight();
    isFlightRef.current = true;
    flightCameraRef.current = { ...startCam };

    // Switch regional UI directly to target so intermediate regions never flash mid-flight
    if (activeStageIdRef.current !== stageId) {
      activeStageIdRef.current = stageId;
      setActiveStageId(stageId);
    }

    const durationMs = Math.max(540, Math.min(920, 480 + distance * 460));
    const startTime = performance.now();
    const { top, maxScroll } = runwayMetricsRef.current;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const step = (now: number) => {
      const rawT = Math.max(0, Math.min(1, (now - startTime) / durationMs));
      const easedT = easeInOutCubic(rawT);
      const nextProgress = startProgress + (targetProgress - startProgress) * easedT;

      flightCameraRef.current = {
        focusU: startCam.focusU + (endCam.focusU - startCam.focusU) * easedT,
        focusV: startCam.focusV + (endCam.focusV - startCam.focusV) * easedT,
        scale: startCam.scale + (endCam.scale - startCam.scale) * easedT,
      };
      scrollProgressRef.current = nextProgress;
      window.scrollTo({
        top: top + nextProgress * maxScroll,
        behavior: 'instant' as ScrollBehavior,
      });

      if (rawT < 1) {
        flightRafRef.current = requestAnimationFrame(step);
      } else {
        scrollProgressRef.current = targetProgress;
        window.scrollTo({
          top: top + targetProgress * maxScroll,
          behavior: 'instant' as ScrollBehavior,
        });
        flightRafRef.current = null;
        isFlightRef.current = false;
        flightCameraRef.current = null;
      }
    };

    flightRafRef.current = requestAnimationFrame(step);
  };

  const isOverview = activeStage.id === 'overview';
  const activeRegionCopy =
    activeStage.id !== 'overview' ? REGION_COPY[activeStage.id] : null;

  return (
    <div id="map-experience-runway" ref={runwayRef} className="relative h-[410vh] w-full bg-primary-deep">
      {/* Continuous full-viewport sticky 3D map canvas */}
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden transform-gpu"
      >
        <MalawiMap3D
          destinations={mapDestinations}
          scrollProgressRef={scrollProgressRef}
          isFlightRef={isFlightRef}
          flightCameraRef={flightCameraRef}
          activeStageId={activeStage.id}
          activeCategory={activeCategory}
          selectedDestination={selectedDestination}
          onSelectDestination={onSelectDestination}
          onExploreDestination={(dest) => {
            if (dest.destination_type === 'accommodation') onNavigate('stays');
            else onExploreDestination(dest);
          }}
          onJumpToStage={jumpToStage}
        />

        {/* Subtle atmospheric scrim: wide left on desktop, light top on mobile so 3D map stays vibrant & unobstructed */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-full max-w-xl md:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(6, 27, 53, 0.18) 0%, rgba(6, 27, 53, 0.08) 48%, rgba(6, 27, 53, 0) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-44 md:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(6, 27, 53, 0.72) 0%, rgba(6, 27, 53, 0.28) 58%, rgba(6, 27, 53, 0) 100%)',
          }}
        />

        {/* Left Editorial Overlay: Seamlessly transitions from Hero -> North -> Central -> South */}
        <div className="pointer-events-none absolute inset-x-0 top-[62px] z-20 mx-auto flex max-w-[1440px] transform-gpu flex-col px-3 sm:px-6 md:top-24 lg:px-10">
          {isOverview ? (
            <div key="overview" className="anim-stage-in pointer-events-auto max-w-[calc(100%-54px)] sm:max-w-md md:pt-1">
              {/* Frameless floating title — zero shaded box hiding the map */}
              <div className="inline-block max-w-full">
                <p className="text-[8.5px] font-semibold tracking-[0.18em] text-white uppercase drop-shadow-[0_1px_6px_rgba(3,14,30,0.95)] sm:text-[10.5px] sm:tracking-[0.22em]">
                  Discover • Explore • Experience
                </p>
                <h1 className="font-display mt-0.5 text-[26px] font-extrabold leading-[1.04] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(3,14,30,0.92)] sm:mt-1 sm:text-4xl lg:text-[48px]">
                  Explore <span className="text-[#3BA0FF]">Malawi</span>
                </h1>
              </div>

              {/* Primary exploration pill row */}
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-4 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => jumpToStage('north')}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#168BFF] shadow-[0_6px_18px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <Navigation className="h-3 w-3 shrink-0 fill-[#168BFF]/15 sm:h-4 sm:w-4" aria-hidden="true" />
                  <span>Start Exploring</span>
                  <ArrowRight className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('destinations')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#4D78A6]/55 bg-[#082B50]/90 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.24)] backdrop-blur-sm transition-colors hover:border-[#168BFF]/75 hover:bg-[#082B50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <MapPin className="h-3 w-3 shrink-0 text-white/90 sm:h-4 sm:w-4" aria-hidden="true" />
                  <span>All Destinations</span>
                  <ChevronDown className="h-3 w-3 shrink-0 text-slate-300 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Regional filter pill row (mobile & desktop) */}
              <nav
                aria-label="Regional map navigation"
                className="pointer-events-auto mt-2 flex flex-wrap items-center gap-1.5 sm:mt-2.5 sm:gap-2"
              >
                {MAP_CAMERA_STAGES.filter((s) => s.id !== 'overview').map((stage) => {
                  const shortLabel =
                    stage.id === 'north' ? 'North' : stage.id === 'central' ? 'Central' : 'South';
                  const isActive = activeStage.id === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => jumpToStage(stage.id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF] sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-xs ${
                        isActive
                          ? 'border-[#5AB0FF] bg-[#168BFF] text-white shadow-[0_0_0_3px_rgba(22,139,255,0.28)]'
                          : 'border-[#4D78A6]/55 bg-[#061B35]/85 text-white/95 hover:border-[#168BFF]/75 hover:bg-[#082B50]'
                      }`}
                    >
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{shortLabel}</span>
                    </button>
                  );
                })}
              </nav>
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
                  {/* Dedicated Compact Mobile Regional Journey Bar (< md or short landscape phone) — lightweight, never shades or hides the map */}
                  <div
                    key={`mobile-${activeStage.id}`}
                    className="anim-stage-in pointer-events-auto w-full max-w-[calc(100%-52px)] rounded-full border border-white/20 bg-[#061B35]/58 px-2.5 py-1.5 text-white shadow-md backdrop-blur-sm md:hidden [@media(max-height:500px)]:block"
                  >
                    <div className="flex items-center justify-between gap-2">
                      {/* Compact region pills */}
                      <div
                        aria-label="Regional journey progress"
                        className="flex min-w-0 flex-1 items-center gap-1"
                      >
                        {regionStages.map((stage, idx) => {
                          const isActive = idx === activeIdx;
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
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors focus-visible:outline-none ${
                                isActive
                                  ? 'bg-[#168BFF] text-white'
                                  : 'text-white/80 hover:bg-white/15 hover:text-white'
                              }`}
                            >
                              {shortName}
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
                      <button
                        type="button"
                        onClick={() => onNavigate('destinations')}
                        aria-label={`Open ${activeRegionCopy.title} directory`}
                        className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#168BFF]"
                      >
                        List
                      </button>
                    </div>
                  </div>

                  {/* Preserved Desktop Regional Card (md+ and tall enough height) */}
                  <div
                    key={`desktop-${activeStage.id}`}
                    className="anim-stage-in pointer-events-auto hidden max-w-sm rounded-2xl border border-[#168BFF]/25 p-5 text-white shadow-2xl backdrop-blur-md md:block [@media(max-height:500px)]:hidden"
                    style={{ backgroundColor: 'rgba(6, 27, 53, 0.88)' }}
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
                          className="absolute inset-x-3 top-1/2 h-[2px] -translate-y-1/2 origin-left bg-primary transition-transform duration-300"
                          style={{
                            transform: `scaleX(${fillPercent / 100})`,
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

          {/* Spacer keeping overview layout clean without duplicate region rails */}
        </div>

        {/* Bottom Interactive Category Strip & Compact Category Pin Legend */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[1440px] transform-gpu px-3 pb-3 sm:px-6 sm:pb-4 lg:px-10">
          {/* Desktop Scroll Hint + Inline Category Pin Legend */}
          <div className="mb-2 flex items-end justify-between gap-3">
            {/* Mobile Collapsible Legend Trigger */}
            <div className="pointer-events-auto relative md:hidden">
              {legendOpen && (
                <div
                  role="region"
                  aria-label="Map pin category legend"
                  className="anim-panel-up mb-1.5 w-44 rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-xl"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/85 bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#168BFF] shadow-[0_6px_18px_rgba(6,27,53,0.28)] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF]"
              >
                <span className="flex items-center -space-x-1" aria-hidden="true">
                  {CATEGORY_ORDER.slice(0, 3).map((cat) => (
                    <span
                      key={cat}
                      className="h-2.5 w-2.5 rounded-full border border-white"
                      style={{ backgroundColor: CATEGORY_META[cat].pinColor }}
                    />
                  ))}
                </span>
                <span>Legend</span>
                {legendOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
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
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF] ${
                      isSelected
                        ? 'bg-[#168BFF] text-white'
                        : 'text-slate-700 hover:bg-[#EBF5FF] hover:text-[#168BFF]'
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
                      ? 'border-white ring-2 ring-[#168BFF]'
                      : 'border-[#4D78A6]/45 hover:border-[#168BFF]/70'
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
                        : 'linear-gradient(to top, rgba(6, 27, 53, 0.9) 0%, rgba(6, 27, 53, 0.16) 100%)',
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
