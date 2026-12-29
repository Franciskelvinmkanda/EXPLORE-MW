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
    expect(result.totalReported).toBe(56);
    expect(result.items).toHaveLength(56);
  });

  it('contains 56 catalogue destinations with 41 verified coordinates and 15 unverified nulls', () => {
    const all = getReferenceDestinations();
    expect(all).toHaveLength(56);
    expect(REFERENCE_DATASET_STATS.verifiedCount).toBe(41);
    expect(REFERENCE_DATASET_STATS.unverifiedCount).toBe(15);

    const verified = all.filter((d) => d.location.coordinates_verified);
    const unverified = all.filter((d) => !d.location.coordinates_verified);

    expect(verified).toHaveLength(41);
    expect(unverified).toHaveLength(15);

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

    expect(plottedPins).toHaveLength(41);
    expect(new Set(plottedPins.map((d) => d.id)).size).toBe(41);
    expect(new Set(plottedPins.map((d) => d.slug)).size).toBe(41);
    expect(plottedPins.some((d) => d.slug === 'nankoma-island')).toBe(true);
  });

  it('only shows destination-specific photos with photographer and licence attribution', () => {
    const all = getReferenceDestinations();
    const pictured = all.filter((destination) => destination.images.length > 0);
    expect(pictured.map((destination) => destination.slug).sort()).toEqual([
      'cape-maclear',
      'chichiri-museum',
      'chongoni-rock-art-area',
      'kande-beach',
      'likoma-island',
      'liwonde-national-park',
      'mandala-house',
      'mount-mulanje',
      'nyika-national-park',
      'zomba-plateau',
    ]);
    for (const destination of pictured) {
      expect(destination.images[0].source_name).toBeTruthy();
      expect(destination.images[0].licence_note).toBeTruthy();
      expect(destination.images[0].source_url).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
    expect(new Set(pictured.map((destination) => destination.images[0].url)).size).toBe(pictured.length);
  });

  it('adds newly discovered places only when their map coordinates are verified', () => {
    const all = getReferenceDestinations();
    for (const slug of [
      'kande-beach',
      'dedza-pottery',
      'lilongwe-wildlife-centre',
      'nkhoma-mountain',
      'mandala-house',
      'chichiri-museum',
      'michiru-mountain',
      'chimwenya-game-park',
      'mwaya-beach',
      'maleri-island',
    ]) {
      const place = all.find((destination) => destination.slug === slug);
      expect(place).toBeDefined();
      expect(place?.location.coordinates_verified).toBe(true);
      expect(typeof place?.location.latitude).toBe('number');
      expect(typeof place?.location.longitude).toBe('number');
      expect(isWithinMalawiBbox(place!.location.latitude!, place!.location.longitude!)).toBe(true);
    }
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
