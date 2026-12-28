// Real WGS84 geographic reference constants and outline polygons for Malawi and Lake Malawi.
// Projection center is centered on Malawi (~13.25°S, 34.3°E) preserving true lat/lng aspect ratio.

export const MALAWI_BOUNDS = {
  minLat: -17.13,
  maxLat: -9.37,
  minLng: 32.67,
  maxLng: 35.92,
  centerLat: -13.25,
  centerLng: 34.3,
} as const;

const WORLD_SCALE_PER_DEG = 2.25;
const COS_CENTER_LAT = Math.cos((MALAWI_BOUNDS.centerLat * Math.PI) / 180);

export interface WorldPoint {
  x: number;
  z: number;
}

/**
 * Deterministic 2D hash & smooth value noise (zero diagonal banding artifacts).
 */
function hash2D(ix: number, iy: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/**
 * Organic multi-octave fractal Brownian motion (rotated octaves to prevent axial alignment).
 */
export function fbm2D(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  let px = x;
  let py = y;

  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2D(px * freq, py * freq);
    norm += amp;
    // Rotate octave by ~37° so ridges feel organically carved
    const rx = px * 0.7986 - py * 0.6018 + 13.7;
    const ry = px * 0.6018 + py * 0.7986 + 7.3;
    px = rx;
    py = ry;
    freq *= 2.04;
    amp *= 0.5;
  }

  return value / norm;
}

/**
 * Sharp ridged multifractal noise for realistic mountain spines and valleys.
 */
export function ridgedFbm2D(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  let px = x;
  let py = y;

  for (let i = 0; i < octaves; i++) {
    const n = valueNoise2D(px * freq, py * freq);
    const ridge = 1 - Math.abs(n * 2 - 1);
    value += amp * ridge * ridge;
    norm += amp;
    const rx = px * 0.7986 - py * 0.6018 + 21.1;
    const ry = px * 0.6018 + py * 0.7986 + 3.9;
    px = rx;
    py = ry;
    freq *= 2.08;
    amp *= 0.5;
  }

  return value / norm;
}

/**
 * Converts WGS84 [lat, lng] to Three.js world XZ plane coordinates.
 * +X = East, -Z = North, +Z = South (matching standard Three.js top-down right-handed orientation).
 */
export function latLngToWorld(lat: number, lng: number): WorldPoint {
  const x = (lng - MALAWI_BOUNDS.centerLng) * COS_CENTER_LAT * WORLD_SCALE_PER_DEG;
  const z = -(lat - MALAWI_BOUNDS.centerLat) * WORLD_SCALE_PER_DEG;
  return { x, z };
}

export function isWithinMalawiBbox(lat: number, lng: number): boolean {
  return (
    lat >= MALAWI_BOUNDS.minLat - 0.15 &&
    lat <= MALAWI_BOUNDS.maxLat + 0.15 &&
    lng >= MALAWI_BOUNDS.minLng - 0.15 &&
    lng <= MALAWI_BOUNDS.maxLng + 0.15
  );
}

/**
 * Geographically faithful WGS84 outer land perimeter of Malawi [lng, lat], clockwise from Songwe / Chitipa.
 * Includes the northern Songwe tip (~-9.39°S), western lakeshore down to Salima/Monkey Bay,
 * Mangochi outlet (~-14.42°S, 35.24°E), eastern Makanjira shore, Namwera/Nayuchi/Lake Chilwa,
 * Mount Mulanje (~35.89°E), and the Lower Shire / Nsanje protrusion to Marka (~-17.12°S).
 */
export const MALAWI_BORDER_LL: [number, number][] = [
  // Northern border (Tanzania / Songwe River)
  [32.95, -9.41],
  [33.18, -9.38],
  [33.42, -9.44],
  [33.62, -9.56],
  [33.80, -9.60],
  [33.94, -9.58],
  // Western lakeshore of Lake Malawi (going south to Southwest Arm)
  [33.94, -9.93],
  [34.04, -10.16],
  [34.25, -10.44],
  [34.21, -10.62],
  [34.29, -10.82],
  [34.23, -11.11],
  [34.18, -11.20],
  [34.26, -11.42],
  [34.29, -11.61],
  [34.18, -11.83],
  [34.14, -12.14],
  [34.11, -12.51],
  [34.24, -12.74],
  [34.30, -12.93],
  [34.32, -13.15],
  [34.42, -13.42],
  [34.54, -13.62],
  [34.62, -13.75],
  [34.52, -13.99],
  [34.60, -14.22],
  [34.77, -14.34],
  // West coast of Nankumba Peninsula up to Cape Maclear, around Monkey Bay
  [34.86, -14.26],
  [34.81, -14.12],
  [34.84, -14.01],
  [34.89, -14.02],
  [34.92, -14.08],
  // Southeast Arm down to Shire River outlet at Mangochi
  [34.99, -14.16],
  [35.09, -14.29],
  [35.22, -14.42],
  [35.28, -14.36],
  [35.24, -14.21],
  [35.15, -13.98],
  [35.03, -13.71],
  [34.94, -13.48],
  // Eastern land border with Mozambique (Makanjira -> Namwera -> Lake Chiuta -> Lake Chilwa -> Mulanje)
  [35.12, -13.62],
  [35.30, -13.86],
  [35.42, -14.10],
  [35.50, -14.35],
  [35.62, -14.56],
  [35.78, -14.74],
  [35.87, -14.97],
  [35.84, -15.18],
  [35.83, -15.36],
  [35.85, -15.60],
  [35.89, -15.88],
  [35.82, -16.04],
  [35.60, -16.09],
  [35.36, -16.22],
  // Ruo River / Lower Shire eastern border down to Marka (Nsanje)
  [35.20, -16.44],
  [35.28, -16.58],
  [35.34, -16.82],
  [35.23, -17.12],
  // Southern tip (Marka) and Lower Shire western border going north
  [35.08, -17.02],
  [34.98, -16.72],
  [34.82, -16.42],
  [34.58, -16.18],
  [34.48, -15.92],
  [34.46, -15.60],
  [34.58, -15.26],
  [34.62, -14.90],
  [34.52, -14.62],
  [34.34, -14.38],
  [34.12, -14.24],
  [33.86, -14.16],
  [33.48, -14.08],
  // Western bulge (Mchinji) and Zambia border north to Chitipa
  [33.10, -14.02],
  [32.70, -13.86],
  [32.74, -13.56],
  [32.92, -13.22],
  [33.12, -12.88],
  [33.24, -12.48],
  [33.34, -12.06],
  [33.40, -11.58],
  [33.32, -11.12],
  [33.44, -10.76],
  [33.54, -10.36],
  [33.38, -10.04],
  [33.12, -9.80],
  [32.74, -9.62],
  [32.84, -9.46],
];

/**
 * Geographically faithful Lake Malawi shoreline polygon [lng, lat].
 * Ends accurately at Mangochi (-14.42°S, 35.24°E) with the Nankumba Peninsula / Cape Maclear
 * dividing the Southwest Arm (Chipoka/Mua) and Southeast Arm (Monkey Bay/Mangochi).
 */
export const LAKE_MALAWI_LL: [number, number][] = [
  // Northern tip (Songwe / Matema, Tanzania)
  [33.94, -9.58],
  [34.04, -9.50],
  [34.25, -9.62],
  [34.43, -9.82],
  [34.53, -10.08],
  // Eastern shoreline (Tanzania -> Mozambique -> Makanjira)
  [34.58, -10.46],
  [34.65, -10.82],
  [34.79, -11.30],
  [34.78, -11.78],
  [34.86, -12.24],
  [34.81, -12.70],
  [34.88, -13.10],
  [34.94, -13.48],
  [35.03, -13.71],
  [35.15, -13.98],
  [35.24, -14.21],
  [35.28, -14.36],
  // Southern tip at Mangochi / Shire River outlet
  [35.24, -14.42],
  [35.18, -14.40],
  [35.09, -14.29],
  [34.99, -14.16],
  // Monkey Bay -> Cape Maclear (Nankumba Peninsula)
  [34.92, -14.08],
  [34.89, -14.02],
  [34.84, -14.01],
  [34.81, -14.12],
  [34.86, -14.26],
  // Southwest Arm curving around Chipoka -> Senga Bay
  [34.77, -14.34],
  [34.60, -14.22],
  [34.52, -13.99],
  [34.62, -13.75],
  [34.54, -13.62],
  [34.42, -13.42],
  // Central & northern western shoreline
  [34.32, -13.15],
  [34.30, -12.93],
  [34.24, -12.74],
  [34.11, -12.51],
  [34.14, -12.14],
  [34.18, -11.83],
  [34.29, -11.61],
  [34.26, -11.42],
  [34.18, -11.20],
  [34.23, -11.11],
  [34.29, -10.82],
  [34.21, -10.62],
  [34.25, -10.44],
  [34.04, -10.16],
  [33.94, -9.93],
];

/**
 * Lake Malombe (shallow expansion of the Shire River south of Mangochi).
 */
export const LAKE_MALOMBE_LL: [number, number][] = [
  [35.21, -14.58],
  [35.28, -14.58],
  [35.31, -14.66],
  [35.29, -14.75],
  [35.22, -14.76],
  [35.19, -14.68],
];

/**
 * Lake Chilwa (endorheic lake east of Zomba Plateau on the Mozambique border).
 */
export const LAKE_CHILWA_LL: [number, number][] = [
  [35.63, -15.10],
  [35.75, -15.08],
  [35.84, -15.18],
  [35.83, -15.34],
  [35.79, -15.46],
  [35.68, -15.49],
  [35.58, -15.42],
  [35.56, -15.27],
  [35.60, -15.16],
];

/**
 * Lake Chiuta (shallow border lake northeast of Lake Chilwa).
 */
export const LAKE_CHIUTA_LL: [number, number][] = [
  [35.82, -14.71],
  [35.88, -14.72],
  [35.90, -14.84],
  [35.86, -14.95],
  [35.79, -14.93],
  [35.78, -14.80],
];

export const LIKOMA_ISLAND_LL: [number, number][] = [
  [34.71, -12.02],
  [34.77, -12.03],
  [34.76, -12.10],
  [34.69, -12.08],
];

export const CHIZUMULU_ISLAND_LL: [number, number][] = [
  [34.60, -11.99],
  [34.64, -12.00],
  [34.63, -12.05],
  [34.59, -12.04],
];

/**
 * Shire River flowing southward from Lake Malawi's outlet at Mangochi through Lake Malombe,
 * Liwonde, Kapichira Falls / Majete, Chikwawa, Elephant Marsh, Chiromo, and Nsanje to Marka.
 */
export const SHIRE_RIVER_LL: [number, number][] = [
  [35.24, -14.42],
  [35.26, -14.48],
  [35.25, -14.58],
  [35.24, -14.75],
  [35.22, -14.90],
  [35.23, -15.07],
  [35.10, -15.22],
  [34.93, -15.40],
  [34.81, -15.58],
  [34.76, -15.74],
  [34.75, -15.90],
  [34.80, -16.03],
  [34.92, -16.18],
  [35.02, -16.36],
  [35.14, -16.55],
  [35.20, -16.74],
  [35.26, -16.92],
  [35.23, -17.12],
];

interface PeakModel {
  lat: number;
  lng: number;
  height: number;
  radius: number;
}

const ELEVATION_PEAKS: PeakModel[] = [
  { lat: -15.94, lng: 35.62, height: 1.55, radius: 0.28 }, // Mount Mulanje (Sapitwa 3002m)
  { lat: -10.55, lng: 33.80, height: 1.32, radius: 0.44 }, // Nyika Plateau (2600m)
  { lat: -15.36, lng: 35.30, height: 0.96, radius: 0.23 }, // Zomba Plateau (2087m)
  { lat: -14.32, lng: 34.33, height: 0.90, radius: 0.30 }, // Dedza / Chongoni
  { lat: -11.58, lng: 33.82, height: 0.84, radius: 0.50 }, // Viphya Plateau
  { lat: -9.66, lng: 33.42, height: 0.78, radius: 0.32 }, // Misuku Hills
  { lat: -14.90, lng: 34.62, height: 0.72, radius: 0.30 }, // Kirk Range
  { lat: -13.38, lng: 34.00, height: 0.58, radius: 0.24 }, // Ntchisi Forest Reserve
  { lat: -16.08, lng: 35.14, height: 0.48, radius: 0.24 }, // Thyolo Highlands
  { lat: -15.79, lng: 35.02, height: 0.52, radius: 0.24 }, // Blantyre / Shire Highlands
  { lat: -12.90, lng: 33.45, height: 0.36, radius: 0.55 }, // Central plateau
  { lat: -13.98, lng: 33.76, height: 0.32, radius: 0.50 }, // Lilongwe plain
];

/**
 * Computes organic 3D terrain elevation (world Y units) with real highland massifs and FBM ridge carving.
 */
export function sampleMalawiElevation(lat: number, lng: number): number {
  let h = 0.22;

  for (const peak of ELEVATION_PEAKS) {
    const dLat = (lat - peak.lat) / peak.radius;
    const dLng = (lng - peak.lng) / (peak.radius * 1.1);
    h += peak.height * Math.exp(-(dLat * dLat + dLng * dLng));
  }

  // Organic domain-warped FBM & ridged multifractal detail (zero periodic stripes!)
  const warpX = fbm2D(lng * 1.8 + 4.1, lat * 1.8 - 2.3, 3) * 0.45;
  const warpY = fbm2D(lng * 1.8 - 1.7, lat * 1.8 + 5.9, 3) * 0.45;
  const fbm = fbm2D(lng * 3.1 + warpX, lat * 3.1 + warpY, 4);
  const ridges = ridgedFbm2D(lng * 2.4 - warpY * 0.5, lat * 2.4 + warpX * 0.5, 4);

  h += (fbm - 0.45) * 0.34 + ridges * 0.26;

  // Lower Shire Valley depression
  if (lat < -15.95 && lng > 34.65 && lng < 35.38) {
    const t = Math.min(1, (-15.95 - lat) / 0.85);
    h *= 1 - 0.62 * t;
  }

  // Gentle slope downward toward Lake Malawi rift shoreline
  if (lat > -14.45 && lng > 34.05) {
    const distToCoast = Math.max(0, 34.55 - lng);
    h *= Math.min(1, 0.38 + distToCoast * 1.05);
  }

  return Math.max(0.1, h);
}

/**
 * Exact surface height matching MalawiMap3D displaced relief mesh so border rim & pins sit flush.
 */
export function sampleWorldTerrainY(lat: number, lng: number): number {
  return sampleMalawiElevation(lat, lng) * 0.68 + 0.26;
}

export function isPointInPolygonLL(
  lng: number,
  lat: number,
  polygon: [number, number][]
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const intersect =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export type MapStageId = 'overview' | 'north' | 'central' | 'south';

export interface CameraStagePreset {
  id: MapStageId;
  label: string;
  regionSlug: 'all' | 'northern-region' | 'central-region' | 'southern-region';
  pos: [number, number, number];
  target: [number, number, number];
  scrollStart: number;
  scrollEnd: number;
}

// Tuned to frame Malawi large, dramatic, and prominent across the center of the viewport (like reference).
export const MAP_CAMERA_STAGES: CameraStagePreset[] = [
  {
    id: 'overview',
    label: 'Malawi Overview',
    regionSlug: 'all',
    pos: [-1.1, 16.5, 16.8],
    target: [-0.35, 0.2, 0.25],
    scrollStart: 0.0,
    scrollEnd: 0.16,
  },
  {
    id: 'north',
    label: 'Northern Region',
    regionSlug: 'northern-region',
    pos: [-1.9, 9.6, 1.2],
    target: [-0.65, 0.45, -5.2],
    scrollStart: 0.16,
    scrollEnd: 0.44,
  },
  {
    id: 'central',
    label: 'Central Region',
    regionSlug: 'central-region',
    pos: [-2.1, 9.8, 5.8],
    target: [-0.35, 0.35, -0.3],
    scrollStart: 0.44,
    scrollEnd: 0.72,
  },
  {
    id: 'south',
    label: 'Southern Region',
    regionSlug: 'southern-region',
    pos: [-0.8, 10.2, 12.6],
    target: [0.95, 0.4, 5.3],
    scrollStart: 0.72,
    scrollEnd: 1.0,
  },
];

export function getActiveStageFromProgress(progress: number): CameraStagePreset {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = MAP_CAMERA_STAGES.length - 1; i >= 0; i--) {
    if (p >= MAP_CAMERA_STAGES[i].scrollStart) {
      return MAP_CAMERA_STAGES[i];
    }
  }
  return MAP_CAMERA_STAGES[0];
}

// ============================================================================
// Projective Homography & Viewport Transform for the Photorealistic 3D Map
// ============================================================================

export const TERRAIN_IMAGE_SIZE = {
  width: 1376,
  height: 768,
  aspect: 1376 / 768,
} as const;

/**
 * Exact normalized UV bounds enclosing the entire country of Malawi (northern Songwe tip
 * through southern Nsanje / Marka tip, western Mchinji bulge to eastern Mulanje/Nayuchi edge)
 * inside the 16:9 cosine-corrected equirectangular relief render.
 */
export const MALAWI_TERRAIN_UV_BOUNDS = {
  minU: 0.395,
  maxU: 0.605,
  minV: 0.045,
  maxV: 0.945,
} as const;

/**
 * Exact cosine-corrected equirectangular projection parameters used to render the
 * 1376x768 3D relief map directly from authoritative WGS84 coordinates.
 * Guarantees true north-south / east-west proportions, Lake Malawi ending strictly at
 * Mangochi (~-14.42°S, 35.24°E), and exact alignment for all destination pins and rivers.
 */
export const TERRAIN_PROJECTION = {
  centerLng: 34.3,
  northLat: -9.38,
  southLat: -17.13,
  topV: 0.05,
  bottomV: 0.94,
  cosCenterLat: Math.cos((-13.25 * Math.PI) / 180),
} as const;

export interface TerrainUV {
  u: number;
  v: number;
}

/**
 * Projects a real WGS84 coordinate onto normalized image coordinates [0..1, 0..1]
 * using the exact cosine-corrected equirectangular projection of the 1376x768 terrain image.
 */
export function latLngToTerrainUV(lat: number, lng: number): TerrainUV {
  const latSpan = TERRAIN_PROJECTION.northLat - TERRAIN_PROJECTION.southLat; // positive 7.75°
  const vSpan = TERRAIN_PROJECTION.bottomV - TERRAIN_PROJECTION.topV; // 0.89
  const pixelsPerDegLat = (TERRAIN_IMAGE_SIZE.height * vSpan) / latSpan;
  const pixelsPerDegLng = pixelsPerDegLat * TERRAIN_PROJECTION.cosCenterLat;

  const u =
    0.5 + ((lng - TERRAIN_PROJECTION.centerLng) * pixelsPerDegLng) / TERRAIN_IMAGE_SIZE.width;
  const v =
    TERRAIN_PROJECTION.topV + ((TERRAIN_PROJECTION.northLat - lat) / latSpan) * vSpan;

  return { u, v };
}

export interface TerrainCameraTarget {
  id: MapStageId;
  focusU: number;
  focusV: number;
  scale: number; // Multiplier on top of safe overview fit scale
  anchorProgress: number;
}

/**
 * Smooth camera targets in normalized terrain-image UV space for the scroll-driven journey.
 * `scale = 1.0` shows the complete, uncropped country inside viewport safe bounds.
 */
export const TERRAIN_CAMERA_STAGES: readonly TerrainCameraTarget[] = [
  { id: 'overview', focusU: 0.5, focusV: 0.495, scale: 1.0, anchorProgress: 0.0 },
  { id: 'north', focusU: 0.47, focusV: 0.21, scale: 1.85, anchorProgress: 0.32 },
  { id: 'central', focusU: 0.475, focusV: 0.47, scale: 1.85, anchorProgress: 0.64 },
  { id: 'south', focusU: 0.545, focusV: 0.72, scale: 1.9, anchorProgress: 0.96 },
];

export function interpolateTerrainCamera(progress: number): {
  focusU: number;
  focusV: number;
  scale: number;
} {
  const p = Math.max(0, Math.min(1, progress));
  let idx = 0;
  for (let i = 0; i < TERRAIN_CAMERA_STAGES.length - 1; i++) {
    if (p >= TERRAIN_CAMERA_STAGES[i].anchorProgress) idx = i;
  }
  const nextIdx = Math.min(TERRAIN_CAMERA_STAGES.length - 1, idx + 1);
  const a = TERRAIN_CAMERA_STAGES[idx];
  const b = TERRAIN_CAMERA_STAGES[nextIdx];
  const span = Math.max(0.0001, b.anchorProgress - a.anchorProgress);
  const rawT = Math.max(0, Math.min(1, (p - a.anchorProgress) / span));
  const t = rawT * rawT * (3 - 2 * rawT);

  return {
    focusU: a.focusU + (b.focusU - a.focusU) * t,
    focusV: a.focusV + (b.focusV - a.focusV) * t,
    scale: a.scale + (b.scale - a.scale) * t,
  };
}

export interface TerrainSafeInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export function getTerrainSafeInsets(containerW: number, containerH: number): TerrainSafeInsets {
  // Mobile landscape phones (short viewport height regardless of width)
  if (containerH < 500) {
    return {
      top: 68,
      bottom: 72,
      left: 16,
      right: 56,
    };
  }
  if (containerW >= 768) {
    return {
      top: 74,
      bottom: containerH >= 780 ? 156 : 138,
      left: Math.min(340, containerW * 0.24),
      right: 72,
    };
  }
  // Dedicated portrait mobile insets matching compact top regional strip & bottom category strip
  return {
    top: Math.min(168, Math.max(150, containerH * 0.2)),
    bottom: 92,
    left: 14,
    right: 52,
  };
}

export interface TerrainViewportTransform {
  baseW: number;
  baseH: number;
  scale: number;
  fitScale: number;
  tx: number;
  ty: number;
}

/**
 * Computes exact pixel placement of the 16:9 terrain image layer inside any viewport size.
 * At `zoomMultiplier === 1.0`, guarantees the complete country of Malawi (Songwe north tip
 * through Nsanje south tip) fits inside the safe unobstructed viewport band with original
 * 16:9 aspect ratio preserved and zero distortion.
 */
export function computeTerrainTransform(
  containerW: number,
  containerH: number,
  focusU: number,
  focusV: number,
  zoomMultiplier: number,
  dragX: number,
  dragY: number,
  isDesktop: boolean
): TerrainViewportTransform {
  const baseW = Math.max(containerW, containerH * TERRAIN_IMAGE_SIZE.aspect);
  const baseH = baseW / TERRAIN_IMAGE_SIZE.aspect;

  const insets = getTerrainSafeInsets(containerW, containerH);
  const availW = Math.max(180, containerW - insets.left - insets.right);
  const availH = Math.max(200, containerH - insets.top - insets.bottom);

  const malawiW = (MALAWI_TERRAIN_UV_BOUNDS.maxU - MALAWI_TERRAIN_UV_BOUNDS.minU) * baseW;
  const malawiH = (MALAWI_TERRAIN_UV_BOUNDS.maxV - MALAWI_TERRAIN_UV_BOUNDS.minV) * baseH;

  // Contain-fit scale for the full Malawi country silhouette inside safe viewport bounds
  const fitScale = Math.min(availW / malawiW, availH / malawiH, isDesktop ? 1.08 : 1.0);
  const scale = fitScale * zoomMultiplier;

  const renderedW = baseW * scale;
  const renderedH = baseH * scale;

  const centerX = insets.left + availW * 0.5;
  const centerY = insets.top + availH * 0.5;

  let tx = centerX - focusU * renderedW + dragX;
  let ty = centerY - focusV * renderedH + dragY;

  // Smooth C1-continuous boundary clamp based on actual overflow beyond the container.
  // Eliminates the sudden teleport glitch that occurred when crossing zoomMultiplier = 1.15
  // (especially noticeable transitioning Full Malawi <-> Northern Malawi on desktop & mobile).
  const smoothStep = (edge0: number, edge1: number, x: number): number => {
    const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  const overflowX = renderedW - containerW;
  const overflowY = renderedH - containerH;

  if (overflowX > 0) {
    const blendX = smoothStep(0, Math.max(1, containerW * 0.4), overflowX);
    const clampedX = Math.min(0, Math.max(containerW - renderedW, tx));
    tx = tx + (clampedX - tx) * blendX;
  }
  if (overflowY > 0) {
    const blendY = smoothStep(0, Math.max(1, containerH * 0.4), overflowY);
    const clampedY = Math.min(0, Math.max(containerH - renderedH, ty));
    ty = ty + (clampedY - ty) * blendY;
  }

  return { baseW, baseH, scale, fitScale, tx, ty };
}

export function projectTerrainUVToScreen(
  u: number,
  v: number,
  transform: TerrainViewportTransform
): { x: number; y: number } {
  return {
    x: transform.tx + u * transform.baseW * transform.scale,
    y: transform.ty + v * transform.baseH * transform.scale,
  };
}

