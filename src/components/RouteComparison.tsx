/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RouteRecord, TransportKey } from '../types';
import {
  computeTripCostBreakdown,
  determineComparisonHighlights,
} from '../utils/fareEngine';
import { getFuelPrices, getVehicleSettings } from '../utils/storage';
import { Zap, Check, Scale, AlertTriangle, Info } from 'lucide-react';

interface RouteComparisonProps {
  routes: RouteRecord[];
  currentSelectedTransport: TransportKey;
  passengerType: 'student' | 'regular';
  passengerCount: number;
  onSelectTransport: (transport: TransportKey) => void;
}

export const RouteComparison: React.FC<RouteComparisonProps> = ({
  routes,
  currentSelectedTransport,
  passengerType,
  passengerCount,
  onSelectTransport,
}) => {
  if (!routes || routes.length < 2) {
    return null;
  }

  const highlights = determineComparisonHighlights(routes, passengerType);
  const fuelPrices = getFuelPrices();
  const vehicleSettings = getVehicleSettings();

  // Find motorcycle and tricycle route records
  const motoRoute = routes.find((r) => r.transportation === 'motorcycle');
  const triRoute = routes.find((r) => r.transportation === 'tricycle');

  // Shared or available distance
  const distanceKm =
    motoRoute?.distanceKm || triRoute?.distanceKm || (routes[0]?.distanceKm ?? null);

  // Compute cost breakdown for motorcycle
  const motoCost = distanceKm
    ? computeTripCostBreakdown({
        transportKey: 'motorcycle',
        distanceKm,
        gasolinePricePerLiter: fuelPrices.pricePerLiter,
        fuelEfficiencyKmPerLiter:
          motoRoute?.motorcycle?.fuelEfficiencyKmPerLiter || vehicleSettings.motorcycle.kmPerLiter,
        operatingCostPerKm:
          motoRoute?.motorcycle?.operatingCostPerKm || vehicleSettings.motorcycle.operatingCostPerKm,
        profitMarginPercent:
          motoRoute?.motorcycle?.profitMargin || vehicleSettings.motorcycle.profitMarginPercent,
        passengerCount: Math.min(passengerCount, vehicleSettings.motorcycle.capacity),
        vehicleCapacity: vehicleSettings.motorcycle.capacity,
        officialFare: motoRoute?.officialFare?.motorcycle ?? (motoRoute?.regularFare ?? null),
      })
    : null;

  // Compute cost breakdown for tricycle
  const triCost = distanceKm
    ? computeTripCostBreakdown({
        transportKey: 'tricycle',
        distanceKm,
        gasolinePricePerLiter: fuelPrices.pricePerLiter,
        fuelEfficiencyKmPerLiter:
          triRoute?.tricycle?.fuelEfficiencyKmPerLiter || vehicleSettings.tricycle.kmPerLiter,
        operatingCostPerKm:
          triRoute?.tricycle?.operatingCostPerKm || vehicleSettings.tricycle.operatingCostPerKm,
        profitMarginPercent:
          triRoute?.tricycle?.profitMargin || vehicleSettings.tricycle.profitMarginPercent,
        passengerCount: Math.min(passengerCount, vehicleSettings.tricycle.capacity),
        vehicleCapacity: vehicleSettings.tricycle.capacity,
        officialFare: triRoute?.officialFare?.tricycle ?? (triRoute?.regularFare ?? null),
      })
    : null;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-[#E6D5DA] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6D5DA] pb-3">
        <div>
          <h3 className="font-extrabold text-lg sm:text-xl text-[#352B2F] tracking-tight">
            Motorcycle vs. Tricycle Comparison
          </h3>
          <p className="text-xs text-[#756A6F] mt-0.5">
            Compare estimated fare, operating expenses, and travel time for this Tagum City trip
          </p>
        </div>
        <span className="text-xs font-bold text-[#C97A91] bg-[#F5E6EB] px-3 py-1 rounded-full border border-[#E6D5DA] self-start sm:self-auto">
          2 Options
        </span>
      </div>

      {/* Comparison Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {routes.map((route) => {
          const isSelected = route.transportation === currentSelectedTransport;
          const farePerPax = passengerType === 'student' ? route.studentFare : route.regularFare;
          const totalFare = farePerPax * passengerCount;

          const isCheapest = route.routeId === highlights.cheapestId;
          const isFastest = route.routeId === highlights.fastestId;

          return (
            <div
              key={route.routeId}
              onClick={() => onSelectTransport(route.transportation)}
              className={`p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer relative flex flex-col justify-between ${
                isSelected
                  ? 'border-[#C97A91] bg-[#F5E6EB]/50 shadow-sm'
                  : 'border-[#E6D5DA] hover:border-[#C97A91]/50 bg-white hover:bg-[#FCF8F9]'
              }`}
            >
              {/* Badges */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">
                    {route.transportation === 'motorcycle' ? '🏍️' : '🛺'}
                  </span>
                  <span className="font-black text-base text-[#352B2F] uppercase">
                    {route.transportation === 'motorcycle' ? 'Motorcycle' : 'Tricycle'}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {isCheapest && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#F5E6EB] text-[#A95F76] px-2 py-0.5 rounded-md border border-[#E6D5DA]">
                      <span>🟢</span>
                      <span>Cheapest</span>
                    </span>
                  )}
                  {isFastest && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md border border-amber-300">
                      <Zap className="w-3 h-3 text-amber-600 fill-amber-500" />
                      <span>Fastest</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Numbers */}
              <div className="space-y-1 my-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-[#756A6F] font-medium">Estimated Total:</span>
                  <span className="text-2xl font-black text-[#A95F76]">₱{totalFare}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#756A6F]">
                  <span>Per Passenger:</span>
                  <span className="font-bold text-[#352B2F]">₱{farePerPax}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#756A6F]">
                  <span>Estimated Travel Time:</span>
                  <span className="font-bold text-[#352B2F]">
                    {route.estimatedTimeMin}–{route.estimatedTimeMax} min
                  </span>
                </div>
              </div>

              {/* Selection footer */}
              <div className="mt-3 pt-2.5 border-t border-[#E6D5DA] flex items-center justify-between text-xs">
                <span className="text-[11px] text-[#756A6F]">
                  {route.verified ? '🟢 Verified' : '⚪ Sample'}
                </span>
                <span
                  className={`font-bold flex items-center gap-1 ${
                    isSelected ? 'text-[#C97A91]' : 'text-[#756A6F]'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Current Selection</span>
                    </>
                  ) : (
                    <span>Switch to this</span>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* SIDE-BY-SIDE FARE & COST COMPARISON TABLE (USER SPECIFICATION) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#C97A91]" />
            <h4 className="font-extrabold text-sm sm:text-base text-[#352B2F]">
              Side-by-Side Cost &amp; Profit Comparison
            </h4>
          </div>
          <span className="text-[11px] text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-bold">
            SAMPLE BENCHMARK
          </span>
        </div>

        {distanceKm !== null && motoCost && triCost ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-[#E6D5DA] rounded-2xl overflow-hidden shadow-2xs">
              <thead className="bg-[#FCF8F9] text-[#756A6F] font-bold uppercase border-b border-[#E6D5DA]">
                <tr>
                  <th className="p-3">Cost Breakdown Metric</th>
                  <th className="p-3 text-center">🏍️ Motorcycle</th>
                  <th className="p-3 text-center">🛺 Tricycle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6D5DA] font-medium">
                <tr className="hover:bg-[#FCF8F9]">
                  <td className="p-3 font-semibold text-[#352B2F]">Distance</td>
                  <td className="p-3 text-center font-bold text-[#352B2F]">{distanceKm.toFixed(1)} km</td>
                  <td className="p-3 text-center font-bold text-[#352B2F]">{distanceKm.toFixed(1)} km</td>
                </tr>
                <tr className="hover:bg-[#FCF8F9]">
                  <td className="p-3 font-semibold text-[#352B2F]">Fuel Cost</td>
                  <td className="p-3 text-center font-bold text-[#A95F76]">₱{motoCost.fuelCost.toFixed(2)}</td>
                  <td className="p-3 text-center font-bold text-[#A95F76]">₱{triCost.fuelCost.toFixed(2)}</td>
                </tr>
                <tr className="hover:bg-[#FCF8F9]">
                  <td className="p-3 font-semibold text-[#352B2F]">Operating / Maintenance Cost</td>
                  <td className="p-3 text-center text-[#352B2F]">₱{motoCost.operatingCost.toFixed(2)}</td>
                  <td className="p-3 text-center text-[#352B2F]">₱{triCost.operatingCost.toFixed(2)}</td>
                </tr>
                <tr className="hover:bg-[#FCF8F9]">
                  <td className="p-3 font-semibold text-[#352B2F]">
                    Profit Allowance (30%)
                    <span className="text-[10px] text-[#756A6F] block font-normal">Example margin — adjustable</span>
                  </td>
                  <td className="p-3 text-center text-[#A95F76] font-bold">₱{motoCost.profitAllowance.toFixed(2)}</td>
                  <td className="p-3 text-center text-[#A95F76] font-bold">₱{triCost.profitAllowance.toFixed(2)}</td>
                </tr>
                <tr className="hover:bg-[#FCF8F9] bg-[#F5E6EB]/50 font-bold">
                  <td className="p-3 text-[#352B2F]">Suggested Trip Revenue</td>
                  <td className="p-3 text-center text-base font-black text-[#A95F76]">
                    ₱{motoCost.suggestedTotalTripRevenue.toFixed(2)}
                  </td>
                  <td className="p-3 text-center text-base font-black text-[#A95F76]">
                    ₱{triCost.suggestedTotalTripRevenue.toFixed(2)}
                  </td>
                </tr>
                <tr className="hover:bg-[#FCF8F9]">
                  <td className="p-3 font-semibold text-[#352B2F]">Vehicle Passenger Capacity</td>
                  <td className="p-3 text-center font-bold text-[#352B2F]">1 Pax (Max)</td>
                  <td className="p-3 text-center font-bold text-[#352B2F]">4 Pax (Max)</td>
                </tr>
                <tr className="hover:bg-[#FCF8F9] bg-amber-50/40">
                  <td className="p-3 font-bold text-amber-950">
                    Estimated Fare / Passenger
                    <span className="text-[10px] text-amber-800 block font-normal">
                      For {passengerCount} passenger{passengerCount > 1 ? 's' : ''}
                    </span>
                  </td>
                  <td className="p-3 text-center font-black text-sm text-[#A95F76]">
                    ₱{motoCost.farePerPassenger.toFixed(2)}
                  </td>
                  <td className="p-3 text-center font-black text-sm text-[#A95F76]">
                    ₱{triCost.farePerPassenger.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 bg-[#FCF8F9] rounded-xl border border-[#E6D5DA] text-xs text-[#756A6F] space-y-1">
            <div className="font-bold text-[#352B2F] flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[#756A6F]" />
              <span>Distance information is not available for this route yet.</span>
            </div>
            <p>
              Both transportation modes are compared based on standard Tagum base fare rules.
            </p>
          </div>
        )}
      </div>

      {/* Neutrality & Fairness Notice */}
      <p className="text-[11px] text-[#756A6F] text-center italic pt-1">
        Notice: The application provides estimates for comparison and cost transparency only and does not claim that
        either transportation method is officially superior. The official fare should be followed where applicable.
      </p>
    </div>
  );
};
