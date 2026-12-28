const API_BASE = ((import.meta as any).env?.VITE_API_BASE_URL as string | undefined)
  ?.replace(/\/$/, "") || "/api/v1";

let csrf = "";

function resolveApiPath(path: string): string {
  const aliases: Array<[RegExp, string]> = [
    [/^\/destinations(?=\/|\?|$)/, "/catalog/destinations"],
    [/^\/accommodation(?=\/|\?|$)/, "/catalog/accommodations"],
    [/^\/experiences(?=\/|\?|$)/, "/catalog/experiences"],
    [/^\/guides(?=\/|\?|$)/, "/catalog/guides"],
    [/^\/providers(?=\/|\?|$)/, "/catalog/businesses"],
    [/^\/businesses\/me\/?$/, "/catalog/my/businesses/"],
    [/^\/businesses\/([^/]+)\/branches\/([^/]+)\/?$/, "/catalog/my/locations/$2/"],
    [/^\/businesses\/([^/]+)\/branches\/?$/, "/catalog/my/locations/"],
    [/^\/businesses\/([^/]+)\/?$/, "/catalog/my/businesses/$1/"],
    [/^\/businesses\/?$/, "/catalog/my/businesses/"],
  ];
  for (const [pattern, replacement] of aliases) {
    if (pattern.test(path)) return path.replace(pattern, replacement);
  }
  return path;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const response = await fetch(`${API_BASE}/auth/csrf/`, { credentials: "include" });
    if (response.ok) {
      const payload = await response.json();
      csrf = payload.csrfToken || "";
    }
  }

  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (csrf && !["GET", "HEAD", "OPTIONS"].includes(method)) {
    headers.set("X-CSRFToken", csrf);
  }

  const endpoint = resolveApiPath(path);
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.detail || body.message || body.error?.message || JSON.stringify(body);
    } catch {
      // Keep the status-based message for non-JSON responses.
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;

  const payload = await response.json();
  if (path.startsWith("/auth/") && payload && typeof payload === "object" && "user" in payload) {
    return payload.user as T;
  }
  if (payload && typeof payload === "object" && Array.isArray(payload.results)) {
    return payload.results as T;
  }
  return payload as T;
}


/** Fetch every page of a paginated public catalogue through the configured API proxy. */
export async function apiAll<T>(path: string): Promise<T[]> {
  const endpoint = resolveApiPath(path);
  const requestUrl = `${API_BASE}${endpoint}`;
  const results: T[] = [];
  let pageUrl: string | null = requestUrl;
  const visited = new Set<string>();

  while (pageUrl) {
    if (visited.has(pageUrl)) throw new Error("The API returned a repeated pagination link.");
    visited.add(pageUrl);
    const response: Response = await fetch(pageUrl, { credentials: "include" });
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const body = await response.json();
        message = body.detail || body.message || body.error?.message || JSON.stringify(body);
      } catch {
        // Keep the status-based message for non-JSON responses.
      }
      throw new Error(message);
    }

    const payload: unknown = await response.json();
    if (Array.isArray(payload)) {
      results.push(...payload);
      pageUrl = null;
    } else if (payload && typeof payload === "object" && "results" in payload && Array.isArray((payload as {results: unknown[]}).results)) {
      results.push(...(payload as {results: T[]}).results);
      const next = (payload as {next?: string | null}).next;
      if (next) {
        const nextSearch: string = new URL(next, window.location.origin).search;
        pageUrl = `${requestUrl}${nextSearch}`;
      } else {
        pageUrl = null;
      }
    } else {
      throw new Error("The API returned an unexpected catalogue response.");
    }
  }

  return results;
}
