type WorkerEnv = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  API_ORIGIN?: string;
  GOOGLE_MAPS_API_KEY?: string;
};

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    // Keep the Google API key server-side; browsers receive only short-lived photo URLs.
    if (url.pathname.startsWith('/places/')) {
      if (request.method !== 'GET') return Response.json({ detail: 'Method not allowed.' }, { status: 405, headers: { Allow: 'GET' } });
      if (!env.GOOGLE_MAPS_API_KEY) return Response.json({ detail: 'Google Places is not configured.' }, { status: 503 });
      if (url.pathname === '/places/search') {
        const query = (url.searchParams.get('query') || '').trim();
        if (query.length < 3 || query.length > 180) return Response.json({ detail: 'Provide a place search between 3 and 180 characters.' }, { status: 400 });
        try {
          const upstream = await fetch('https://places.googleapis.com/v1/places:searchText', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY, 'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.photos' },
            body: JSON.stringify({ textQuery: query, regionCode: 'MW', maxResultCount: 3 }),
          });
          if (!upstream.ok) {
            console.error(JSON.stringify({ message: 'Google Places search failed', status: upstream.status }));
            return Response.json({ detail: 'Place photo search is temporarily unavailable.' }, { status: upstream.status >= 500 ? 502 : upstream.status });
          }
          const data = await upstream.json() as {
            places?: Array<{ id?: string; displayName?: { text?: string }; formattedAddress?: string; photos?: Array<{ name?: string; authorAttributions?: Array<{ displayName?: string; uri?: string }> }> }>;
          };
          const places = (data.places || []).slice(0, 3).map((place) => ({
            id: place.id || '', displayName: place.displayName?.text || '', formattedAddress: place.formattedAddress || '',
            photos: (place.photos || []).slice(0, 3).filter((photo) => Boolean(photo.name)).map((photo) => ({
              name: photo.name, authorAttributions: (photo.authorAttributions || []).map((author) => ({ displayName: author.displayName || '', uri: author.uri || '' })),
            })),
          }));
          return Response.json({ places }, { headers: { 'Cache-Control': 'no-store' } });
        } catch (error) {
          console.error(JSON.stringify({ message: 'Google Places search request failed', error: error instanceof Error ? error.message : String(error) }));
          return Response.json({ detail: 'Place photo search is temporarily unavailable.' }, { status: 502 });
        }
      }
      if (url.pathname === '/places/photo') {
        const name = url.searchParams.get('name') || '';
        if (!/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(name)) return Response.json({ detail: 'Invalid Google photo reference.' }, { status: 400 });
        try {
          const photoUrl = new URL(`https://places.googleapis.com/v1/${name}/media`);
          photoUrl.searchParams.set('maxWidthPx', '1600');
          photoUrl.searchParams.set('skipHttpRedirect', 'true');
          const upstream = await fetch(photoUrl, { headers: { 'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY } });
          if (!upstream.ok) return Response.json({ detail: 'This photo is no longer available. Please refresh the listing.' }, { status: upstream.status >= 500 ? 502 : upstream.status });
          const data = await upstream.json() as { photoUri?: string };
          if (!data.photoUri) return Response.json({ detail: 'No photo is available for this place.' }, { status: 404 });
          const resolved = new URL(data.photoUri);
          if (resolved.protocol !== 'https:' || !resolved.hostname.endsWith('googleusercontent.com')) return Response.json({ detail: 'Google returned an unsupported photo URL.' }, { status: 502 });
          return Response.json({ photoUri: resolved.toString() }, { headers: { 'Cache-Control': 'no-store' } });
        } catch (error) {
          console.error(JSON.stringify({ message: 'Google Places photo request failed', error: error instanceof Error ? error.message : String(error) }));
          return Response.json({ detail: 'Place photo is temporarily unavailable.' }, { status: 502 });
        }
      }
      return Response.json({ detail: 'Unknown Places endpoint.' }, { status: 404 });
    }
    const geographySources: Record<string, string> = {
      districts: 'https://bitacanalytics.r-universe.dev/mwmapdata/data/mw_level_2/json',
      regions: 'https://bitacanalytics.r-universe.dev/mwmapdata/data/mw_level_1/json',
      country: 'https://bitacanalytics.r-universe.dev/mwmapdata/data/mw_level_0/json',
      lake: 'https://bitacanalytics.r-universe.dev/mwmapdata/data/major_lakes/json',
    };
    const geographyMatch = url.pathname.match(/^\/geo\/malawi\/(districts|regions|country|lake)$/);
    if (url.pathname.startsWith('/geo/malawi/')) {
      if (request.method !== 'GET' || !geographyMatch) {
        return new Response('Invalid Malawi geography request.', { status: 400 });
      }
      const dataset = geographyMatch[1];
      const cache = (caches as unknown as { default: Cache }).default;
      const cacheKey = new Request(new URL(url.pathname, url.origin).toString());
      let cached: Response | undefined;
      try {
        cached = await cache.match(cacheKey);
      } catch {
        // Cache API availability must not block delivery of public boundary data.
      }
      if (cached) return cached;
      try {
        const upstream = await fetch(geographySources[dataset], {
          headers: { Accept: 'application/geo+json, application/json' },
        });
        if (!upstream.ok) {
          return new Response('Malawi geography data is temporarily unavailable.', { status: upstream.status });
        }
        const headers = new Headers(upstream.headers);
        headers.set('Content-Type', upstream.headers.get('Content-Type') || 'application/geo+json; charset=utf-8');
        headers.set('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000');
        headers.set('Access-Control-Allow-Origin', url.origin);
        headers.set('Cross-Origin-Resource-Policy', 'same-origin');
        headers.set('X-Content-Type-Options', 'nosniff');
        const response = new Response(upstream.body, { status: 200, headers });
        try {
          await cache.put(cacheKey, response.clone());
        } catch {
          // Return the boundary data even if edge caching is unavailable.
        }
        return response;
      } catch (error) {
        console.error(JSON.stringify({ message: 'Malawi geography source request failed', dataset, error: error instanceof Error ? error.message : String(error) }));
        return new Response('Malawi geography data is temporarily unavailable.', { status: 502 });
      }
    }
    const terrainMatch = url.pathname.match(/^\/terrain\/(\d{1,2})\/(\d{1,6})\/(\d{1,6})\.png$/);
    if (url.pathname.startsWith('/terrain/')) {
      if (request.method !== 'GET' || !terrainMatch) {
        return new Response('Invalid terrain tile request.', { status: 400 });
      }
      const [, zoomText, xText, yText] = terrainMatch;
      const zoom = Number(zoomText);
      const x = Number(xText);
      const y = Number(yText);
      const tileCount = 2 ** zoom;
      if (zoom < 0 || zoom > 15 || x < 0 || y < 0 || x >= tileCount || y >= tileCount) {
        return new Response('Terrain tile coordinates are out of range.', { status: 400 });
      }
      const cache = (caches as unknown as { default: Cache }).default;
      const cacheKey = new Request(new URL(url.pathname, url.origin).toString());
      let cached: Response | undefined;
      try {
        cached = await cache.match(cacheKey);
      } catch {
        // Cache API availability must not block delivery of public terrain tiles.
      }
      if (cached) return cached;
      try {
        const upstream = await fetch(
          `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${x}/${y}.png`,
        );
        if (!upstream.ok) {
          return new Response('Terrain tile unavailable.', { status: upstream.status });
        }
        const headers = new Headers(upstream.headers);
        headers.set('Content-Type', 'image/png');
        headers.set('Cache-Control', 'public, max-age=2592000');
        headers.set('Access-Control-Allow-Origin', '*');
        headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
        headers.set('X-Content-Type-Options', 'nosniff');
        const response = new Response(upstream.body, { status: 200, headers });
        try {
          await cache.put(cacheKey, response.clone());
        } catch {
          // Return the tile even if this runtime cannot store it in the edge cache.
        }
        return response;
      } catch {
        return new Response('Terrain tile service is temporarily unavailable.', { status: 502 });
      }
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (!env.API_ORIGIN) {
      return Response.json(
        { detail: 'The API service has not been configured yet.' },
        { status: 503 },
      );
    }
    console.log(JSON.stringify({ message: 'API proxy request', method: request.method, path: url.pathname }));
    try {
      const target = new URL(url.pathname + url.search, env.API_ORIGIN);
      const headers = new Headers(request.headers);
      headers.delete('host');
      headers.set('X-Forwarded-Proto', url.protocol.replace(':', ''));
      headers.set('X-Forwarded-Host', url.host);
      const init: RequestInit = { method: request.method, headers, redirect: 'manual' };
      if (!['GET', 'HEAD'].includes(request.method)) init.body = request.body;
      return await fetch(new Request(target, init));
    } catch (error) {
      console.error(JSON.stringify({ message: 'API origin request failed', method: request.method, path: url.pathname, error: error instanceof Error ? error.message : String(error) }));
      return Response.json({ detail: 'The API service is temporarily unavailable.' }, { status: 502 });
    }
  }
};
