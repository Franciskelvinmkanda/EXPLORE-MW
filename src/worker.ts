type WorkerEnv = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  API_ORIGIN?: string;
};

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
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
} satisfies ExportedHandler<Env>;
