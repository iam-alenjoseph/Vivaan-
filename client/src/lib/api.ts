import { handleStaticApi } from './staticApi';

const TOKEN_KEY = 'vivaan_admin_token';

function isStaticHosting(): boolean {
  if (import.meta.env.VITE_STATIC_MODE === 'true') return true;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return (
    host.endsWith('.free.nf') ||
    host.endsWith('.infinityfreeapp.com') ||
    host.endsWith('.epizy.com') ||
    host.endsWith('.rf.gd') ||
    host.endsWith('.github.io')
  );
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  if (isStaticHosting()) {
    try {
      return (await handleStaticApi(path, options)) as T;
    } catch (err) {
      throw new ApiError(err instanceof Error ? err.message : 'Request failed', 400);
    }
  }

  const { auth = false, headers = {}, body, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!(body instanceof FormData) && body && !reqHeaders.has('Content-Type')) {
    reqHeaders.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getAuthToken();
    if (token) reqHeaders.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, {
    ...rest,
    headers: reqHeaders,
    body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

export async function uploadImages(files: FileList | File[]): Promise<string[]> {
  if (isStaticHosting()) {
    // Convert picked images to local data URLs for browser-mode previews on static hosting
    const readers = Array.from(files).map(
      (file) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Could not read file'));
          reader.readAsDataURL(file);
        })
    );
    return Promise.all(readers);
  }

  const formData = new FormData();
  Array.from(files).forEach((file) => formData.append('images', file));
  const data = await api<{ urls: string[] }>('/api/admin/upload', {
    method: 'POST',
    auth: true,
    body: formData,
  });
  return data.urls;
}
