const API_BASE = String(import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');

export function apiUrl(path) {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  if (!API_BASE) return path;
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

export function installApiBase() {
  if (!API_BASE || typeof window === 'undefined' || window.__visaigoFetchPatched) return;
  window.__visaigoFetchPatched = true;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    if (typeof input === 'string' && (input.startsWith('/api') || input.startsWith('/uploads') || input.startsWith('/socket.io'))) {
      return originalFetch(apiUrl(input), init);
    }
    if (input instanceof Request) {
      const url = new URL(input.url, window.location.origin);
      if (url.origin === window.location.origin && (url.pathname.startsWith('/api') || url.pathname.startsWith('/uploads'))) {
        return originalFetch(new Request(apiUrl(`${url.pathname}${url.search}`), input), init);
      }
    }
    return originalFetch(input, init);
  };
}

export { API_BASE };
