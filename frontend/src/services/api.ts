import axios from 'axios';

const envApiUrl = (import.meta.env.VITE_API_URL || '').trim();
const isCapacitorNative =
  typeof window !== 'undefined' && Boolean((window as any).Capacitor?.isNativePlatform?.());
const isLocalDevServer =
  typeof window !== 'undefined' &&
  !isCapacitorNative &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
  ['3000', '4173', '5173'].includes(window.location.port);

export const API_BASE_URL = envApiUrl || (isLocalDevServer ? 'http://localhost:8000/api/v1' : '');
export const isApiConfigured = Boolean(API_BASE_URL);

export const api = axios.create({
  baseURL: API_BASE_URL || undefined,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for Auth token header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agri_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
