export type NearbyPlaceCategory = 'attraction' | 'accommodation' | 'food' | 'heritage' | 'viewpoint';

export interface NearbyPlace {
  id: string;
  name: string;
  category: NearbyPlaceCategory;
  latitude: number;
  longitude: number;
  distanceMetres: number;
  address: string;
  website?: string;
  phone?: string;
  openingHours?: string;
  osmUrl: string;
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

export function isInsideMalawi(latitude: number, longitude: number): boolean {
  return latitude >= -17.2 && latitude <= -9.3 && longitude >= 32.6 && longitude <= 35.95;
}

export function distanceBetweenMetres(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadius = 6_371_000;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const lat1 = radians(from.latitude);
  const lat2 = radians(to.latitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function classify(tags: Record<string, string>): NearbyPlaceCategory | null {
  const tourism = tags.tourism;
  if (['hotel', 'hostel', 'guest_house', 'apartment', 'chalet', 'camp_site', 'caravan_site', 'alpine_hut', 'motel'].includes(tourism)) {
    return 'accommodation';
  }
  if (['restaurant', 'cafe', 'fast_food', 'food_court'].includes(tags.amenity)) return 'food';
  if (['museum', 'gallery', 'attraction', 'zoo', 'aquarium', 'theme_park'].includes(tourism)) return 'attraction';
  if (tags.historic) return 'heritage';
  if (tourism === 'viewpoint') return 'viewpoint';
  return null;
}

const nearbyCache = new Map<string, { expiresAt: number; places: NearbyPlace[] }>();

export async function findNearbyPlaces(
  latitude: number,
  longitude: number,
  radiusMetres = 10_000,
  fetcher: typeof fetch = fetch,
): Promise<NearbyPlace[]> {
  if (!isInsideMalawi(latitude, longitude)) {
    throw new Error('Nearby discovery is currently available for locations in Malawi.');
  }
  if (![2_000, 5_000, 10_000, 25_000].includes(radiusMetres)) {
    throw new Error('Choose a supported search radius.');
  }

  const cacheKey = `${latitude.toFixed(4)}|${longitude.toFixed(4)}|${radiusMetres}`;
  const cached = nearbyCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.places;

  const around = `around:${radiusMetres},${latitude},${longitude}`;
  const query = `[out:json][timeout:25];(
    nwr(${around})["tourism"~"hotel|hostel|guest_house|apartment|chalet|camp_site|caravan_site|alpine_hut|motel|attraction|museum|gallery|zoo|aquarium|theme_park|viewpoint"];
    nwr(${around})["amenity"~"restaurant|cafe|fast_food|food_court"];
    nwr(${around})["historic"];
  );out center tags;`;
  const response = await fetcher('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', Accept: 'application/json' },
    body: new URLSearchParams({ data: query }).toString(),
  });
  if (!response.ok) throw new Error('The nearby places service is busy. Please try again shortly.');

  const payload = (await response.json()) as OverpassResponse;
  const origin = { latitude, longitude };
  const places = (payload.elements ?? []).flatMap((element) => {
    const tags = element.tags ?? {};
    const name = tags.name || tags['name:en'];
    const point: { latitude: number; longitude: number } | null = element.type === 'node'
      ? typeof element.lat === 'number' && typeof element.lon === 'number'
        ? { latitude: element.lat, longitude: element.lon }
        : null
      : element.center && typeof element.center.lat === 'number' && typeof element.center.lon === 'number'
        ? { latitude: element.center.lat, longitude: element.center.lon }
        : null;
    const category = classify(tags);
    if (!name || !point || !category) return [];
    const distanceMetres = distanceBetweenMetres(origin, point);
    return [{
      id: `${element.type}-${element.id}`,
      name,
      category,
      latitude: point.latitude,
      longitude: point.longitude,
      distanceMetres,
      address: [tags['addr:street'], tags['addr:city'] || tags['addr:town'] || tags['addr:village']].filter(Boolean).join(', '),
      website: tags.website || tags['contact:website'],
      phone: tags.phone || tags['contact:phone'],
      openingHours: tags.opening_hours,
      osmUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
    }];
  });

  const unique = new Map<string, NearbyPlace>();
  for (const place of places) {
    const key = `${place.name.toLocaleLowerCase()}|${place.category}`;
    const existing = unique.get(key);
    if (!existing || place.distanceMetres < existing.distanceMetres) unique.set(key, place);
  }
  const sorted = [...unique.values()].sort((a, b) => a.distanceMetres - b.distanceMetres).slice(0, 40);
  nearbyCache.set(cacheKey, { expiresAt: Date.now() + 5 * 60 * 1000, places: sorted });
  return sorted;
}

export function formatDistance(distanceMetres: number): string {
  if (distanceMetres < 1_000) return `${Math.round(distanceMetres)} m`;
  return `${(distanceMetres / 1_000).toFixed(1)} km`;
}
