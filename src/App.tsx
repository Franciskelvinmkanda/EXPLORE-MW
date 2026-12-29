import { useEffect, useMemo, useState } from 'react';
import { CookieConsent } from './components/CookieConsent';
import { CorrectionModal } from './components/CorrectionModal';
import { DestinationDetailDrawer } from './components/DestinationDetailDrawer';
import { DestinationsView } from './components/DestinationsView';
import { DocsHubView } from './components/DocsHubView';
import { ExperiencesView } from './components/ExperiencesView';
import { Footer } from './components/Footer';
import { GuidesView } from './components/GuidesView';
import { Header, type AppRoute } from './components/Header';
import { LegalPageView } from './components/LegalPageView';
import { MapHomeExperience } from './components/MapHomeExperience';
import { REFERENCE_ACCOMMODATIONS } from './data/accommodations';
import { NearbyPlaces } from './components/NearbyPlaces';
import { SearchOverlay } from './components/SearchOverlay';
import { StaysView } from './components/StaysView';
import { TripPlannerView } from './components/TripPlannerView';
import type { MapStageId } from './data/malawiGeography';
import {
  acceptAllCookies,
  loadCookieConsent,
  rejectNonEssentialCookies,
  saveCookieConsent,
  type CookieConsentState,
} from './services/cookieConsent';
import {
  loadAllDestinations,
  type ApiDestinationDTO,
  type DestinationCategory,
} from './services/destinationsApi';
import type { CorrectionSubmission, SaveableItemType, TripPlan, SavedPlaceItem } from './types';

const STORAGE_SAVED = 'explore_mw_saved_v1';
const STORAGE_TRIP = 'explore_mw_trip_v1';

const DEFAULT_TRIP: TripPlan = {
  id: 'trip-default',
  title: 'My Malawi Journey',
  startDate: '',
  endDate: '',
  notes: '',
  dayCount: 3,
  items: [],
  updatedAt: new Date().toISOString(),
};

export function App() {
  const [route, setRoute] = useState<AppRoute>('explore');
  const [destinations, setDestinations] = useState<ApiDestinationDTO[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'live-api' | 'reference-fallback'>(
    'reference-fallback'
  );
  const [pagesFetched, setPagesFetched] = useState(0);

  const [activeCategory, setActiveCategory] = useState<DestinationCategory | 'all'>('all');
  const [selectedMapDest, setSelectedMapDest] = useState<ApiDestinationDTO | null>(null);
  const [detailDest, setDetailDest] = useState<ApiDestinationDTO | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [correctionTarget, setCorrectionTarget] = useState<{ title: string; type: string } | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [, setCorrections] = useState<CorrectionSubmission[]>([]);
  const [cookieConsent, setCookieConsent] = useState<CookieConsentState | null>(() =>
    loadCookieConsent()
  );
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const [savedPlaces, setSavedPlaces] = useState<SavedPlaceItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED);
      return raw ? (JSON.parse(raw) as SavedPlaceItem[]) : [];
    } catch {
      return [];
    }
  });

  const [trip, setTrip] = useState<TripPlan>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TRIP);
      return raw ? (JSON.parse(raw) as TripPlan) : DEFAULT_TRIP;
    } catch {
      return DEFAULT_TRIP;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedPlaces));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPlaces]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRIP, JSON.stringify(trip));
    } catch {
      // Ignore storage quota errors
    }
  }, [trip]);

  // Fetch ALL paginated destination pages on startup
  useEffect(() => {
    let active = true;
    setDataLoading(true);
    loadAllDestinations()
      .then((res) => {
        if (!active) return;
        setDestinations(res.destinations);
        setDataSource(res.source);
        setPagesFetched(res.pagesFetched);
        // Start with a neutral map — no destination pre-selected on initial load.
        setSelectedMapDest(null);
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const savedIds = useMemo(() => new Set(savedPlaces.map((s) => s.refId)), [savedPlaces]);

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2800);
  };

  const handleToggleSave = (item: {
    itemType: SaveableItemType;
    refId: string;
    title: string;
    subtitle: string;
    regionName: string;
  }) => {
    setSavedPlaces((prev) => {
      const exists = prev.some((p) => p.refId === item.refId);
      if (exists) {
        flashToast(`Removed ${item.title} from saved places`);
        return prev.filter((p) => p.refId !== item.refId);
      }
      flashToast(`Saved ${item.title}`);
      return [
        ...prev,
        {
          id: `saved-${Date.now()}`,
          ...item,
          savedAt: new Date().toISOString(),
        },
      ];
    });
  };

  const handleAddToTrip = (item: {
    itemType: SaveableItemType;
    refId: string;
    title: string;
    locationLabel: string;
    mapX?: number;
    mapY?: number;
    latitude?: number;
    longitude?: number;
  }) => {
    setTrip((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          itemType: item.itemType,
          refId: item.refId,
          title: item.title,
          locationLabel: item.locationLabel,
          dayNumber: Math.min(prev.dayCount, Math.max(1, prev.items.length + 1)),
          notes: '',
          mapX: item.mapX,
          mapY: item.mapY,
          latitude: item.latitude,
          longitude: item.longitude,
        },
      ],
      updatedAt: new Date().toISOString(),
    }));
    flashToast(`Added ${item.title} to your trip plan`);
  };

  const scrollMapToStage = (stageId: Exclude<MapStageId, 'overview'>) => {
    const stageRatio = stageId === 'north' ? 0.32 : stageId === 'central' ? 0.64 : 0.96;
    setTimeout(() => {
      const runway = document.getElementById('map-experience-runway');
      if (runway) {
        const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
        window.scrollTo({
          top: runway.offsetTop + stageRatio * maxScroll,
          behavior: 'smooth',
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 80);
  };

  const handleJumpToRegion = (stageId: Exclude<MapStageId, 'overview'>) => {
    setRoute('explore');
    scrollMapToStage(stageId);
  };

  const handleViewOnMap = (dest: ApiDestinationDTO) => {
    setRoute('explore');
    setSelectedMapDest(dest);
    const stageId: Exclude<MapStageId, 'overview'> =
      dest.region.slug === 'northern-region'
        ? 'north'
        : dest.region.slug === 'central-region'
        ? 'central'
        : 'south';
    scrollMapToStage(stageId);
  };

  const handleSubmitCorrection = (note: string, sourceUrl: string) => {
    if (!correctionTarget) return;
    setCorrections((prev) => [
      ...prev,
      {
        id: `corr-${Date.now()}`,
        targetTitle: correctionTarget.title,
        targetType: correctionTarget.type,
        note,
        sourceUrl,
        submittedAt: new Date().toISOString(),
        status: 'pending_review',
      },
    ]);
    flashToast('Correction queued locally for editorial review');
  };

  const isMapHome = route === 'explore';

  return (
    <div data-accent={activeCategory} className="min-h-screen w-full">
      <Header
        activeRoute={route}
        onNavigate={(next) => setRoute(next)}
        onOpenSearch={() => setSearchOpen(true)}
        savedCount={savedPlaces.length}
        transparentOverMap={isMapHome}
      />

      {gmpQuotaExceeded && (
        <div
          role="alert"
          className="fixed inset-x-0 top-16 z-[65] border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <main>
        {route === 'explore' && (
          <>
            <MapHomeExperience
              destinations={destinations}
              accommodations={REFERENCE_ACCOMMODATIONS}
              loading={dataLoading}
              dataSource={dataSource}
              pagesFetched={pagesFetched}
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              selectedDestination={selectedMapDest}
              onSelectDestination={setSelectedMapDest}
              onExploreDestination={(dest) => setDetailDest(dest)}
              onNavigate={(next) => setRoute(next)}
            />
            <NearbyPlaces destinations={destinations} />
          </>
        )}

        {route !== 'explore' && (
          <div key={route} className="anim-route-in">

        {route === 'destinations' && (
          <DestinationsView
            destinations={destinations}
            accommodations={REFERENCE_ACCOMMODATIONS}
            loading={dataLoading}
            dataSource={dataSource}
            pagesFetched={pagesFetched}
            activeCategory={activeCategory}
            onChangeCategory={setActiveCategory}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onAddToTrip={handleAddToTrip}
            onOpenDetail={(dest) => setDetailDest(dest)}
            onViewOnMap={handleViewOnMap}
          />
        )}

        {route === 'stays' && (
          <>
            <StaysView
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onAddToTrip={handleAddToTrip}
            />
            <NearbyPlaces destinations={destinations} />
          </>
        )}

        {route === 'experiences' && (
          <ExperiencesView
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onAddToTrip={handleAddToTrip}
          />
        )}

        {route === 'planner' && (
          <TripPlannerView
            trip={trip}
            destinations={destinations}
            savedPlaces={savedPlaces}
            onUpdateTrip={setTrip}
            onRemoveSaved={(refId) =>
              setSavedPlaces((prev) => prev.filter((p) => p.refId !== refId))
            }
            onAddSavedToTrip={(saved) => {
              const matched = destinations.find(
                (d) => d.id === saved.refId || d.slug === saved.refId
              );
              const hasVerified =
                matched?.location.coordinates_verified &&
                typeof matched.location.latitude === 'number' &&
                typeof matched.location.longitude === 'number';
              handleAddToTrip({
                itemType: saved.itemType,
                refId: saved.refId,
                title: saved.title,
                locationLabel: `${saved.regionName}`,
                ...(hasVerified
                  ? {
                      latitude: matched!.location.latitude!,
                      longitude: matched!.location.longitude!,
                    }
                  : {}),
              });
            }}
            onExploreDestinations={() => setRoute('destinations')}
          />
        )}

        {route === 'guides' && (
          <GuidesView
            onOpenCorrection={(title, type) => setCorrectionTarget({ title, type })}
          />
        )}

        {(route === 'privacy' || route === 'cookies' || route === 'terms') && (
          <LegalPageView
            pageId={route}
            onSelectPage={(next) => {
              setRoute(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToExplore={() => {
              setRoute('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCookiePreferences={() => setCookieModalOpen(true)}
            consent={cookieConsent}
          />
        )}

        {route === 'docs' && <DocsHubView />}
          </div>
        )}
      </main>

      <Footer
        onNavigate={(next) => setRoute(next)}
        onJumpToRegion={handleJumpToRegion}
        onOpenCookiePreferences={() => setCookieModalOpen(true)}
      />

      <CookieConsent
        consent={cookieConsent}
        modalOpen={cookieModalOpen}
        onOpenModal={() => setCookieModalOpen(true)}
        onCloseModal={() => setCookieModalOpen(false)}
        onAcceptAll={() => {
          setCookieConsent(acceptAllCookies());
          setCookieModalOpen(false);
          flashToast('Cookie preferences saved');
        }}
        onRejectNonEssential={() => {
          setCookieConsent(rejectNonEssentialCookies());
          setCookieModalOpen(false);
          flashToast('Non-essential cookies disabled');
        }}
        onSavePreferences={(prefs) => {
          setCookieConsent(saveCookieConsent(prefs));
          setCookieModalOpen(false);
          flashToast('Cookie preferences updated');
        }}
        onOpenCookiePolicy={() => {
          setRoute('cookies');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <DestinationDetailDrawer
        destination={detailDest}
        isSaved={detailDest ? savedIds.has(detailDest.id) : false}
        onClose={() => setDetailDest(null)}
        onToggleSave={handleToggleSave}
        onAddToTrip={handleAddToTrip}
        onViewOnMap={handleViewOnMap}
        onOpenCorrection={(title, type) => setCorrectionTarget({ title, type })}
      />

      <SearchOverlay
        open={searchOpen}
        destinations={destinations}
        onClose={() => setSearchOpen(false)}
        onSelectDestination={(dest) => {
          setDetailDest(dest);
        }}
      />

      <CorrectionModal
        target={correctionTarget}
        onClose={() => setCorrectionTarget(null)}
        onSubmit={handleSubmitCorrection}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="anim-toast-in fixed bottom-6 left-1/2 z-[80] rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
