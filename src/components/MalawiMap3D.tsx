import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Compass,
  Landmark,
  Layers,
  MapPin,
  Minus,
  Mountain,
  PawPrint,
  Plus,
  Users,
  Waves,
  X,
} from 'lucide-react';
import {
  computeTerrainTransform,
  interpolateTerrainCamera,
  LAKE_CHILWA_LL,
  LAKE_CHIUTA_LL,
  LAKE_MALAWI_LL,
  LAKE_MALOMBE_LL,
  latLngToTerrainUV,
  MALAWI_BORDER_LL,
  MAP_CAMERA_STAGES,
  projectTerrainUVToScreen,
  SHIRE_RIVER_LL,
  TERRAIN_IMAGE_SIZE,
  type MapStageId,
  type TerrainViewportTransform,
} from '../data/malawiGeography';
import {
  CATEGORY_META,
  type ApiDestinationDTO,
  type DestinationCategory,
} from '../services/destinationsApi';

interface MalawiMap3DProps {
  destinations: ApiDestinationDTO[];
  scrollProgress: number; // 0 (full Malawi) -> 1 (Southern Region)
  activeStageId: MapStageId;
  activeCategory: DestinationCategory | 'all';
  selectedDestination: ApiDestinationDTO | null;
  onSelectDestination: (dest: ApiDestinationDTO | null) => void;
  onExploreDestination: (dest: ApiDestinationDTO) => void;
  onJumpToStage?: (stageId: MapStageId) => void;
  showControls?: boolean;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function CategoryGlyph({
  type,
  className = 'h-3 w-3',
}: {
  type: DestinationCategory;
  className?: string;
}) {
  switch (type) {
    case 'wildlife':
      return <PawPrint className={className} />;
    case 'lakeshore':
      return <Waves className={className} />;
    case 'mountains':
      return <Mountain className={className} />;
    case 'heritage':
      return <Landmark className={className} />;
    case 'culture':
      return <Users className={className} />;
    default:
      return <Building2 className={className} />;
  }
}

export function MalawiMap3D({
  destinations,
  scrollProgress,
  activeStageId,
  activeCategory,
  selectedDestination,
  onSelectDestination,
  onExploreDestination,
  onJumpToStage,
  showControls = true,
}: MalawiMap3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const overlaySvgRef = useRef<SVGSVGElement | null>(null);
  const borderPathRef = useRef<SVGPathElement | null>(null);
  const lakePathRef = useRef<SVGPathElement | null>(null);
  const shirePathRef = useRef<SVGPathElement | null>(null);
  const pinElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const labelElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const leaderLineRef = useRef<SVGLineElement | null>(null);
  const leaderDotRef = useRef<SVGCircleElement | null>(null);
  const previewCardRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);

  const [zoomOffset, setZoomOffset] = useState(0);
  const [showGeoOverlay, setShowGeoOverlay] = useState(false);
  const [hoveredDestination, setHoveredDestination] = useState<ApiDestinationDTO | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Unified preview target: desktop hover previews any pin immediately without losing clicked selection
  const activePreviewDest = hoveredDestination ?? selectedDestination;

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImageLoaded(true);
    }
    return () => {
      if (hoverCloseTimerRef.current !== null) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  const clearHoverTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const scheduleHoverClear = () => {
    clearHoverTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setHoveredDestination(null);
      hoverCloseTimerRef.current = null;
    }, 180);
  };

  const handlePinPointerEnter = (dest: ApiDestinationDTO, pointerType: string) => {
    if (pointerType === 'touch') return;
    clearHoverTimer();
    setHoveredDestination(dest);
  };

  const handlePinPointerLeave = (pointerType: string) => {
    if (pointerType === 'touch') return;
    scheduleHoverClear();
  };

  const handleCardPointerEnter = (pointerType: string) => {
    if (pointerType === 'touch') return;
    clearHoverTimer();
  };

  const handleCardPointerLeave = (pointerType: string) => {
    if (pointerType === 'touch') return;
    scheduleHoverClear();
  };

  const handleDismissPreview = () => {
    clearHoverTimer();
    setHoveredDestination(null);
    onSelectDestination(null);
  };

  const scrollProgressRef = useRef(scrollProgress);
  const zoomOffsetRef = useRef(zoomOffset);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const activePreviewRef = useRef<ApiDestinationDTO | null>(activePreviewDest);
  const onSelectDestRef = useRef(onSelectDestination);
  const showGeoOverlayRef = useRef(showGeoOverlay);

  scrollProgressRef.current = scrollProgress;
  zoomOffsetRef.current = zoomOffset;
  activePreviewRef.current = activePreviewDest;
  onSelectDestRef.current = onSelectDestination;
  showGeoOverlayRef.current = showGeoOverlay;

  // Strictly verified coordinates only — 13 unverified records stay unpinned.
  const plottedDestinations = useMemo(() => {
    return destinations
      .filter(
        (d) =>
          d.location.coordinates_verified &&
          typeof d.location.latitude === 'number' &&
          typeof d.location.longitude === 'number'
      )
      .filter((d) => activeCategory === 'all' || d.destination_type === activeCategory);
  }, [destinations, activeCategory]);

  // Precompute normalized terrain UVs once per destination list change
  const plottedWithUV = useMemo(() => {
    return plottedDestinations.map((dest) => ({
      dest,
      uv: latLngToTerrainUV(dest.location.latitude!, dest.location.longitude!),
    }));
  }, [plottedDestinations]);

  const plottedRef = useRef(plottedWithUV);
  plottedRef.current = plottedWithUV;

  // Precompute normalized UVs for the authoritative WGS84 boundary, lake, and Shire River overlays
  const borderUVs = useMemo(
    () => MALAWI_BORDER_LL.map(([lng, lat]) => latLngToTerrainUV(lat, lng)),
    []
  );
  const lakeUVs = useMemo(
    () => LAKE_MALAWI_LL.map(([lng, lat]) => latLngToTerrainUV(lat, lng)),
    []
  );
  const malombeUVs = useMemo(
    () => LAKE_MALOMBE_LL.map(([lng, lat]) => latLngToTerrainUV(lat, lng)),
    []
  );
  const chilwaUVs = useMemo(
    () => LAKE_CHILWA_LL.map(([lng, lat]) => latLngToTerrainUV(lat, lng)),
    []
  );
  const chiutaUVs = useMemo(
    () => LAKE_CHIUTA_LL.map(([lng, lat]) => latLngToTerrainUV(lat, lng)),
    []
  );
  const shireUVs = useMemo(
    () => SHIRE_RIVER_LL.map(([lng, lat]) => latLngToTerrainUV(lat, lng)),
    []
  );

  // Hardware-accelerated animation loop driving terrain image + locked pins + optional WGS84 overlay
  useEffect(() => {
    const container = containerRef.current;
    const stageEl = stageRef.current;
    if (!container || !stageEl) return;

    let cw = container.clientWidth || window.innerWidth;
    let ch = container.clientHeight || window.innerHeight;

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        cw = entry.contentRect.width || window.innerWidth;
        ch = entry.contentRect.height || window.innerHeight;
      }
    });
    ro.observe(container);

    // Damped camera state initialized directly at starting scroll stage (zero initial jump)
    const initCam = interpolateTerrainCamera(scrollProgressRef.current);
    const cam = {
      focusU: initCam.focusU,
      focusV: initCam.focusV,
      scale: initCam.scale,
      dragX: 0,
      dragY: 0,
    };

    // Drag-to-pan + crisp click-on-empty-map dismissal
    let isDragging = false;
    let movedDistance = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a, [data-map-ui="true"]')) return;
      isDragging = true;
      movedDistance = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDistance += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      dragOffsetRef.current.x = Math.max(-420, Math.min(420, dragOffsetRef.current.x + dx));
      dragOffsetRef.current.y = Math.max(-320, Math.min(320, dragOffsetRef.current.y + dy));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && movedDistance < 6) {
        if (!(e.target as HTMLElement).closest('button, a, [data-map-ui="true"]')) {
          clearHoverTimer();
          setHoveredDestination(null);
          onSelectDestRef.current(null);
        }
      }
      isDragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const buildPathD = (
      uvs: { u: number; v: number }[],
      t: TerrainViewportTransform,
      close: boolean
    ): string => {
      if (!uvs.length) return '';
      let d = '';
      for (let i = 0; i < uvs.length; i++) {
        const pt = projectTerrainUVToScreen(uvs[i].u, uvs[i].v, t);
        d +=
          i === 0
            ? `M${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
            : ` L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      }
      return close ? `${d} Z` : d;
    };

    let rafId = 0;
    let lastTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const isDesktop = cw >= 768;
      const stageTarget = interpolateTerrainCamera(scrollProgressRef.current);

      let targetU = stageTarget.focusU;
      let targetV = stageTarget.focusV;
      const activeDest = activePreviewRef.current;

      // Gently nudge camera focus toward the selected/hovered pin only when zoomed into a region
      if (
        activeDest &&
        activeDest.location.latitude !== null &&
        activeDest.location.longitude !== null &&
        stageTarget.scale > 1.2
      ) {
        const selUV = latLngToTerrainUV(
          activeDest.location.latitude,
          activeDest.location.longitude
        );
        targetU = targetU * 0.78 + selUV.u * 0.22;
        targetV = targetV * 0.78 + selUV.v * 0.22;
      }

      const zoomFactor = Math.pow(1.22, zoomOffsetRef.current);
      const targetScale = Math.max(0.92, Math.min(3.4, stageTarget.scale * zoomFactor));

      cam.focusU = damp(cam.focusU, targetU, 6.2, dt);
      cam.focusV = damp(cam.focusV, targetV, 6.2, dt);
      cam.scale = damp(cam.scale, targetScale, 6.2, dt);
      cam.dragX = damp(cam.dragX, dragOffsetRef.current.x, 12, dt);
      cam.dragY = damp(cam.dragY, dragOffsetRef.current.y, 12, dt);

      const transform = computeTerrainTransform(
        cw,
        ch,
        cam.focusU,
        cam.focusV,
        cam.scale,
        cam.dragX,
        cam.dragY,
        isDesktop
      );

      // Directly size stage at exact rendered dimensions with 1:1 translate3d — zero CSS scale() bitmap blur!
      const renderedW = transform.baseW * transform.scale;
      const renderedH = transform.baseH * transform.scale;
      stageEl.style.width = `${renderedW.toFixed(1)}px`;
      stageEl.style.height = `${renderedH.toFixed(1)}px`;
      stageEl.style.transform = `translate3d(${transform.tx.toFixed(1)}px, ${transform.ty.toFixed(1)}px, 0)`;

      // Update optional transparent WGS84 authoritative reference overlay paths
      if (showGeoOverlayRef.current && overlaySvgRef.current) {
        borderPathRef.current?.setAttribute('d', buildPathD(borderUVs, transform, true));
        lakePathRef.current?.setAttribute(
          'd',
          [
            buildPathD(lakeUVs, transform, true),
            buildPathD(malombeUVs, transform, true),
            buildPathD(chilwaUVs, transform, true),
            buildPathD(chiutaUVs, transform, true),
          ].join(' ')
        );
        shirePathRef.current?.setAttribute('d', buildPathD(shireUVs, transform, false));
      }

      // Project every verified pin at native resolution using identical math (zero drift!)
      let activeSX = 0;
      let activeSY = 0;
      let hasActive = false;

      for (const { dest, uv } of plottedRef.current) {
        const el = pinElsRef.current.get(dest.id);
        if (!el) continue;

        const { x: sx, y: sy } = projectTerrainUVToScreen(uv.u, uv.v, transform);
        const insideView = sx > -48 && sx < cw + 48 && sy > -48 && sy < ch + 48;
        if (!insideView) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';

        // Flip active floating destination label horizontally if too close to viewport edges
        const labelEl = labelElsRef.current.get(dest.id);
        if (labelEl) {
          if (sx < 140) {
            labelEl.style.left = '0px';
            labelEl.style.right = 'auto';
            labelEl.style.transform = 'translateX(0)';
          } else if (sx > cw - 190) {
            labelEl.style.right = '0px';
            labelEl.style.left = 'auto';
            labelEl.style.transform = 'translateX(0)';
          } else {
            labelEl.style.left = '50%';
            labelEl.style.right = 'auto';
            labelEl.style.transform = 'translateX(-50%)';
          }
        }

        if (activeDest && activeDest.id === dest.id) {
          activeSX = sx;
          activeSY = sy - 16;
          hasActive = true;
        }
      }

      // Update crisp leader line connecting hovered/selected pin to right-side preview card (desktop)
      const line = leaderLineRef.current;
      const dot = leaderDotRef.current;
      const card = previewCardRef.current;
      if (line && dot && card && hasActive && cw >= 768) {
        const rect = card.getBoundingClientRect();
        const cRect = container.getBoundingClientRect();
        const anchorX = rect.left - cRect.left;
        const anchorY = rect.top - cRect.top + 88;
        line.setAttribute('x1', activeSX.toFixed(1));
        line.setAttribute('y1', activeSY.toFixed(1));
        line.setAttribute('x2', anchorX.toFixed(1));
        line.setAttribute('y2', anchorY.toFixed(1));
        line.style.opacity = '0.9';
        dot.setAttribute('cx', activeSX.toFixed(1));
        dot.setAttribute('cy', activeSY.toFixed(1));
        dot.style.opacity = '1';
      } else if (line && dot) {
        line.style.opacity = '0';
        dot.style.opacity = '0';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [borderUVs, lakeUVs, malombeUVs, chilwaUVs, chiutaUVs, shireUVs]);

  const handleResetView = () => {
    setZoomOffset(0);
    dragOffsetRef.current = { x: 0, y: 0 };
    handleDismissPreview();
    onJumpToStage?.('overview');
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-primary-deep select-none cursor-grab active:cursor-grabbing"
    >
      {/* Photorealistic HD 3D Malawi Terrain Image Layer (1:1 Native Size, Zero CSS scale() Blur) */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute left-0 top-0"
        style={{
          width: `${TERRAIN_IMAGE_SIZE.width}px`,
          height: `${TERRAIN_IMAGE_SIZE.height}px`,
        }}
      >
        <picture className="block h-full w-full">
          <source srcSet="/assets/map/malawi-terrain-1376.webp" type="image/webp" />
          <img
            ref={imgRef}
            src="/assets/map/malawi-terrain-1376.jpg"
            alt="Photorealistic 3D geographical relief terrain of Malawi and Lake Malawi"
            width={TERRAIN_IMAGE_SIZE.width}
            height={TERRAIN_IMAGE_SIZE.height}
            decoding="sync"
            fetchPriority="high"
            draggable={false}
            referrerPolicy="no-referrer"
            onLoad={() => setImageLoaded(true)}
            className={`block h-full w-full object-contain transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </picture>
      </div>

      {/* Subtle atmospheric viewport vignette (keeps terrain pixels crisp with zero offscreen masking) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0, 43, 92, 0.56) 0%, rgba(0, 43, 92, 0) 15%, rgba(0, 43, 92, 0) 78%, rgba(0, 43, 92, 0.72) 100%), linear-gradient(90deg, rgba(0, 43, 92, 0.45) 0%, rgba(0, 43, 92, 0) 12%, rgba(0, 43, 92, 0) 90%, rgba(0, 43, 92, 0.42) 100%)',
        }}
      />

      {/* Optional Authoritative WGS84 Reference Boundary Overlay */}
      {showGeoOverlay && (
        <svg
          ref={overlaySvgRef}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          aria-hidden="true"
        >
          <path
            ref={lakePathRef}
            fill="rgba(0, 123, 255, 0.16)"
            stroke="rgba(184, 218, 255, 0.8)"
            strokeWidth="1.25"
            strokeDasharray="4 3"
          />
          <path
            ref={shirePathRef}
            fill="none"
            stroke="rgba(214, 234, 255, 0.88)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={borderPathRef}
            fill="none"
            stroke="rgba(214, 234, 255, 0.92)"
            strokeWidth="1.75"
            strokeDasharray="6 4"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Leader line connecting active/hovered pin to right-side Destination Preview (desktop) */}
      <svg
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        aria-hidden="true"
      >
        <line
          ref={leaderLineRef}
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.5"
          style={{ opacity: 0, transition: 'opacity 160ms ease' }}
        />
        <circle
          ref={leaderDotRef}
          r="4"
          fill="#FFFFFF"
          stroke="var(--color-primary)"
          strokeWidth="2"
          style={{ opacity: 0, transition: 'opacity 160ms ease' }}
        />
      </svg>

      {/* Native-resolution Projected Pin Layer — Category-coloured pins with #007BFF active halo */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {plottedWithUV.map(({ dest }) => {
          const meta = CATEGORY_META[dest.destination_type];
          const isActive = activePreviewDest?.id === dest.id;
          const isLocked = selectedDestination?.id === dest.id;
          const activeRegionSlug =
            MAP_CAMERA_STAGES.find((s) => s.id === activeStageId)?.regionSlug ?? 'all';
          const inActiveRegion =
            activeRegionSlug === 'all' || dest.region.slug === activeRegionSlug;

          return (
            <div
              key={dest.id}
              ref={(el) => {
                if (el) pinElsRef.current.set(dest.id, el);
                else pinElsRef.current.delete(dest.id);
              }}
              data-map-ui="true"
              className="absolute left-0 top-0 flex flex-col items-center"
              style={{
                opacity: 0,
                zIndex: isActive ? 50 : inActiveRegion ? 25 : 10,
                transition: 'opacity 180ms ease',
              }}
              onPointerEnter={(e) => handlePinPointerEnter(dest, e.pointerType)}
              onPointerLeave={(e) => handlePinPointerLeave(e.pointerType)}
            >
              {/* Floating clickable destination name label above highlighted pin */}
              {isActive && (
                <button
                  ref={(el) => {
                    if (el) labelElsRef.current.set(dest.id, el);
                    else labelElsRef.current.delete(dest.id);
                  }}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExploreDestination(dest);
                  }}
                  aria-label={`Open details for ${dest.name}`}
                  className="absolute bottom-full mb-1.5 hidden items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/25 bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-xl transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:flex"
                  style={{
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <span>{dest.name}</span>
                  <ArrowRight className="h-3 w-3 text-primary-on-dark" />
                </button>
              )}

              {/* Touch-friendly pin hit button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearHoverTimer();
                  onSelectDestination(dest);
                }}
                aria-label={`Preview ${dest.name} (${dest.district.name})`}
                aria-pressed={isLocked}
                className="group relative flex h-9 w-9 flex-col items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-deep md:h-auto md:w-auto"
                style={{
                  transform: isActive
                    ? 'scale(1.22)'
                    : inActiveRegion
                    ? 'scale(1)'
                    : 'scale(0.76)',
                  opacity: isActive ? 1 : inActiveRegion ? 1 : 0.46,
                  transition: 'transform 160ms ease, opacity 160ms ease',
                }}
              >
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-white shadow-md transition-transform group-hover:-translate-y-0.5 md:h-7 md:w-7"
                  style={{
                    backgroundColor: meta.pinColor,
                    boxShadow: isActive
                      ? '0 0 0 3px #FFFFFF, 0 0 0 6px var(--color-primary), 0 10px 22px rgba(0,0,0,0.52)'
                      : '0 3px 10px rgba(0,0,0,0.5)',
                  }}
                >
                  <CategoryGlyph type={dest.destination_type} className="h-3 w-3 md:h-3.5 md:w-3.5" />
                </div>
                <div
                  className="-mt-1 h-2 w-2 rotate-45 border-b border-r border-white"
                  style={{ backgroundColor: meta.pinColor }}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Right Floating Map Controls (compact on mobile so they never crowd terrain) */}
      {showControls && (
        <div
          data-map-ui="true"
          className="absolute right-2.5 top-[72px] z-30 flex flex-col gap-1.5 sm:right-6 sm:top-24 sm:gap-2"
        >
          <div className="flex flex-col overflow-hidden rounded-xl border border-white/25 bg-white/95 shadow-lg">
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.min(4, z + 1))}
              aria-label="Zoom in map"
              title="Zoom in"
              className="flex h-9 w-9 items-center justify-center border-b border-slate-200 text-primary hover:bg-primary-soft sm:h-10 sm:w-10"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.max(-1, z - 1))}
              aria-label="Zoom out map"
              title="Zoom out"
              className="flex h-9 w-9 items-center justify-center text-primary hover:bg-primary-soft sm:h-10 sm:w-10"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map view to full Malawi"
            title="Reset view"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/95 text-primary shadow-lg hover:bg-primary-soft sm:h-10 sm:w-10"
          >
            <Compass className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowGeoOverlay((prev) => !prev)}
            aria-label="Toggle authoritative WGS84 boundary overlay"
            aria-pressed={showGeoOverlay}
            title={
              showGeoOverlay
                ? 'Hide WGS84 reference boundary overlay'
                : 'Show WGS84 reference boundary overlay'
            }
            className={`hidden h-10 w-10 items-center justify-center rounded-xl border shadow-lg transition-colors sm:flex ${
              showGeoOverlay
                ? 'border-primary-border bg-primary text-white'
                : 'border-white/25 bg-white/95 text-primary hover:bg-primary-soft'
            }`}
          >
            <Layers className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Honest Reference Note when Authoritative WGS84 Overlay is Enabled */}
      {showGeoOverlay && (
        <div
          data-map-ui="true"
          className="absolute right-16 top-24 z-30 hidden max-w-[230px] rounded-lg border border-primary-border px-3 py-2 text-[11px] leading-snug text-white shadow-xl sm:block"
          style={{ backgroundColor: 'rgba(0, 43, 92, 0.92)' }}
        >
          Dashed outline shows authoritative WGS84 borders &amp; Shire River. Pins always
          use real API coordinates.
        </div>
      )}

      {/* Consistent Destination Preview Card — Shared Across All 31 Pins (Hover on desktop, Tap on mobile) */}
      {activePreviewDest && (
        <div
          ref={previewCardRef}
          data-map-ui="true"
          role="dialog"
          aria-label={`Preview of ${activePreviewDest.name}`}
          onPointerEnter={(e) => handleCardPointerEnter(e.pointerType)}
          onPointerLeave={(e) => handleCardPointerLeave(e.pointerType)}
          className="absolute bottom-[98px] left-3 right-3 z-30 flex overflow-hidden rounded-2xl border border-white/80 bg-white shadow-2xl md:bottom-auto md:left-auto md:right-20 md:top-1/2 md:block md:w-[290px] md:-translate-y-1/2"
        >
          {/* Photograph */}
          <div className="relative h-auto w-28 shrink-0 bg-slate-200 md:h-36 md:w-full">
            <img
              src={activePreviewDest.images[0]?.url}
              alt={activePreviewDest.images[0]?.alt || activePreviewDest.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={handleDismissPreview}
              aria-label="Close destination preview"
              className="hidden h-8 w-8 items-center justify-center rounded-full bg-white/95 text-primary shadow-sm hover:bg-white md:absolute md:right-2.5 md:top-2.5 md:flex"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex min-w-0 flex-1 flex-col justify-between p-3 md:p-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display truncate text-sm font-bold leading-snug text-primary md:whitespace-normal md:text-lg">
                  <button
                    type="button"
                    onClick={() => onExploreDestination(activePreviewDest)}
                    className="text-left hover:text-primary"
                  >
                    {activePreviewDest.name}
                  </button>
                </h3>
                <button
                  type="button"
                  onClick={handleDismissPreview}
                  aria-label="Close destination preview"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-primary hover:bg-slate-200 md:hidden"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-slate-600 md:mt-1 md:text-xs">
                <MapPin className="h-3 w-3 shrink-0 text-primary md:h-3.5 md:w-3.5" />
                <span className="truncate">
                  {activePreviewDest.district.name} · {activePreviewDest.region.name}
                </span>
              </p>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 md:mt-2 md:text-xs">
                {activePreviewDest.summary}
              </p>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 md:mt-2.5 md:block">
              <div className="hidden items-center gap-1.5 text-xs font-medium text-slate-700 md:flex">
                <CategoryGlyph
                  type={activePreviewDest.destination_type}
                  className="h-3.5 w-3.5 text-primary"
                />
                <span>{CATEGORY_META[activePreviewDest.destination_type].shortLabel}</span>
              </div>

              <button
                type="button"
                onClick={() => onExploreDestination(activePreviewDest)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-primary-hover md:mt-3.5 md:gap-2 md:px-4 md:py-2.5 md:text-xs"
              >
                Explore destination
                <ArrowRight className="h-3 w-3 md:h-3.5 md:w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
