/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CostBreakdownDetails,
  FareCalculationResult,
  RouteRecord,
  TagumLocation,
  TransportKey,
  TransportType,
  VerificationStatus,
} from '../types';
import {
  findLocation,
  findRoutesBetween,
  isOutsideTagumCity,
} from '../data/tagumRoutes';
import { TAGUM_LOCATIONS } from '../data/tagumLocations';
import {
  getCustomRoutes,
  getFuelPrices,
  getVehicleSettings,
} from './storage';

export interface FareValidationError {
  field: 'origin' | 'destination' | 'transport' | 'boundary' | 'passengers' | 'general';
  message: string;
}

/**
 * SAMPLE DATA — NOT OFFICIAL
 * Independent base fare rules for Motorcycle transportation in Tagum City.
 */
export const motorcycleFare = {
  regular: {
    baseFare: 30, // Standard short trip within 2km
    perKm: 5,
  },
  student: {
    baseFare: 24, // 20% student discount
    perKm: 4,
  },
};

/**
 * SAMPLE DATA — NOT OFFICIAL
 * Independent base fare rules for Tricycle transportation in Tagum City.
 */
export const tricycleFare = {
  regular: {
    baseFare: 20, // Standard short trip within 2km
    perKm: 3,
  },
  student: {
    baseFare: 16, // 20% student discount
    perKm: 2.5,
  },
};

export const fareData = {
  motorcycle: motorcycleFare,
  tricycle: tricycleFare,
};

/**
 * Normalizes transport string into canonical fareData key ('motorcycle' | 'tricycle').
 */
export function normalizeTransportKey(type?: string): TransportKey | undefined {
  if (!type) return undefined;
  const norm = type.toLowerCase().replace(/[^a-z]/g, '');
  if (norm.includes('moto') || norm.includes('habal') || norm === 'motorcycle') return 'motorcycle';
  if (norm.includes('tri') || norm === 'tricycle') return 'tricycle';
  return undefined;
}

/**
 * Converts transport key to user-facing display label.
 */
export function getTransportDisplayLabel(key: TransportKey | string): TransportType {
  const norm = normalizeTransportKey(key);
  return norm === 'motorcycle' ? 'Motorcycle' : 'Tricycle';
}

/**
 * Determines verification status
 */
export function getVerificationStatus(route: RouteRecord | null): VerificationStatus {
  if (!route) return 'unverified';
  if (route.verified) return 'verified';
  const src = (route.source || '').toLowerCase();
  if (src.includes('survey') || src.includes('field')) return 'survey';
  return 'unverified';
}

export function getVerificationBadgeInfo(status: VerificationStatus): {
  icon: string;
  label: string;
  badgeClass: string;
  description: string;
} {
  switch (status) {
    case 'verified':
      return {
        icon: '🟢',
        label: 'Verified',
        badgeClass: 'bg-[#F5E6EB] text-[#A95F76] border-[#E6D5DA]',
        description: 'Verified with local Tagum commuter records or fare matrix',
      };
    case 'survey':
      return {
        icon: '🟡',
        label: 'Field Survey',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        description: 'Gathered through commuter field surveys in Tagum City',
      };
    case 'unverified':
    default:
      return {
        icon: '⚪',
        label: 'Sample / Unverified',
        badgeClass: 'bg-[#FCF8F9] text-[#756A6F] border-[#E6D5DA]',
        description: 'Fare information has not yet been verified.',
      };
  }
}

export interface FareEngineInput {
  originId?: string;
  destinationId?: string;
  transportType?: string; // 'motorcycle' | 'tricycle'
  passengerType: 'student' | 'regular';
  passengerCount: number;
  simulatedGasPrice?: number; // Optional price override for what-if simulations
}

/**
 * Validates trip locations strictly within Tagum City, Davao del Norte.
 */
export function validateTripLocations(
  originQuery: string,
  destinationQuery: string
): { isValid: boolean; error?: FareValidationError; originLoc?: TagumLocation; destLoc?: TagumLocation } {
  if (isOutsideTagumCity(originQuery) || isOutsideTagumCity(destinationQuery)) {
    return {
      isValid: false,
      error: {
        field: 'boundary',
        message: 'This application currently supports transportation within Tagum City only.',
      },
    };
  }

  if (!originQuery || originQuery.trim() === '') {
    return {
      isValid: false,
      error: {
        field: 'origin',
        message: 'Please select your starting location.',
      },
    };
  }

  if (!destinationQuery || destinationQuery.trim() === '') {
    return {
      isValid: false,
      error: {
        field: 'destination',
        message: 'Please select your destination.',
      },
    };
  }

  const originLoc = findLocation(originQuery);
  const destLoc = findLocation(destinationQuery);

  if (!originLoc) {
    return {
      isValid: false,
      error: {
        field: 'origin',
        message: 'Starting location not found in Tagum City database.',
      },
    };
  }

  if (!destLoc) {
    return {
      isValid: false,
      error: {
        field: 'destination',
        message: 'Destination not found in Tagum City database.',
      },
    };
  }

  if (originLoc.id === destLoc.id) {
    return {
      isValid: false,
      error: {
        field: 'destination',
        message: 'Starting point and destination cannot be the same.',
      },
    };
  }

  return {
    isValid: true,
    originLoc,
    destLoc,
  };
}

/**
 * Computes the complete fuel-cost, operating expense, and driver-profit breakdown.
 * Considers:
 * 1. Current gasoline price (₱/L)
 * 2. Distance of the trip (km)
 * 3. Vehicle fuel efficiency (km/L)
 * 4. Operating/maintenance allowance (₱/km)
 * 5. Driver profit margin (%)
 * 6. Number of paying passengers
 * 7. Configured vehicle capacity limits
 */
export function computeTripCostBreakdown(params: {
  transportKey: TransportKey;
  distanceKm: number | null;
  gasolinePricePerLiter: number;
  fuelEfficiencyKmPerLiter: number;
  operatingCostPerKm: number;
  profitMarginPercent: number;
  passengerCount: number;
  vehicleCapacity: number;
  officialFare: number | null;
}): CostBreakdownDetails {
  const {
    distanceKm,
    gasolinePricePerLiter,
    fuelEfficiencyKmPerLiter,
    operatingCostPerKm,
    profitMarginPercent,
    passengerCount,
    vehicleCapacity,
    officialFare,
  } = params;

  const exceedsCapacity = passengerCount > vehicleCapacity;

  if (distanceKm === null || distanceKm <= 0) {
    return {
      distanceKm: null,
      hasDistance: false,
      fuelEfficiencyKmPerLiter,
      gasolinePricePerLiter,
      fuelUsedLiters: 0,
      fuelCost: 0,
      operatingCostPerKm,
      operatingCost: 0,
      subtotalCost: 0,
      profitMarginPercent,
      profitAllowance: 0,
      suggestedTotalTripRevenue: 0,
      roundedSuggestedTripFare: 0,
      roundedFareRange: undefined,
      farePerPassenger: 0,
      passengerCount,
      vehicleCapacity,
      exceedsCapacity,
      officialFare,
      officialFareDifference: null,
      officialFareNotice: undefined,
      isOfficialFareAvailable: officialFare !== null,
    };
  }

  // 1. Fuel Used = Distance ÷ Fuel Efficiency
  const fuelUsedLiters = Number((distanceKm / fuelEfficiencyKmPerLiter).toFixed(4));

  // 2. Fuel Cost = Fuel Used × Gasoline Price
  const fuelCost = Number((fuelUsedLiters * gasolinePricePerLiter).toFixed(2));

  // 3. Operating Cost = Distance × Operating Cost per km
  const operatingCost = Number((distanceKm * operatingCostPerKm).toFixed(2));

  // 4. Subtotal Operating Cost = Fuel Cost + Operating Cost
  const subtotalCost = Number((fuelCost + operatingCost).toFixed(2));

  // 5. Driver Profit Allowance = Subtotal × (Profit Margin % ÷ 100)
  const profitAllowance = Number(
    (subtotalCost * (profitMarginPercent / 100)).toFixed(2)
  );

  // 6. Total Suggested Trip Revenue = Subtotal + Profit Allowance
  const suggestedTotalTripRevenue = Number((subtotalCost + profitAllowance).toFixed(2));

  // 7. Rounded Result Range & Target
  const floorVal = Math.floor(suggestedTotalTripRevenue);
  const ceilVal = Math.ceil(suggestedTotalTripRevenue);
  const roundedFareRange = floorVal === ceilVal ? `₱${floorVal}` : `₱${floorVal}–₱${ceilVal}`;
  const roundedSuggestedTripFare = ceilVal;

  // 8. Passenger Fare = Total Trip Cost ÷ Number of paying passengers
  const validPax = Math.max(1, passengerCount);
  const rawFarePerPax = suggestedTotalTripRevenue / validPax;
  const farePerPassenger = Number(rawFarePerPax.toFixed(2));

  // 9. Official Fare Comparison
  let officialFareDifference: number | null = null;
  let officialFareNotice: string | undefined;

  if (officialFare !== null && officialFare > 0) {
    const diff = Number((Math.round(farePerPassenger) - officialFare).toFixed(2));
    officialFareDifference = diff;

    if (diff > 0) {
      officialFareNotice = `The cost-based estimate is higher than the stored official fare (₱${Math.round(farePerPassenger)} vs ₱${officialFare}).`;
    } else if (diff < 0) {
      officialFareNotice = `The cost-based estimate is lower than the stored official fare (₱${Math.round(farePerPassenger)} vs ₱${officialFare}).`;
    } else {
      officialFareNotice = `The cost-based estimate matches the stored official fare (₱${officialFare}).`;
    }
  }

  return {
    distanceKm,
    hasDistance: true,
    fuelEfficiencyKmPerLiter,
    gasolinePricePerLiter,
    fuelUsedLiters,
    fuelCost,
    operatingCostPerKm,
    operatingCost,
    subtotalCost,
    profitMarginPercent,
    profitAllowance,
    suggestedTotalTripRevenue,
    roundedSuggestedTripFare,
    roundedFareRange,
    farePerPassenger,
    passengerCount,
    vehicleCapacity,
    exceedsCapacity,
    officialFare,
    officialFareDifference,
    officialFareNotice,
    isOfficialFareAvailable: officialFare !== null,
  };
}

/**
 * Calculates fare for given trip parameters.
 * Guarantees a transparent, cost-based breakdown while respecting official fare guidelines.
 */
export function calculateFare(
  input: FareEngineInput
): { result?: FareCalculationResult; error?: string; exceedsCapacity?: boolean } {
  const {
    originId,
    destinationId,
    transportType = 'motorcycle',
    passengerType,
    passengerCount,
    simulatedGasPrice,
  } = input;

  // 1. Boundary Check for Tagum City
  if (originId && isOutsideTagumCity(originId)) {
    return { error: 'This application currently supports transportation within Tagum City only.' };
  }
  if (destinationId && isOutsideTagumCity(destinationId)) {
    return { error: 'This application currently supports transportation within Tagum City only.' };
  }

  // 2. Locations
  const originLoc = (originId ? findLocation(originId) : null) ||
    TAGUM_LOCATIONS.find((l) => l.id === 'city_hall') ||
    TAGUM_LOCATIONS.find((l) => l.id === 'public_market_terminal') ||
    TAGUM_LOCATIONS[0];

  const destLoc = (destinationId ? findLocation(destinationId) : null) ||
    TAGUM_LOCATIONS.find((l) => l.id === 'gaisano_grand') ||
    TAGUM_LOCATIONS.find((l) => l.id === 'um_tagum') ||
    TAGUM_LOCATIONS[1];

  if (originLoc.id === destLoc.id) {
    return { error: 'Starting point and destination cannot be the same.' };
  }

  const transportKey = normalizeTransportKey(transportType) || 'motorcycle';
  const transportDisplay = getTransportDisplayLabel(transportKey);

  // 3. Retrieve Configurable Vehicle Settings & Gas Price
  const vehicleSettingsMap = getVehicleSettings();
  const activeVehicleConfig = vehicleSettingsMap[transportKey];
  const fuelPrices = getFuelPrices();
  const gasPrice = simulatedGasPrice !== undefined && simulatedGasPrice > 0
    ? simulatedGasPrice
    : fuelPrices.pricePerLiter;

  // 4. Vehicle Capacity Check
  if (passengerCount > activeVehicleConfig.capacity) {
    return {
      error: `The number of passengers (${passengerCount}) exceeds the configured vehicle capacity (${activeVehicleConfig.capacity} for ${transportDisplay}).`,
      exceedsCapacity: true,
    };
  }

  // 5. Match Routes in Database
  const customRoutes = getCustomRoutes();
  const availableRoutes = findRoutesBetween(originLoc, destLoc, undefined, customRoutes);
  const matchedRoute = availableRoutes.find((r) => r.transportation === transportKey) || null;

  // 6. Determine Stored Distance
  // Strict requirement: "If the distance is unavailable, display: Distance information is not available for this route yet. Do not invent a distance."
  let distanceKm: number | null = null;
  let hasDistance = false;

  if (matchedRoute && typeof matchedRoute.distanceKm === 'number' && matchedRoute.distanceKm > 0) {
    distanceKm = matchedRoute.distanceKm;
    hasDistance = true;
  } else {
    // Check if counterpart route has distance
    const otherRoute = availableRoutes.find((r) => typeof r.distanceKm === 'number' && (r.distanceKm || 0) > 0);
    if (otherRoute && otherRoute.distanceKm) {
      distanceKm = otherRoute.distanceKm;
      hasDistance = true;
    }
  }

  // 7. Route Specific Config Overrides if set
  const routeVehicleSetting = transportKey === 'motorcycle' ? matchedRoute?.motorcycle : matchedRoute?.tricycle;
  const fuelEfficiency = routeVehicleSetting?.fuelEfficiencyKmPerLiter || activeVehicleConfig.kmPerLiter;
  const operatingCostKm = routeVehicleSetting?.operatingCostPerKm || activeVehicleConfig.operatingCostPerKm;
  const profitMargin = routeVehicleSetting?.profitMargin || activeVehicleConfig.profitMarginPercent;

  // 8. Official Fare lookup
  let officialFareValue: number | null = null;
  if (matchedRoute?.officialFare) {
    const routeOff = transportKey === 'motorcycle'
      ? matchedRoute.officialFare.motorcycle
      : matchedRoute.officialFare.tricycle;
    if (routeOff !== undefined && routeOff !== null) {
      officialFareValue = routeOff;
    }
  }
  if (officialFareValue === null && matchedRoute) {
    officialFareValue = passengerType === 'student' ? matchedRoute.studentFare : matchedRoute.regularFare;
  }

  // 9. Cost Breakdown Calculation
  const costBreakdown = computeTripCostBreakdown({
    transportKey,
    distanceKm,
    gasolinePricePerLiter: gasPrice,
    fuelEfficiencyKmPerLiter: fuelEfficiency,
    operatingCostPerKm: operatingCostKm,
    profitMarginPercent: profitMargin,
    passengerCount,
    vehicleCapacity: activeVehicleConfig.capacity,
    officialFare: officialFareValue,
  });

  // 10. Estimated Time Calculation
  const defaultMinTime = distanceKm
    ? transportKey === 'motorcycle'
      ? Math.max(5, Math.round(distanceKm * 2.2))
      : Math.max(8, Math.round(distanceKm * 3.2))
    : transportKey === 'motorcycle'
    ? 10
    : 15;
  const defaultMaxTime = defaultMinTime + (transportKey === 'motorcycle' ? 5 : 6);

  const estimatedTimeMin = matchedRoute?.estimatedTimeMin || defaultMinTime;
  const estimatedTimeMax = matchedRoute?.estimatedTimeMax || defaultMaxTime;

  // 11. Final per-passenger fare & total fare determination
  let farePerPassenger: number;
  let totalFare: number;
  let calculationFormula = '';

  if (hasDistance && distanceKm !== null) {
    // When distance is verified: derive transparently from suggested total revenue
    // Single passenger: ₱24.15 rounded to ₱25 (or range ₱24–₱25)
    // Multi-passenger: Total Trip Cost ÷ Number of paying passengers
    const roundedPerPax = Math.round(costBreakdown.farePerPassenger);
    farePerPassenger = roundedPerPax;
    totalFare = roundedPerPax * passengerCount;
    calculationFormula = `₱${roundedPerPax} × ${passengerCount} ${
      passengerCount === 1 ? 'passenger' : 'passengers'
    } = ₱${totalFare}`;
  } else if (matchedRoute) {
    farePerPassenger = passengerType === 'student' ? matchedRoute.studentFare : matchedRoute.regularFare;
    totalFare = farePerPassenger * passengerCount;
    calculationFormula = `₱${farePerPassenger} × ${passengerCount} = ₱${totalFare}`;
  } else {
    // Fallback base fare
    const baseFare = fareData[transportKey][passengerType].baseFare;
    farePerPassenger = baseFare;
    totalFare = baseFare * passengerCount;
    calculationFormula = `₱${farePerPassenger} × ${passengerCount} = ₱${totalFare}`;
  }

  // Student Discount Flag
  const isStudentDiscountApplied =
    passengerType === 'student' &&
    fareData[transportKey].student.baseFare < fareData[transportKey].regular.baseFare;

  // Active Route Record
  const activeRouteRecord: RouteRecord = matchedRoute || {
    routeId: `EST-${originLoc.id}-${destLoc.id}-${transportKey}`,
    origin: originLoc.name,
    destination: destLoc.name,
    originId: originLoc.id,
    destinationId: destLoc.id,
    transportation: transportKey,
    regularFare: fareData[transportKey].regular.baseFare,
    studentFare: fareData[transportKey].student.baseFare,
    estimatedTimeMin,
    estimatedTimeMax,
    estimatedTimeString: `${estimatedTimeMin}–${estimatedTimeMax} min`,
    verified: false,
    source: 'Sample Data',
    lastVerified: '2026-08-28',
    distanceKm: distanceKm || undefined,
    notes: 'Sample estimate based on Tagum City transportation cost calculation.',
  };

  // Fallback Notice
  let fallbackNotice: string | undefined;
  if (!hasDistance) {
    fallbackNotice = 'Distance information is not available for this route yet.';
  } else if (!matchedRoute?.verified) {
    fallbackNotice = 'Fare information has not yet been verified.';
  }

  // Comparison Options (Motorcycle vs Tricycle for the same route)
  const modes: TransportKey[] = ['motorcycle', 'tricycle'];
  const comparisonOptions: RouteRecord[] = modes.map((mKey) => {
    const existing = availableRoutes.find((r) => r.transportation === mKey);
    if (existing) return existing;

    const mMin = mKey === 'motorcycle' ? 8 : 12;
    const mMax = mMin + (mKey === 'motorcycle' ? 4 : 6);

    return {
      routeId: `COMP-${originLoc.id}-${destLoc.id}-${mKey}`,
      origin: originLoc.name,
      destination: destLoc.name,
      originId: originLoc.id,
      destinationId: destLoc.id,
      transportation: mKey,
      regularFare: fareData[mKey].regular.baseFare,
      studentFare: fareData[mKey].student.baseFare,
      estimatedTimeMin: mMin,
      estimatedTimeMax: mMax,
      estimatedTimeString: `${mMin}–${mMax} min`,
      distanceKm: distanceKm || undefined,
      verified: false,
      source: 'Sample Data',
      lastVerified: '2026-08-28',
    };
  });

  return {
    result: {
      origin: originLoc,
      destination: destLoc,
      selectedRoute: activeRouteRecord,
      transportation: transportKey,
      transportType: transportDisplay,
      passengerType,
      passengerCount,
      farePerPassenger,
      totalFare,
      verified: activeRouteRecord.verified,
      verificationStatus: getVerificationStatus(matchedRoute),
      isStudentDiscountApplied,
      isEstimatedUnverifiedRoute: !matchedRoute?.verified,
      fallbackNotice,
      comparisonOptions,
      calculationFormula,
      estimatedTimeMin,
      estimatedTimeMax,
      costBreakdown,
    },
  };
}

export interface ComparisonMetrics {
  cheapestId: string;
  fastestId: string;
}

export function determineComparisonHighlights(
  routes: RouteRecord[],
  passengerType: 'student' | 'regular'
): ComparisonMetrics {
  if (routes.length === 0) {
    return { cheapestId: '', fastestId: '' };
  }

  const sortedByFare = [...routes].sort((a, b) => {
    const fareA = passengerType === 'student' ? a.studentFare : a.regularFare;
    const fareB = passengerType === 'student' ? b.studentFare : b.regularFare;
    return fareA - fareB;
  });
  const cheapestId = sortedByFare[0].routeId;

  const sortedByTime = [...routes].sort((a, b) => a.estimatedTimeMin - b.estimatedTimeMin);
  const fastestId = sortedByTime[0].routeId;

  return {
    cheapestId,
    fastestId,
  };
}

/**
 * Non-accusatory evaluation comparing what a driver quoted with estimated fare
 */
export function evaluateDriverFare(
  askedAmount: number,
  expectedFare: number,
  passengerCount: number = 1
): {
  difference: number;
  perPassengerDifference: number;
  status: 'higher' | 'match' | 'lower';
  headlineMessage: string;
  disclaimer: string;
} {
  const difference = askedAmount - expectedFare;
  const perPassengerDifference = Math.round((difference / passengerCount) * 100) / 100;

  let status: 'higher' | 'match' | 'lower' = 'match';
  let headlineMessage = '';

  if (difference > 0) {
    status = 'higher';
    headlineMessage = `The requested amount is ₱${difference} higher than the estimated fare shown in this application.`;
  } else if (difference < 0) {
    status = 'lower';
    headlineMessage = `The requested amount is ₱${Math.abs(difference)} lower than the estimated fare shown in this application.`;
  } else {
    status = 'match';
    headlineMessage = 'The requested fare matches the estimated fare shown in this application.';
  }

  const disclaimer =
    'This application provides an estimate only. Please verify the current official fare for your route.';

  return {
    difference,
    perPassengerDifference,
    status,
    headlineMessage,
    disclaimer,
  };
}

/**
 * Simulation helper for "What if gas prices increase?"
 */
export function simulateGasPriceImpact(params: {
  distanceKm: number;
  currentGasPrice: number;
  newGasPrice: number;
  transportKey: TransportKey;
  passengerCount: number;
}): {
  currentEstimate: number;
  simulatedEstimate: number;
  difference: number;
  percentageChange: number;
  currentFuelCost: number;
  simulatedFuelCost: number;
  fuelCostDiff: number;
} {
  const { distanceKm, currentGasPrice, newGasPrice, transportKey, passengerCount } = params;
  const vehicleSettings = getVehicleSettings()[transportKey];

  const currentBreakdown = computeTripCostBreakdown({
    transportKey,
    distanceKm,
    gasolinePricePerLiter: currentGasPrice,
    fuelEfficiencyKmPerLiter: vehicleSettings.kmPerLiter,
    operatingCostPerKm: vehicleSettings.operatingCostPerKm,
    profitMarginPercent: vehicleSettings.profitMarginPercent,
    passengerCount,
    vehicleCapacity: vehicleSettings.capacity,
    officialFare: null,
  });

  const simulatedBreakdown = computeTripCostBreakdown({
    transportKey,
    distanceKm,
    gasolinePricePerLiter: newGasPrice,
    fuelEfficiencyKmPerLiter: vehicleSettings.kmPerLiter,
    operatingCostPerKm: vehicleSettings.operatingCostPerKm,
    profitMarginPercent: vehicleSettings.profitMarginPercent,
    passengerCount,
    vehicleCapacity: vehicleSettings.capacity,
    officialFare: null,
  });

  const currentEst = Math.round(currentBreakdown.farePerPassenger);
  const simulatedEst = Math.round(simulatedBreakdown.farePerPassenger);
  const diff = simulatedEst - currentEst;
  const pct = currentEst > 0 ? Number(((diff / currentEst) * 100).toFixed(1)) : 0;

  return {
    currentEstimate: currentEst,
    simulatedEstimate: simulatedEst,
    difference: diff,
    percentageChange: pct,
    currentFuelCost: currentBreakdown.fuelCost,
    simulatedFuelCost: simulatedBreakdown.fuelCost,
    fuelCostDiff: Number((simulatedBreakdown.fuelCost - currentBreakdown.fuelCost).toFixed(2)),
  };
}
