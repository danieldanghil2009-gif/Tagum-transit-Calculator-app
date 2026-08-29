/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  FavoriteTrip,
  FuelPriceHistoryItem,
  FuelPriceRecord,
  RecentTrip,
  RouteRecord,
  TransportKey,
  VehicleCostSettings,
} from '../types';

const STORAGE_KEYS = {
  RECENT_TRIPS: 'tagum_fare_recent_trips_v1',
  FAVORITES: 'tagum_fare_favorites_v1',
  CUSTOM_ROUTES: 'tagum_fare_custom_routes_v1',
  USER_PREFS: 'tagum_fare_user_prefs_v1',
  FUEL_PRICES: 'tagum_fare_fuel_prices_v1',
  FUEL_HISTORY: 'tagum_fare_fuel_history_v1',
  VEHICLE_SETTINGS: 'tagum_fare_vehicle_settings_v1',
};

export const DEFAULT_FUEL_PRICES: FuelPriceRecord = {
  pricePerLiter: 60.0,
  unit: 'PHP/L',
  source: 'To be verified',
  lastUpdated: 'August 28, 2026',
  isSample: true,
};

export const DEFAULT_FUEL_HISTORY: FuelPriceHistoryItem[] = [
  {
    id: 'fh-1',
    date: 'August 28, 2026',
    pricePerLiter: 60.0,
    source: 'Tagum Station Survey (Sample)',
    note: 'SAMPLE DATA — NOT CURRENT OFFICIAL PRICE',
  },
  {
    id: 'fh-2',
    date: 'August 21, 2026',
    pricePerLiter: 59.0,
    source: 'Tagum Station Survey (Sample)',
    note: 'SAMPLE DATA — Weekly sample baseline',
  },
  {
    id: 'fh-3',
    date: 'August 14, 2026',
    pricePerLiter: 58.0,
    source: 'Tagum Station Survey (Sample)',
    note: 'SAMPLE DATA — Weekly sample baseline',
  },
];

export const DEFAULT_VEHICLE_SETTINGS: Record<TransportKey, VehicleCostSettings> = {
  motorcycle: {
    fuelType: 'gasoline',
    kmPerLiter: 35, // Example assumption: 35 km/L
    operatingCostPerKm: 2.0, // Maintenance, oil, tires, repairs, depreciation: ₱2.00/km
    profitMarginPercent: 30, // Example profit margin: 30% — adjustable
    capacity: 1, // Max passengers: 1
  },
  tricycle: {
    fuelType: 'gasoline',
    kmPerLiter: 20, // Example assumption: 20 km/L
    operatingCostPerKm: 3.0, // Maintenance, oil, tires, repairs, depreciation: ₱3.00/km
    profitMarginPercent: 30, // Example profit margin: 30% — adjustable
    capacity: 4, // Max passengers: 4
  },
};

const isStorageAvailable = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
};

export interface UserPreferences {
  defaultPassengerType: 'student' | 'regular';
  disclaimerDismissed?: boolean;
}

export function getRecentTrips(): RecentTrip[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.RECENT_TRIPS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load recent trips', err);
    return [];
  }
}

export function saveRecentTrip(trip: Omit<RecentTrip, 'id' | 'timestamp'>): RecentTrip {
  const newTrip: RecentTrip = {
    ...trip,
    id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: Date.now(),
  };

  if (!isStorageAvailable()) return newTrip;

  try {
    const current = getRecentTrips();
    // Filter out identical origin & destination from the top, prepend new one, limit to 20
    const filtered = current.filter(
      (t) => !(t.originId === trip.originId && t.destinationId === trip.destinationId && t.transportType === trip.transportType)
    );
    const updated = [newTrip, ...filtered].slice(0, 20);
    window.localStorage.setItem(STORAGE_KEYS.RECENT_TRIPS, JSON.stringify(updated));
    return newTrip;
  } catch (err) {
    console.error('Failed to save recent trip', err);
    return newTrip;
  }
}

export function clearRecentTrips(): void {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.RECENT_TRIPS);
  } catch (err) {
    console.error('Failed to clear recent trips', err);
  }
}

export function getFavoriteTrips(): FavoriteTrip[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load favorite trips', err);
    return [];
  }
}

export function addFavoriteTrip(
  trip: Omit<FavoriteTrip, 'id' | 'createdAt'>
): FavoriteTrip {
  const newFav: FavoriteTrip = {
    ...trip,
    id: `fav_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: Date.now(),
  };

  if (!isStorageAvailable()) return newFav;

  try {
    const current = getFavoriteTrips();
    const filtered = current.filter(
      (f) => !(f.originId === trip.originId && f.destinationId === trip.destinationId)
    );
    const updated = [newFav, ...filtered];
    window.localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
    return newFav;
  } catch (err) {
    console.error('Failed to add favorite trip', err);
    return newFav;
  }
}

export function removeFavoriteTrip(id: string): void {
  if (!isStorageAvailable()) return;
  try {
    const current = getFavoriteTrips();
    const updated = current.filter((f) => f.id !== id);
    window.localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to remove favorite trip', err);
  }
}

export function isFavoriteTrip(originId: string, destinationId: string): boolean {
  const current = getFavoriteTrips();
  return current.some(
    (f) =>
      (f.originId === originId && f.destinationId === destinationId) ||
      (f.originId === destinationId && f.destinationId === originId)
  );
}

export function getCustomRoutes(): RouteRecord[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CUSTOM_ROUTES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load custom routes', err);
    return [];
  }
}

export function saveCustomRoute(route: RouteRecord): void {
  if (!isStorageAvailable()) return;
  try {
    const current = getCustomRoutes();
    const existingIndex = current.findIndex((r) => r.routeId === route.routeId);
    let updated: RouteRecord[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = route;
    } else {
      updated = [route, ...current];
    }
    window.localStorage.setItem(STORAGE_KEYS.CUSTOM_ROUTES, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save custom route', err);
  }
}

export function getUserPreferences(): UserPreferences {
  if (!isStorageAvailable()) return { defaultPassengerType: 'student' };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.USER_PREFS);
    if (!raw) return { defaultPassengerType: 'student' };
    return JSON.parse(raw);
  } catch {
    return { defaultPassengerType: 'student' };
  }
}

export function saveUserPreferences(prefs: Partial<UserPreferences>): void {
  if (!isStorageAvailable()) return;
  try {
    const current = getUserPreferences();
    const merged = { ...current, ...prefs };
    window.localStorage.setItem(STORAGE_KEYS.USER_PREFS, JSON.stringify(merged));
  } catch (err) {
    console.error('Failed to save user prefs', err);
  }
}

/**
 * Fuel Price Database Storage
 */
export function getFuelPrices(): FuelPriceRecord {
  if (!isStorageAvailable()) return DEFAULT_FUEL_PRICES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.FUEL_PRICES);
    if (!raw) return DEFAULT_FUEL_PRICES;
    const parsed = JSON.parse(raw);
    return {
      pricePerLiter: typeof parsed.pricePerLiter === 'number' ? parsed.pricePerLiter : DEFAULT_FUEL_PRICES.pricePerLiter,
      unit: parsed.unit || 'PHP/L',
      source: parsed.source || 'To be verified',
      lastUpdated: parsed.lastUpdated || DEFAULT_FUEL_PRICES.lastUpdated,
      isSample: parsed.isSample !== undefined ? parsed.isSample : true,
    };
  } catch (err) {
    console.error('Failed to load fuel prices', err);
    return DEFAULT_FUEL_PRICES;
  }
}

export function saveFuelPrices(prices: Partial<FuelPriceRecord>): FuelPriceRecord {
  const current = getFuelPrices();
  const updated: FuelPriceRecord = {
    ...current,
    ...prices,
  };

  if (!isStorageAvailable()) return updated;

  try {
    window.localStorage.setItem(STORAGE_KEYS.FUEL_PRICES, JSON.stringify(updated));

    // Also auto-append to Fuel Price History if price changed
    if (prices.pricePerLiter !== undefined && prices.pricePerLiter !== current.pricePerLiter) {
      addFuelPriceHistoryItem({
        date: updated.lastUpdated || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        pricePerLiter: updated.pricePerLiter,
        source: updated.source,
        note: updated.isSample ? 'SAMPLE DATA — NOT CURRENT OFFICIAL PRICE' : 'Manual Update',
      });
    }

    return updated;
  } catch (err) {
    console.error('Failed to save fuel prices', err);
    return updated;
  }
}

export function getFuelPriceHistory(): FuelPriceHistoryItem[] {
  if (!isStorageAvailable()) return DEFAULT_FUEL_HISTORY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.FUEL_HISTORY);
    if (!raw) return DEFAULT_FUEL_HISTORY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_FUEL_HISTORY;
  } catch (err) {
    console.error('Failed to load fuel price history', err);
    return DEFAULT_FUEL_HISTORY;
  }
}

export function addFuelPriceHistoryItem(
  item: Omit<FuelPriceHistoryItem, 'id'>
): FuelPriceHistoryItem[] {
  const newItem: FuelPriceHistoryItem = {
    ...item,
    id: `fh_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
  };

  if (!isStorageAvailable()) return [newItem, ...DEFAULT_FUEL_HISTORY];

  try {
    const current = getFuelPriceHistory();
    const updated = [newItem, ...current].slice(0, 30);
    window.localStorage.setItem(STORAGE_KEYS.FUEL_HISTORY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to add fuel price history', err);
    return [newItem];
  }
}

/**
 * Vehicle Fuel Efficiency & Operating Cost Settings
 */
export function getVehicleSettings(): Record<TransportKey, VehicleCostSettings> {
  if (!isStorageAvailable()) return DEFAULT_VEHICLE_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.VEHICLE_SETTINGS);
    if (!raw) return DEFAULT_VEHICLE_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      motorcycle: {
        ...DEFAULT_VEHICLE_SETTINGS.motorcycle,
        ...(parsed.motorcycle || {}),
      },
      tricycle: {
        ...DEFAULT_VEHICLE_SETTINGS.tricycle,
        ...(parsed.tricycle || {}),
      },
    };
  } catch (err) {
    console.error('Failed to load vehicle settings', err);
    return DEFAULT_VEHICLE_SETTINGS;
  }
}

export function saveVehicleSettings(
  settings: Partial<Record<TransportKey, Partial<VehicleCostSettings>>>
): Record<TransportKey, VehicleCostSettings> {
  const current = getVehicleSettings();
  const updated: Record<TransportKey, VehicleCostSettings> = {
    motorcycle: {
      ...current.motorcycle,
      ...(settings.motorcycle || {}),
    },
    tricycle: {
      ...current.tricycle,
      ...(settings.tricycle || {}),
    },
  };

  if (!isStorageAvailable()) return updated;

  try {
    window.localStorage.setItem(STORAGE_KEYS.VEHICLE_SETTINGS, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to save vehicle settings', err);
    return updated;
  }
}

export function resetVehicleSettings(): Record<TransportKey, VehicleCostSettings> {
  if (isStorageAvailable()) {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.VEHICLE_SETTINGS);
    } catch {
      // ignore
    }
  }
  return DEFAULT_VEHICLE_SETTINGS;
}

