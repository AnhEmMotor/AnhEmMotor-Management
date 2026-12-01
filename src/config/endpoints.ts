export const API_BASE_URL = (
  import.meta.env.VITE_PUBLIC_API_URL_FOR_BROWSER_CLIENT?.trim() ||
  (import.meta.env.DEV ? 'http://127.0.0.1:5000' : '')
).replace(/\/+$/, '');

export const STORE_BASE_URL = (
  import.meta.env.VITE_PUBLIC_STORE_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '')
).replace(/\/+$/, '');
