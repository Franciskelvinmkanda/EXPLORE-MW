type WorkerEnv = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  API_ORIGIN?: string;
};

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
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
