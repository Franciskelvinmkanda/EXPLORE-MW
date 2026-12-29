import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  ArrowRight,
  Building2,
  Landmark,
  Layers,
  LocateFixed,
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

// Fixed native HD stage size (exact 2x TERRAIN_IMAGE_SIZE) so RAF moves strictly via GPU transform with zero layout thrash
const MASTER_STAGE_W = TERRAIN_IMAGE_SIZE.width * 2;
const MASTER_STAGE_H = TERRAIN_IMAGE_SIZE.height * 2;

interface MalawiMap3DProps {
  destinations: ApiDestinationDTO[];
  scrollProgressRef: RefObject<number>; // 0 (full Malawi) -> 1 (Southern Region), read in RAF without React re-renders
  isFlightRef?: RefObject<boolean>; // true while MapHomeExperience executes a unified ease-in-out button flight
  flightCameraRef?: RefObject<{ focusU: number; focusV: number; scale: number } | null>;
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
  scrollProgressRef,
  isFlightRef,
  flightCameraRef,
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
  const hdLayerRef = useRef<HTMLDivElement | null>(null);
  const hdReadyRef = useRef(false);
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

    // Pre-decode all 3 regional HD tiles off the hot path so zooming into North/Central/South never flashes
    let cancelled = false;
    const hdImages = hdLayerRef.current?.querySelectorAll('img');
    if (hdImages && hdImages.length > 0) {
      Promise.all(
        Array.from(hdImages).map((el) =>
          typeof el.decode === 'function' ? el.decode().catch(() => {}) : Promise.resolve()
        )
      ).then(() => {
        if (!cancelled) {
          hdReadyRef.current = true;
          dirtyRef.current = true;
        }
      });
    } else {
      hdReadyRef.current = true;
    }

    return () => {
      cancelled = true;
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

  const zoomOffsetRef = useRef(zoomOffset);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const activePreviewRef = useRef<ApiDestinationDTO | null>(activePreviewDest);
  const onSelectDestRef = useRef(onSelectDestination);
  const showGeoOverlayRef = useRef(showGeoOverlay);
  const cardAnchorRef = useRef<{ x: number; y: number } | null>(null);
  const dirtyRef = useRef(true);

  zoomOffsetRef.current = zoomOffset;
  activePreviewRef.current = activePreviewDest;
  onSelectDestRef.current = onSelectDestination;
  showGeoOverlayRef.current = showGeoOverlay;

  // Mark frame dirty whenever React-controlled visual inputs change
  useEffect(() => {
    dirtyRef.current = true;
  }, [zoomOffset, showGeoOverlay, activePreviewDest, activeCategory]);

  // Measure preview card anchor OUTSIDE the RAF loop to prevent forced synchronous reflow
  useEffect(() => {
    const updateAnchor = () => {
      const card = previewCardRef.current;
      const container = containerRef.current;
      if (card && container) {
        const rect = card.getBoundingClientRect();
        const cRect = container.getBoundingClientRect();
        cardAnchorRef.current = {
          x: rect.left - cRect.left,
          y: rect.top - cRect.top + 88,
        };
      } else {
        cardAnchorRef.current = null;
      }
      dirtyRef.current = true;
    };

    const id = requestAnimationFrame(updateAnchor);
    const card = previewCardRef.current;
    if (!card) {
      return () => cancelAnimationFrame(id);
    }
    const ro = new ResizeObserver(updateAnchor);
    ro.observe(card);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
    };
  }, [activePreviewDest]);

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

  useEffect(() => {
    dirtyRef.current = true;
  }, [plottedWithUV]);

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
      const card = previewCardRef.current;
      if (card) {
        const rect = card.getBoundingClientRect();
        const cRect = container.getBoundingClientRect();
        cardAnchorRef.current = {
          x: rect.left - cRect.left,
          y: rect.top - cRect.top + 88,
        };
      }
      dirtyRef.current = true;
    });
    ro.observe(container);

    // Damped camera state initialized directly at starting scroll stage (zero initial jump)
    const initCam = interpolateTerrainCamera(scrollProgressRef.current ?? 0);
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
      dirtyRef.current = true;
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
    const onPointerCancel = () => {
      isDragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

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

    // Dirty-tracking caches so settled frames trigger ZERO DOM writes
    let lastStageTransform = '';
    let lastLodAlpha = -1;
    let lastLeaderVisible = false;
    let lastLeaderCoords = '';
    let lastProgressSeen = -1;
    const pinCache = new Map<
      string,
      { visible: boolean; x: number; y: number; align: 'l' | 'r' | 'c' }
    >();

    let rafId = 0;
    let lastTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const currentProgress = scrollProgressRef.current ?? 0;
      const progressChanged = Math.abs(currentProgress - lastProgressSeen) > 1e-5;
      lastProgressSeen = currentProgress;

      const isDesktop = cw >= 768;
      const directCam = isFlightRef?.current ? flightCameraRef?.current : null;
      const stageTarget = directCam ?? interpolateTerrainCamera(currentProgress);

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

      const stillMoving =
        progressChanged ||
        dirtyRef.current ||
        isDragging ||
        Math.abs(targetU - cam.focusU) > 0.00015 ||
        Math.abs(targetV - cam.focusV) > 0.00015 ||
        Math.abs(targetScale - cam.scale) > 0.0004 ||
        Math.abs(dragOffsetRef.current.x - cam.dragX) > 0.08 ||
        Math.abs(dragOffsetRef.current.y - cam.dragY) > 0.08;

      if (!stillMoving) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      dirtyRef.current = false;

      // Track the unified ease-in-out button flight tightly; gently damp manual scroll/wheel
      const camLambda = isFlightRef?.current ? 22 : 8.5;
      cam.focusU = damp(cam.focusU, targetU, camLambda, dt);
      cam.focusV = damp(cam.focusV, targetV, camLambda, dt);
      cam.scale = damp(cam.scale, targetScale, camLambda, dt);
      cam.dragX = damp(cam.dragX, dragOffsetRef.current.x, 14, dt);
      cam.dragY = damp(cam.dragY, dragOffsetRef.current.y, 14, dt);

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

      // Pure GPU-composited translate3d + uniform scale on fixed 2752x1536 native HD stage (zero layout thrash!)
      const renderedW = transform.baseW * transform.scale;
      const gpuScale = renderedW / MASTER_STAGE_W;
      const nextStageTransform = `translate3d(${transform.tx.toFixed(2)}px, ${transform.ty.toFixed(2)}px, 0) scale(${gpuScale.toFixed(5)})`;
      if (nextStageTransform !== lastStageTransform) {
        stageEl.style.transform = nextStageTransform;
        lastStageTransform = nextStageTransform;
      }

      // Crossfade native 1200x896 regional HD detail tiles ONLY after all tiles are pre-decoded (zero flicker!)
      if (hdLayerRef.current && hdReadyRef.current) {
        const lodAlpha = Math.max(0, Math.min(1, (cam.scale - 1.12) / 0.42));
        if (Math.abs(lodAlpha - lastLodAlpha) > 0.004) {
          hdLayerRef.current.style.opacity = lodAlpha.toFixed(3);
          lastLodAlpha = lodAlpha;
        }
      }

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

      // Project every verified pin at native resolution using identical math (zero drift, dirty-checked!)
      let activeSX = 0;
      let activeSY = 0;
      let hasActive = false;

      for (const { dest, uv } of plottedRef.current) {
        const el = pinElsRef.current.get(dest.id);
        if (!el) continue;

        const { x: sx, y: sy } = projectTerrainUVToScreen(uv.u, uv.v, transform);
        const insideView = sx > -48 && sx < cw + 48 && sy > -48 && sy < ch + 48;
        const rx = Math.round(sx * 10) / 10;
        const ry = Math.round(sy * 10) / 10;
        const prev = pinCache.get(dest.id);

        if (!insideView) {
          if (!prev || prev.visible) {
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            pinCache.set(dest.id, { visible: false, x: rx, y: ry, align: 'c' });
          }
          continue;
        }

        // React may recreate a pin after a category filter removes and restores it.
        // The RAF cache survives that render, so also inspect the actual DOM state:
        // a newly mounted pin starts hidden even if the cached entry says it was visible.
        const needsReveal = el.style.visibility !== 'visible' || el.style.opacity === '0';
        if (!prev || !prev.visible || needsReveal || Math.abs(rx - prev.x) > 0.05 || Math.abs(ry - prev.y) > 0.05) {
          el.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -100%)`;
          if (!prev || !prev.visible || needsReveal) {
            el.style.visibility = 'visible';
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
          }
        }

        // Flip active floating destination label horizontally only when alignment band changes
        const align: 'l' | 'r' | 'c' = sx < 140 ? 'l' : sx > cw - 190 ? 'r' : 'c';
        const labelEl = labelElsRef.current.get(dest.id);
        if (labelEl && (!prev || prev.align !== align)) {
          if (align === 'l') {
            labelEl.style.left = '0px';
            labelEl.style.right = 'auto';
            labelEl.style.transform = 'translateX(0)';
          } else if (align === 'r') {
            labelEl.style.right = '0px';
            labelEl.style.left = 'auto';
            labelEl.style.transform = 'translateX(0)';
          } else {
            labelEl.style.left = '50%';
            labelEl.style.right = 'auto';
            labelEl.style.transform = 'translateX(-50%)';
          }
        }

        pinCache.set(dest.id, { visible: true, x: rx, y: ry, align });

        if (activeDest && activeDest.id === dest.id) {
          activeSX = rx;
          activeSY = ry - 16;
          hasActive = true;
        }
      }

      // Update crisp leader line using cached card anchor (zero forced reflow inside RAF!)
      const line = leaderLineRef.current;
      const dot = leaderDotRef.current;
      const anchor = cardAnchorRef.current;
      if (line && dot && anchor && hasActive && cw >= 768) {
        const coordsKey = `${activeSX.toFixed(1)},${activeSY.toFixed(1)},${anchor.x.toFixed(1)},${anchor.y.toFixed(1)}`;
        if (coordsKey !== lastLeaderCoords) {
          line.setAttribute('x1', activeSX.toFixed(1));
          line.setAttribute('y1', activeSY.toFixed(1));
          line.setAttribute('x2', anchor.x.toFixed(1));
          line.setAttribute('y2', anchor.y.toFixed(1));
          dot.setAttribute('cx', activeSX.toFixed(1));
          dot.setAttribute('cy', activeSY.toFixed(1));
          lastLeaderCoords = coordsKey;
        }
        if (!lastLeaderVisible) {
          line.style.opacity = '0.9';
          dot.style.opacity = '1';
          lastLeaderVisible = true;
        }
      } else if (line && dot && lastLeaderVisible) {
        line.style.opacity = '0';
        dot.style.opacity = '0';
        lastLeaderVisible = false;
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
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [borderUVs, lakeUVs, malombeUVs, chilwaUVs, chiutaUVs, shireUVs, scrollProgressRef, isFlightRef, flightCameraRef]);

  const handleResetView = () => {
    setZoomOffset(0);
    dragOffsetRef.current = { x: 0, y: 0 };
    dirtyRef.current = true;
    handleDismissPreview();
    onJumpToStage?.('overview');
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full touch-pan-y overflow-hidden bg-primary-deep select-none cursor-grab active:cursor-grabbing"
    >
      {/* Photorealistic HD 3D Malawi Terrain Image Layer (fixed 2752x1536 GPU backing store, pure translate3d + scale) */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute left-0 top-0"
        style={{
          width: `${MASTER_STAGE_W}px`,
          height: `${MASTER_STAGE_H}px`,
          transformOrigin: '0 0',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          contain: 'layout style size paint',
        }}
      >
        <picture className="block h-full w-full">
          <source srcSet="/assets/map/malawi-terrain-2752.webp" type="image/webp" />
          <img
            ref={imgRef}
            src="/assets/map/malawi-terrain-2752.jpg"
            alt="Photorealistic 3D geographical relief terrain of Malawi and Lake Malawi"
            width={2752}
            height={1536}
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

        {/* Progressive native 1200x896 regional HD detail tiles (fade in smoothly on cached compositor layer) */}
        <div
          ref={hdLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: 0,
            willChange: 'opacity',
            transform: 'translateZ(0)',
            contain: 'layout paint',
          }}
        >
          <img
            src="/assets/map/malawi-hd-north.webp"
            alt=""
            width={1200}
            height={896}
            decoding="sync"
            loading="eager"
            draggable={false}
            referrerPolicy="no-referrer"
            className="absolute block object-fill"
            style={{
              left: '34.0116%',
              top: '0%',
              width: '31.9767%',
              height: '42.9688%',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to bottom, black 0%, black 90%, transparent 100%)',
              maskComposite: 'intersect',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to bottom, black 0%, black 90%, transparent 100%)',
              WebkitMaskComposite: 'source-in',
            }}
          />
          <img
            src="/assets/map/malawi-hd-south.webp"
            alt=""
            width={1200}
            height={896}
            decoding="sync"
            loading="eager"
            draggable={false}
            referrerPolicy="no-referrer"
            className="absolute block object-fill"
            style={{
              left: '34.0116%',
              top: '57.0312%',
              width: '31.9767%',
              height: '42.9688%',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to top, black 0%, black 90%, transparent 100%)',
              maskComposite: 'intersect',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to top, black 0%, black 90%, transparent 100%)',
              WebkitMaskComposite: 'source-in',
            }}
          />
          <img
            src="/assets/map/malawi-hd-central.webp"
            alt=""
            width={1200}
            height={896}
            decoding="sync"
            loading="eager"
            draggable={false}
            referrerPolicy="no-referrer"
            className="absolute block object-fill"
            style={{
              left: '34.0116%',
              top: '28.5156%',
              width: '31.9767%',
              height: '42.9688%',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
              maskComposite: 'intersect',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
              WebkitMaskComposite: 'source-in',
            }}
          />
        </div>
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
                visibility: 'hidden',
                willChange: 'transform',
                zIndex: isActive ? 50 : inActiveRegion ? 25 : 10,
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
                  transition: 'transform 220ms var(--ease-out-expo), opacity 200ms ease',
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
          className="absolute right-2.5 top-[68px] z-30 flex flex-col gap-2 sm:right-6 sm:top-24 sm:gap-2.5"
        >
          <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white/95 shadow-[0_8px_22px_rgba(6,27,53,0.28)]">
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.min(4, z + 1))}
              aria-label="Zoom in map"
              title="Zoom in"
              className="flex h-10 w-10 items-center justify-center border-b border-slate-200/80 text-[#168BFF] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#168BFF] sm:h-11 sm:w-11"
            >
              <Plus className="h-5 w-5" strokeWidth={2.25} />
            </button>
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.max(-1, z - 1))}
              aria-label="Zoom out map"
              title="Zoom out"
              className="flex h-10 w-10 items-center justify-center text-[#168BFF] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#168BFF] sm:h-11 sm:w-11"
            >
              <Minus className="h-5 w-5" strokeWidth={2.25} />
            </button>
          </div>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Recenter map view to full Malawi"
            title="Recenter on Malawi"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/85 bg-white/95 text-[#168BFF] shadow-[0_8px_22px_rgba(6,27,53,0.28)] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF] sm:h-11 sm:w-11"
          >
            <LocateFixed className="h-5 w-5" strokeWidth={2.1} />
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
            className={`hidden h-11 w-11 items-center justify-center rounded-2xl border shadow-[0_8px_22px_rgba(6,27,53,0.28)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF] sm:flex ${
              showGeoOverlay
                ? 'border-[#168BFF] bg-[#168BFF] text-white'
                : 'border-slate-200/85 bg-white/95 text-[#168BFF] hover:bg-[#EBF5FF]'
            }`}
          >
            <Layers className="h-5 w-5" strokeWidth={2.1} />
          </button>
        </div>
      )}

      {/* Honest Reference Note when Authoritative WGS84 Overlay is Enabled */}
      {showGeoOverlay && (
        <div
          data-map-ui="true"
          className="anim-fade-in absolute right-16 top-24 z-30 hidden max-w-[230px] rounded-lg border border-primary-border px-3 py-2 text-[11px] leading-snug text-white shadow-xl sm:block"
          style={{ backgroundColor: 'rgba(0, 43, 92, 0.92)' }}
        >
          Dashed outline shows authoritative WGS84 borders &amp; Shire River. Pins always
          use real API coordinates.
        </div>
      )}

      {/* Consistent Destination Preview Card — Shared Across All 31 Pins (Hover on desktop, Tap on mobile) */}
      {activePreviewDest && (
        <div
          key={activePreviewDest.id}
          ref={previewCardRef}
          data-map-ui="true"
          role="dialog"
          aria-label={`Preview of ${activePreviewDest.name}`}
          onPointerEnter={(e) => handleCardPointerEnter(e.pointerType)}
          onPointerLeave={(e) => handleCardPointerLeave(e.pointerType)}
          className="anim-fade-scale absolute bottom-[98px] left-3 right-3 z-30 flex overflow-hidden rounded-2xl border border-white/80 bg-white shadow-2xl md:bottom-auto md:left-auto md:right-20 md:top-1/2 md:block md:w-[290px] md:-translate-y-1/2"
        >
          {/* Photograph */}
          <div className="relative h-auto w-28 shrink-0 bg-slate-200 md:h-36 md:w-full">
            {activePreviewDest.images[0]?.url ? (
              <img
                src={activePreviewDest.images[0].url}
                alt={activePreviewDest.images[0].alt || activePreviewDest.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-24 items-center justify-center bg-amber-50 text-amber-700">
                <Building2 className="h-8 w-8" aria-hidden="true" />
              </div>
            )}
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
                {activePreviewDest.destination_type === 'accommodation' ? 'View accommodation' : 'Explore destination'}
                <ArrowRight className="h-3 w-3 md:h-3.5 md:w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
