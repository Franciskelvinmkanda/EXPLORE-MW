type WorkerEnv = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  API_ORIGIN?: string;
};

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    // Free, openly licensed photo search. No API key or billing is required.
    if (url.pathname === '/media/search') {
      if (request.method !== 'GET') return Response.json({ detail: 'Method not allowed.' }, { status: 405, headers: { Allow: 'GET' } });
      const query = (url.searchParams.get('query') || '').trim();
      if (query.length < 3 || query.length > 180) return Response.json({ detail: 'Provide a photo search between 3 and 180 characters.' }, { status: 400 });
      const cache = (caches as unknown as { default: Cache }).default;
      const cacheKey = new Request(new URL(`/media/search?query=${encodeURIComponent(query.toLocaleLowerCase())}`, url.origin));
      try {
        const cached = await cache.match(cacheKey);
        if (cached) return cached;
      } catch { /* Cache is an optimization only. */ }
      try {
        const upstreamUrl = new URL('https://api.openverse.org/v1/images/');
        upstreamUrl.searchParams.set('q', query);
        upstreamUrl.searchParams.set('page_size', '20');
        upstreamUrl.searchParams.set('mature', 'false');
        upstreamUrl.searchParams.set('license_type', 'commercial');
        upstreamUrl.searchParams.set('size', 'large');
        upstreamUrl.searchParams.set('filter_dead', 'true');
        const upstream = await fetch(upstreamUrl, { headers: { Accept: 'application/json' } });
        if (!upstream.ok) {
          console.error(JSON.stringify({ message: 'Openverse image search failed', status: upstream.status }));
          return Response.json({ detail: 'Open photo search is temporarily unavailable.' }, { status: 502 });
        }
        const data = await upstream.json() as { results?: Array<{
          url?: string; title?: string; creator?: string; creator_url?: string;
          foreign_landing_url?: string; license?: string; license_version?: string; license_url?: string;
          width?: number; height?: number; tags?: Array<{ name?: string }>;
        }> };
        const results = (data.results || []).filter((item) =>
          item.url?.startsWith('https://') && item.foreign_landing_url?.startsWith('https://') &&
          Boolean(item.license) && (item.width || 0) >= 800 && (item.height || 0) >= 450
        ).slice(0, 20).map((item) => ({
          url: item.url, title: item.title || '', creator: item.creator || '',
          creatorUrl: item.creator_url || '', sourceUrl: item.foreign_landing_url || '',
          license: item.license || '', licenseVersion: item.license_version || '',
          licenseUrl: item.license_url || '', tags: (item.tags || []).map((tag) => tag.name || '').filter(Boolean),
        }));
        const response = Response.json({ results }, { headers: {
          'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
          'Access-Control-Allow-Origin': url.origin,
        } });
        try { await cache.put(cacheKey, response.clone()); } catch { /* Cache unavailable. */ }
        return response;
      } catch (error) {
        console.error(JSON.stringify({ message: 'Openverse image search request failed', error: error instanceof Error ? error.message : String(error) }));
        return Response.json({ detail: 'Open photo search is temporarily unavailable.' }, { status: 502 });
      }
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
