import type { ApiClient } from './types';

/** Talks to the Express API (`apps/api`). */
export function createHttpClient(baseUrl: string): ApiClient {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${baseUrl}/api${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? `Request failed (${res.status})`);
    }
    return res.status === 204 ? (undefined as T) : res.json();
  }

  return {
    mode: 'live',
    list: (c) => request(`/${c}`),
    create: (c, input) => request(`/${c}`, { method: 'POST', body: JSON.stringify(input) }),
    update: (c, id, patch) => request(`/${c}/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    replace: (c, id, input) => request(`/${c}/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
    remove: (c, id) => request(`/${c}/${id}`, { method: 'DELETE' }),
    reset: () => request('/demo/reset', { method: 'POST' }),
  };
}
