/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransportType = 'Motorcycle' | 'Tricycle';
export type TransportKey = 'motorcycle' | 'tricycle';

export type VerificationStatus = 'verified' | 'survey' | 'unverified';

export type LocationCategory =
  | 'school'
  | 'mall'
  | 'terminal'
  | 'hospital'
  | 'civic'
  | 'barangay'
  | 'landmark';

export interface TagumLocation {
  id: string;
  name: string;
  shortName?: string;
  category: LocationCategory;
  barangay: string;
  addressSnippet: string;
  isPopular?: boolean;
  mapCoord: {
    x: number; // 0 = West, 100 = East
    y: number; // 0 = North, 100 = South
  };
  latitude?: number;
  longitude?: number;
}

export interface FuelPriceRecord {
  pricePerLiter: number;
  unit: string; // "PHP/L"
  source: string;
  lastUpdated: string;
  isSample: boolean;
}

export interface FuelPriceHistoryItem {
  id: string;
  date: string;
  pricePerLiter: number;
  source?: string;
  note?: string;
}

export interface VehicleCostSettings {
  fuelType: 'gasoline';
  kmPerLiter: number;
  operatingCostPerKm: number;
  profitMarginPercent: number;
  capacity: number;
}

export interface RouteVehicleConfig {
  fuelEfficiencyKmPerLiter?: number;
  operatingCostPerKm?: number;
  profitMargin?: number;
}

export interface RouteRecord {
  routeId: string;
  origin: string;
  destination: string;
  originId?: string;
  destinationId?: string;
  transportation: TransportKey;
  regularFare: number;
  studentFare: number;
  estimatedTimeMin: number;
  estimatedTimeMax: number;
  estimatedTimeString?: string;
  verified: boolean;
  source: string;
  lastVerified: string;
  fareRangeMin?: number;
  fareRangeMax?: number;
  distanceKm?: number;
  motorcycle?: RouteVehicleConfig;
  tricycle?: RouteVehicleConfig;
  officialFare?: {
    motorcycle?: number | null;
    tricycle?: number | null;
  };
  notes?: string;
}

export interface CostBreakdownDetails {
  distanceKm: number | null;
  hasDistance: boolean;
  fuelEfficiencyKmPerLiter: number;
  gasolinePricePerLiter: number;
  fuelUsedLiters: number;
  fuelCost: number;
  operatingCostPerKm: number;
  operatingCost: number;
  subtotalCost: number;
  profitMarginPercent: number;
  profitAllowance: number;
  suggestedTotalTripRevenue: number;
  roundedSuggestedTripFare: number;
  roundedFareRange?: string; // e.g. "₱24–₱25"
  farePerPassenger: number;
  passengerCount: number;
  vehicleCapacity: number;
  exceedsCapacity: boolean;
  officialFare: number | null;
  officialFareDifference: number | null;
  officialFareNotice?: string;
  isOfficialFareAvailable: boolean;
}

export interface FareCalculationResult {
  origin: TagumLocation;
  destination: TagumLocation;
  selectedRoute: RouteRecord | null;
  transportation: TransportKey;
  transportType: TransportType;
  passengerType: 'student' | 'regular';
  passengerCount: number;
  farePerPassenger: number;
  fareRangePerPassenger?: { min: number; max: number };
  totalFare: number;
  totalFareRange?: { min: number; max: number };
  verified: boolean;
  verificationStatus: VerificationStatus;
  isStudentDiscountApplied: boolean;
  isEstimatedUnverifiedRoute: boolean;
  fallbackNotice?: string;
  comparisonOptions: RouteRecord[];
  calculationFormula: string;
  estimatedTimeMin: number;
  estimatedTimeMax: number;
  costBreakdown?: CostBreakdownDetails;
}

export interface RecentTrip {
  id: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  transportation: TransportKey;
  transportType: TransportType;
  passengerType: 'student' | 'regular';
  passengerCount: number;
  farePerPassenger: number;
  totalFare: number;
  distanceKm?: number;
  timestamp: number;
}

export interface FavoriteTrip {
  id: string;
  label?: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  preferredTransport?: TransportKey;
  passengerType?: 'student' | 'regular';
  distanceKm?: number;
  createdAt: number;
}

export type NavTab =
  | 'home'
  | 'calculator'
  | 'comparison'
  | 'fuel'
  | 'map'
  | 'favorites'
  | 'recent'
  | 'about';
