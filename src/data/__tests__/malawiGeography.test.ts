import { describe, expect, it } from 'vitest';
import {
  computeTerrainTransform,
  fbm2D,
  getActiveStageFromProgress,
  interpolateTerrainCamera,
  LAKE_CHILWA_LL,
  LAKE_MALAWI_LL,
  LAKE_MALOMBE_LL,
  latLngToTerrainUV,
  latLngToWorld,
  MALAWI_BORDER_LL,
  projectTerrainUVToScreen,
  ridgedFbm2D,
  sampleMalawiElevation,
  sampleWorldTerrainY,
  SHIRE_RIVER_LL,
} from '../malawiGeography';
import { getReferenceDestinations } from '../../services/destinationsApi';

describe('malawiGeography projection and relief model', () => {
  it('projects north-to-south and west-to-east consistently', () => {
    const nyika = latLngToWorld(-10.55, 33.80);
    const lilongwe = latLngToWorld(-13.98, 33.79);
    const mulanje = latLngToWorld(-15.94, 35.62);

    // North has more negative Z than South in Three.js XZ coordinates
    expect(nyika.z).toBeLessThan(lilongwe.z);
    expect(lilongwe.z).toBeLessThan(mulanje.z);

    // East has larger X than West
    expect(mulanje.x).toBeGreaterThan(lilongwe.x);
  });

  it('produces valid polygon bounds and higher elevation for real peaks', () => {
    expect(MALAWI_BORDER_LL.length).toBeGreaterThan(60);
    const mulanjeHeight = sampleMalawiElevation(-15.94, 35.62);
    const nyikaHeight = sampleMalawiElevation(-10.55, 33.80);
    const shireLowland = sampleMalawiElevation(-16.65, 35.12);

    expect(mulanjeHeight).toBeGreaterThan(shireLowland);
    expect(nyikaHeight).toBeGreaterThan(shireLowland);
  });

  it('enforces real Lake Malawi endpoints, Shire River continuity, and southern Malawi geography', () => {
    const lakeLats = LAKE_MALAWI_LL.map(([, lat]) => lat);
    const lakeNorth = Math.max(...lakeLats);
    const lakeSouth = Math.min(...lakeLats);

    // Lake Malawi must span from ~9.5°S north to ~14.42°S at Mangochi — NOT down to Nsanje (-17.1°)
    expect(lakeNorth).toBeGreaterThan(-9.6);
    expect(lakeNorth).toBeLessThan(-9.4);
    expect(lakeSouth).toBeGreaterThan(-14.5);
    expect(lakeSouth).toBeLessThan(-14.3);

    // Shire River starts at Lake Malawi's southern outlet (Mangochi) and ends at Marka/Nsanje
    expect(SHIRE_RIVER_LL[0][0]).toBeCloseTo(35.24, 1);
    expect(SHIRE_RIVER_LL[0][1]).toBeCloseTo(-14.42, 1);
    const shireEndLat = SHIRE_RIVER_LL[SHIRE_RIVER_LL.length - 1][1];
    expect(shireEndLat).toBeLessThan(-17.0);

    // Lake Malombe, Zomba Plateau, Lake Chilwa, and Mount Mulanje all lie strictly south of Lake Malawi
    const malombeAvgLat =
      LAKE_MALOMBE_LL.reduce((sum, [, lat]) => sum + lat, 0) / LAKE_MALOMBE_LL.length;
    const chilwaAvgLat =
      LAKE_CHILWA_LL.reduce((sum, [, lat]) => sum + lat, 0) / LAKE_CHILWA_LL.length;
    expect(malombeAvgLat).toBeLessThan(lakeSouth);
    expect(chilwaAvgLat).toBeLessThan(-15.0);

    const mangochiUV = latLngToTerrainUV(-14.42, 35.24);
    const capeMaclearUV = latLngToTerrainUV(-14.02, 34.85);
    const zombaUV = latLngToTerrainUV(-15.33, 35.32);
    const chilwaUV = latLngToTerrainUV(-15.30, 35.70);
    const mulanjeUV = latLngToTerrainUV(-15.92, 35.65);

    expect(capeMaclearUV.v).toBeLessThan(mangochiUV.v);
    expect(zombaUV.v).toBeGreaterThan(mangochiUV.v);
    expect(chilwaUV.u).toBeGreaterThan(zombaUV.u);
    expect(mulanjeUV.v).toBeGreaterThan(zombaUV.v);
  });

  it('generates bounded organic noise and consistent shared world terrain heights', () => {
    const fbmSample = fbm2D(12.4, -5.8, 5);
    const ridgeSample = ridgedFbm2D(12.4, -5.8, 4);

    expect(Number.isFinite(fbmSample)).toBe(true);
    expect(fbmSample).toBeGreaterThanOrEqual(0);
    expect(fbmSample).toBeLessThanOrEqual(1);

    expect(Number.isFinite(ridgeSample)).toBe(true);
    expect(ridgeSample).toBeGreaterThanOrEqual(0);
    expect(ridgeSample).toBeLessThanOrEqual(1);

    const borderPoint = MALAWI_BORDER_LL[0];
    const elev = sampleMalawiElevation(borderPoint[1], borderPoint[0]);
    const worldY = sampleWorldTerrainY(borderPoint[1], borderPoint[0]);
    expect(worldY).toBeCloseTo(elev * 0.68 + 0.26, 6);
    expect(sampleWorldTerrainY(-15.94, 35.62)).toBeGreaterThan(
      sampleWorldTerrainY(-16.65, 35.12)
    );
  });

  it('projects all 41 verified destinations accurately onto the photorealistic 3D terrain image', () => {
    const verified = getReferenceDestinations().filter(
      (d) =>
        d.location.coordinates_verified &&
        typeof d.location.latitude === 'number' &&
        typeof d.location.longitude === 'number'
    );
    expect(verified).toHaveLength(41);

    for (const dest of verified) {
      const uv = latLngToTerrainUV(dest.location.latitude!, dest.location.longitude!);
      expect(uv.u).toBeGreaterThan(0.39);
      expect(uv.u).toBeLessThan(0.61);
      expect(uv.v).toBeGreaterThan(0.045);
      expect(uv.v).toBeLessThan(0.945);
    }

    const nyika = latLngToTerrainUV(-10.55, 33.8);
    const lilongwe = latLngToTerrainUV(-13.98, 33.79);
    const mulanje = latLngToTerrainUV(-15.94, 35.62);
    expect(nyika.v).toBeLessThan(lilongwe.v);
    expect(lilongwe.v).toBeLessThan(mulanje.v);
    expect(mulanje.u).toBeGreaterThan(lilongwe.u);
  });

  it('frames the entire country of Malawi (North to South, West to East) unobstructed on desktop, laptop, and mobile', () => {
    const overview = interpolateTerrainCamera(0);
    const south = interpolateTerrainCamera(0.96);
    expect(south.scale).toBeGreaterThan(overview.scale);
    expect(south.focusV).toBeGreaterThan(overview.focusV);

    const viewports = [
      { name: 'desktop', w: 1440, h: 900, isDesktop: true, minY: 64, maxY: 750 },
      { name: 'laptop', w: 1280, h: 720, isDesktop: true, minY: 64, maxY: 590 },
      { name: 'tablet', w: 768, h: 1024, isDesktop: true, minY: 64, maxY: 874 },
      { name: 'mobile-large', w: 430, h: 932, isDesktop: false, minY: 152, maxY: 842 },
      { name: 'mobile', w: 390, h: 844, isDesktop: false, minY: 152, maxY: 754 },
      { name: 'mobile-small', w: 360, h: 640, isDesktop: false, minY: 146, maxY: 552 },
      { name: 'mobile-landscape', w: 844, h: 390, isDesktop: false, minY: 64, maxY: 322 },
    ];

    for (const vp of viewports) {
      const t = computeTerrainTransform(vp.w, vp.h, overview.focusU, overview.focusV, 1, 0, 0, vp.isDesktop);
      const north = projectTerrainUVToScreen(0.45, 0.052, t);
      const southTip = projectTerrainUVToScreen(0.556, 0.938, t);
      const westBulge = projectTerrainUVToScreen(0.398, 0.56, t);
      const eastEdge = projectTerrainUVToScreen(0.598, 0.80, t);

      expect(north.y, `${vp.name} northern tip below header`).toBeGreaterThanOrEqual(vp.minY);
      expect(southTip.y, `${vp.name} southern tip above category bar`).toBeLessThanOrEqual(vp.maxY);
      expect(westBulge.x, `${vp.name} west bulge visible`).toBeGreaterThanOrEqual(0);
      expect(eastEdge.x, `${vp.name} east edge visible`).toBeLessThanOrEqual(vp.w);
    }
  });

  it('maps scroll progress cleanly across overview, north, central, and south', () => {
    expect(getActiveStageFromProgress(0.0).id).toBe('overview');
    expect(getActiveStageFromProgress(0.25).id).toBe('north');
    expect(getActiveStageFromProgress(0.55).id).toBe('central');
    expect(getActiveStageFromProgress(0.88).id).toBe('south');
  });
});
