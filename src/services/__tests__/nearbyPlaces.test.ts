import { describe, expect, it, vi } from 'vitest';
import { distanceBetweenMetres, findNearbyPlaces, isInsideMalawi } from '../nearbyPlaces';

describe('nearby places discovery', () => {
  it('recognises locations inside Malawi only', () => {
    expect(isInsideMalawi(-15.79, 35.01)).toBe(true);
    expect(isInsideMalawi(38.9, -77.0)).toBe(false);
  });

  it('calculates distance between coordinates in metres', () => {
    expect(distanceBetweenMetres({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })).toBeGreaterThan(111_000);
    expect(distanceBetweenMetres({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })).toBeLessThan(112_000);
  });

  it('returns named nearby hotels and attractions sorted by distance', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({
      elements: [
        { type: 'node', id: 2, lat: -15.80, lon: 35.02, tags: { name: 'Nearby Hotel', tourism: 'hotel' } },
        { type: 'way', id: 3, center: { lat: -15.81, lon: 35.03 }, tags: { name: 'Local Museum', tourism: 'museum' } },
        { type: 'node', id: 4, lat: -15.82, lon: 35.04, tags: { amenity: 'restaurant' } },
      ],
    }), { status: 200 }));
    const results = await findNearbyPlaces(-15.79, 35.01, 5_000, fetcher as typeof fetch);
    expect(results.map((place) => place.name)).toEqual(['Nearby Hotel', 'Local Museum']);
    expect(results[0].category).toBe('accommodation');
    expect(results[1].category).toBe('attraction');
    expect(results[0].distanceMetres).toBeLessThan(results[1].distanceMetres);
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it('reuses recent nearby results for the same search centre and radius', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ elements: [] }), { status: 200 }));
    await findNearbyPlaces(-15.21, 34.51, 2_000, fetcher as typeof fetch);
    await findNearbyPlaces(-15.21, 34.51, 2_000, fetcher as typeof fetch);
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it('refuses to query outside Malawi', async () => {
    const fetcher = vi.fn();
    await expect(findNearbyPlaces(38.9, -77.0, 5_000, fetcher as typeof fetch)).rejects.toThrow('currently available for locations in Malawi');
    expect(fetcher).not.toHaveBeenCalled();
  });
});
