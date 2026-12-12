// Offline Weather Cache Engine with Service Worker Integration
// Provides persistent storage for the last successfully loaded forecast
import { DayForecast, GlobalModelComparison, SatelliteDataPoint } from '../types';
import { Province34 } from '../data/provinces34';

const CACHE_STORAGE_KEY = 'goodeather_latest_forecast_snapshot_v1';
const CACHE_TIMESTAMP_KEY = 'goodeather_last_sync_timestamp';

export interface CachedWeatherSnapshot {
  date: string;
  timestamp: number;
  formattedTimestamp: string;
  forecast: DayForecast;
  globalModels?: GlobalModelComparison[];
  satelliteData?: SatelliteDataPoint[];
  selectedProvince?: {
    id: string;
    name: string;
    nameEn: string;
  };
  isFromOfflineCache: boolean;
}

/**
 * Register Service Worker for offline capability
 */
export async function registerGoodEatherServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    console.info('[GoodEather] Service Worker not supported in this environment');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });

    console.info('[GoodEather] Service Worker registered successfully with scope:', registration.scope);

    // Listen for updates
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.info('[GoodEather] New offline cache version available');
          }
        });
      }
    });

    return registration;
  } catch (error) {
    console.warn('[GoodEather] Service Worker registration failed:', error);
    return null;
  }
}

/**
 * Save the most recent successfully loaded weather data snapshot
 */
export function saveRecentWeatherSnapshot(params: {
  date: string;
  forecast: DayForecast;
  globalModels?: GlobalModelComparison[];
  satelliteData?: SatelliteDataPoint[];
  selectedProvince?: Province34;
}): void {
  if (typeof window === 'undefined') return;

  try {
    const now = Date.now();
    const snapshot: CachedWeatherSnapshot = {
      date: params.date,
      timestamp: now,
      formattedTimestamp: new Date(now).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }),
      forecast: params.forecast,
      globalModels: params.globalModels,
      satelliteData: params.satelliteData,
      selectedProvince: params.selectedProvince ? {
        id: params.selectedProvince.id,
        name: params.selectedProvince.name,
        nameEn: params.selectedProvince.nameEn
      } : undefined,
      isFromOfflineCache: true
    };

    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(snapshot));
    localStorage.setItem(CACHE_TIMESTAMP_KEY, now.toString());
  } catch (err) {
    console.warn('[GoodEather] Failed to save weather snapshot to offline storage:', err);
  }
}

/**
 * Retrieve the last successfully cached weather data snapshot
 */
export function getRecentWeatherSnapshot(): CachedWeatherSnapshot | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw) as CachedWeatherSnapshot;
    data.isFromOfflineCache = true;
    return data;
  } catch (err) {
    console.warn('[GoodEather] Failed to parse cached weather snapshot:', err);
    return null;
  }
}

/**
 * Get the timestamp of the last successful synchronization
 */
export function getLastWeatherSyncTimestamp(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const ts = localStorage.getItem(CACHE_TIMESTAMP_KEY);
    if (!ts) return null;
    const date = new Date(parseInt(ts, 10));
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return null;
  }
}
