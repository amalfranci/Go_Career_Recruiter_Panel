const rawApi = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
export const API_BASE_URL = String(rawApi).trim().replace(/\/+$/, '');

const rawApp = import.meta.env.VITE_APP_BASE_URL;
export const APP_BASE_URL =
  (rawApp ? String(rawApp).trim().replace(/\/+$/, '') : '') ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8080');
