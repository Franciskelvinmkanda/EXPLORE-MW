import { describe, expect, it } from 'vitest';
import {
  CATEGORY_META,
  fetchAllPaginatedPages,
  getReferenceDestinations,
  REFERENCE_DATASET_STATS,
  type ApiDestinationDTO,
  type DestinationCategory,
  type PaginatedResponse,
} from '../destinationsApi';
import { isWithinMalawiBbox } from '../../data/malawiGeography';

describe('destinationsApi pagination & coordinate integrity', () => {
  it('fetches all 3 paginated API pages instead of stopping at 20 records', async () => {
    const all = getReferenceDestinations();
    const calls: string[] = [];

    const mockFetch: typeof fetch = async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      calls.push(url);
      const parsed = new URL(url, 'https://api.example');
      const page = Number(parsed.searchParams.get('page') || '1');
      const size = 20;
      const start = (page - 1) * size;
      const slice = all.slice(start, start + size);
      const payload: PaginatedResponse<ApiDestinationDTO> = {
        count: all.length,
        next: start + size < all.length ? `https://api.example/api/v1/destinations/?page=${page + 1}&page_size=${size}` : null,
        previous: page > 1 ? `https://api.example/api/v1/destinations/?page=${page - 1}&page_size=${size}` : null,
        results: slice,
      };
      return new Response(JSON.stringify(payload), { status: 200 });
    };

    const result = await fetchAllPaginatedPages<ApiDestinationDTO>(
      'https://api.example/api/v1/destinations/?page=1&page_size=20',
      mockFetch
    );

    expect(calls).toHaveLength(3);
    expect(result.pagesFetched).toBe(3);
    expect(result.totalReported).toBe(44);
    expect(result.items).toHaveLength(44);
  });

  it('contains 44 published destinations with exactly 31 verified coordinates and 13 unverified nulls', () => {
    const all = getReferenceDestinations();
    expect(all).toHaveLength(44);
    expect(REFERENCE_DATASET_STATS.verifiedCount).toBe(31);
    expect(REFERENCE_DATASET_STATS.unverifiedCount).toBe(13);

    const verified = all.filter((d) => d.location.coordinates_verified);
    const unverified = all.filter((d) => !d.location.coordinates_verified);

    expect(verified).toHaveLength(31);
    expect(unverified).toHaveLength(13);

    for (const d of verified) {
      expect(typeof d.location.latitude).toBe('number');
      expect(typeof d.location.longitude).toBe('number');
      expect(isWithinMalawiBbox(d.location.latitude!, d.location.longitude!)).toBe(true);
    }

    for (const d of unverified) {
      expect(d.location.latitude).toBeNull();
      expect(d.location.longitude).toBeNull();
    }
  });

  it('qualifies strictly the 31 verified destinations for map pins with unique ids and slugs', () => {
    const all = getReferenceDestinations();
    const plottedPins = all.filter(
      (d) =>
        d.location.coordinates_verified &&
        typeof d.location.latitude === 'number' &&
        typeof d.location.longitude === 'number'
    );

    expect(plottedPins).toHaveLength(31);
    expect(new Set(plottedPins.map((d) => d.id)).size).toBe(31);
    expect(new Set(plottedPins.map((d) => d.slug)).size).toBe(31);
    expect(plottedPins.some((d) => d.slug === 'nankoma-island')).toBe(true);
  });

  it('maps every real destination category to a distinct pin colour', () => {
    const all = getReferenceDestinations();
    const realCategories = Array.from(
      new Set(all.map((d) => d.destination_type))
    ) as DestinationCategory[];

    expect(realCategories.sort()).toEqual([
      'culture',
      'heritage',
      'lakeshore',
      'mountains',
      'wildlife',
    ]);

    const colours = realCategories.map((cat) => CATEGORY_META[cat].pinColor);
    expect(new Set(colours).size).toBe(realCategories.length);
  });
});
