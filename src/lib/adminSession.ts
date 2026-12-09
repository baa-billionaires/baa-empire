/**
 * Pure in-memory administrator Bearer session holder.
 * Tokens never touch localStorage or sessionStorage and synchronize across React contexts.
 */

const ADMIN_TOKEN_SYNC_EVENT = 'baa-admin-token-sync';

let currentAdminToken: string | null = null;
let bridgeInstalled = false;

export function getInMemoryAdminToken(): string | null {
  return currentAdminToken;
}

export function setInMemoryAdminToken(token: string | null): void {
  const normalized = token && token.trim().length > 0 ? token.trim() : null;
  currentAdminToken = normalized;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<{ token: string | null }>(ADMIN_TOKEN_SYNC_EVENT, {
        detail: { token: normalized }
      })
    );
  }
}

export function subscribeAdminTokenSync(listener: (token: string | null) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<{ token: string | null }>;
    listener(custom.detail?.token ?? null);
  };
  window.addEventListener(ADMIN_TOKEN_SYNC_EVENT, handler);
  return () => window.removeEventListener(ADMIN_TOKEN_SYNC_EVENT, handler);
}

export function getAdminAuthHeaders(extraHeaders?: HeadersInit): Record<string, string> {
  const merged: Record<string, string> = {};
  if (extraHeaders instanceof Headers) {
    extraHeaders.forEach((value, key) => {
      merged[key] = value;
    });
  } else if (Array.isArray(extraHeaders)) {
    extraHeaders.forEach(([key, value]) => {
      merged[key] = value;
    });
  } else if (extraHeaders) {
    Object.assign(merged, extraHeaders);
  }

  if (currentAdminToken && !merged.Authorization && !merged.authorization) {
    merged.Authorization = `Bearer ${currentAdminToken}`;
  }
  return merged;
}

/**
 * Installs a lightweight same-origin fetch wrapper that attaches the active
 * in-memory administrator Bearer token only when an administrator has signed in
 * and no explicit Authorization header was already supplied.
 */
export function installAdminFetchBridge(): void {
  if (bridgeInstalled || typeof window === 'undefined' || typeof window.fetch !== 'function') {
    return;
  }
  bridgeInstalled = true;
  const nativeFetch = window.fetch.bind(window);

  const wrappedFetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const token = currentAdminToken;
    if (!token) {
      return nativeFetch(input, init);
    }

    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const isSameOriginApi =
      urlStr.startsWith('/api/') ||
      (typeof window.location !== 'undefined' && urlStr.startsWith(`${window.location.origin}/api/`));

    if (!isSameOriginApi) {
      return nativeFetch(input, init);
    }

    const existingHeaders = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
    if (!existingHeaders.has('Authorization')) {
      existingHeaders.set('Authorization', `Bearer ${token}`);
    }

    return nativeFetch(input, {
      ...init,
      headers: existingHeaders
    });
  };

  try {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'fetch');
    if (descriptor && descriptor.configurable === false && !descriptor.writable && !descriptor.set) {
      return;
    }
    Object.defineProperty(window, 'fetch', {
      value: wrappedFetch,
      configurable: true,
      writable: true,
      enumerable: true
    });
  } catch {
    // Environment locks window.fetch; explicit getAdminAuthHeaders() remains active cleanly
  }
}
