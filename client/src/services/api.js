// client/src/services/api.js
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';
const TOKEN_KEY = 'aft.access_token';

// ─── Token storage helpers ────────────────────────────────
// localStorage is fine for dev. For a hardened production app you'd
// move the refresh token to an httpOnly cookie to blunt XSS. The
// access token can stay in memory + localStorage for this scope.
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// ─── Axios instance ──────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20_000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor: attach JWT ─────────────────────
api.interceptors.request.use(
  (config) => {
    const token = tokenStore.get();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: unwrap + handle 401 ───────────
// A registered callback lets AuthContext react to "session expired"
// without creating a circular import between api.js and AuthContext.
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (response) => response.data, // drop axios's envelope; return the {success,data} object

  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;

    // 401 on any route except login/register → session dead, log out.
    if (status === 401 && !error.config?.url?.startsWith('/auth/')) {
      tokenStore.clear();
      onUnauthorized?.();
    }

    // Normalize the error shape so every caller sees the same thing.
    const message =
      payload?.error?.message ||
      (status === 0 || !status ? 'Network error — is the server running?' : null) ||
      error.message ||
      'Something went wrong';

    const normalized = new Error(message);
    normalized.status = status;
    normalized.details = payload?.error?.details ?? null;
    return Promise.reject(normalized);
  }
);

export default api;