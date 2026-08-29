/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RouteRecord, TagumLocation, TransportKey, TransportType } from '../types';
import rawRoutes from './routes.json';
import { TAGUM_LOCATIONS, OUTSIDE_TAGUM_PLACES } from './tagumLocations';

export const INITIAL_ROUTES: RouteRecord[] = (rawRoutes as unknown as RouteRecord[]).map((r) => ({
  ...r,
  estimatedTimeString: r.estimatedTimeString || `${r.estimatedTimeMin}–${r.estimatedTimeMax} min`,
}));

export const TRANSPORT_MODES: {
  key: TransportKey;
  type: TransportType;
  icon: string;
  label: string;
  description: string;
  badge: string;
}[] = [
  {
    key: 'motorcycle',
    type: 'Motorcycle',
    icon: '🏍️',
    label: 'Motorcycle',
    description: 'Motorcycle transit across Tagum City streets and direct routes',
    badge: 'Direct & Fast',
  },
  {
    key: 'tricycle',
    type: 'Tricycle',
    icon: '🛺',
    label: 'Tricycle',
    description: 'Standard motorized tricycle transit across city streets & hubs',
    badge: 'Popular Local Choice',
  },
];

/**
 * Checks whether a given place query is located outside Tagum City.
 */
export function isOutsideTagumCity(query: string): boolean {
  if (!query) return false;
  const normalized = query.toLowerCase().trim();
  return OUTSIDE_TAGUM_PLACES.some(
    (place) => normalized === place || normalized.includes(place)
  );
}

/**
 * Find location object by ID or name
 */
export function findLocation(idOrName: string): TagumLocation | undefined {
  if (!idOrName) return undefined;
  const normalized = idOrName.toLowerCase().trim();
  return TAGUM_LOCATIONS.find(
    (loc) =>
      loc.id.toLowerCase() === normalized ||
      loc.name.toLowerCase() === normalized ||
      (loc.shortName && loc.shortName.toLowerCase() === normalized) ||
      loc.name.toLowerCase().includes(normalized)
  );
}

/**
 * Normalizes location match between route records and locations
 */
function locationMatches(routeLocText: string, targetLoc: TagumLocation): boolean {
  const normRoute = routeLocText.toLowerCase().trim();
  const normTarget = targetLoc.name.toLowerCase().trim();
  const normShort = (targetLoc.shortName || '').toLowerCase().trim();
  return (
    normRoute === normTarget ||
    (normShort.length > 0 && normRoute.includes(normShort)) ||
    normTarget.includes(normRoute) ||
    (normShort.length > 0 && normShort.includes(normRoute))
  );
}

/**
 * Finds all available routes between origin and destination.
 * Matches bidirectionally if an exact reverse route is not explicitly overridden.
 */
export function findRoutesBetween(
  originLoc: TagumLocation,
  destLoc: TagumLocation,
  transportFilter?: TransportKey | 'ALL',
  customRoutes: RouteRecord[] = []
): RouteRecord[] {
  const allRoutes = [...customRoutes, ...INITIAL_ROUTES];

  const matched = allRoutes.filter((route) => {
    const isDirect =
      (route.originId === originLoc.id && route.destinationId === destLoc.id) ||
      (locationMatches(route.origin, originLoc) && locationMatches(route.destination, destLoc));

    const isReverse =
      (route.originId === destLoc.id && route.destinationId === originLoc.id) ||
      (locationMatches(route.origin, destLoc) && locationMatches(route.destination, originLoc));

    if (!isDirect && !isReverse) return false;

    if (transportFilter && transportFilter !== 'ALL') {
      return route.transportation === transportFilter;
    }
    return true;
  });

  // Deduplicate by transportation type preferring direct matches
  const byTransport = new Map<TransportKey, RouteRecord>();
  for (const r of matched) {
    if (!byTransport.has(r.transportation)) {
      byTransport.set(r.transportation, r);
    } else if (
      (r.originId === originLoc.id && r.destinationId === destLoc.id) ||
      locationMatches(r.origin, originLoc)
    ) {
      byTransport.set(r.transportation, r);
    }
  }

  return Array.from(byTransport.values());
}

/**
 * Approximate travel distance between two points if explicit route record is missing,
 * based on coordinate distance scaled to Tagum City's geography (approx 10km span).
 */
export function estimateApproximateDistanceKm(
  locA: TagumLocation,
  locB: TagumLocation
): number {
  const dx = (locA.mapCoord.x - locB.mapCoord.x) * 0.1;
  const dy = (locA.mapCoord.y - locB.mapCoord.y) * 0.1;
  const straight = Math.sqrt(dx * dx + dy * dy);
  // Add road curvature factor
  return Math.max(1.0, Math.round(straight * 1.35 * 10) / 10);
}
