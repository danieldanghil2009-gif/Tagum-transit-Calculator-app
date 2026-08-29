/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Star,
  Share2,
  HelpCircle,
  AlertTriangle,
  Fuel,
  Info,
  ChevronDown,
  ChevronUp,
  Sliders,
  TrendingUp,
  Scale,
} from 'lucide-react';
import { FareCalculationResult } from '../types';
import { getVerificationBadgeInfo, simulateGasPriceImpact } from '../utils/fareEngine';

interface ReceiptFareBreakdownProps {
  result: FareCalculationResult;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onOpenCheckMyFare: () => void;
  onOpenComparison?: () => void;
  onOpenFuelManager?: () => void;
}

export const ReceiptFareBreakdown: React.FC<ReceiptFareBreakdownProps> = ({
  result,
  isFavorite,
  onToggleFavorite,
  onOpenCheckMyFare,
  onOpenComparison,
  onOpenFuelManager,
}) => {
  const {
    origin,
    destination,
    selectedRoute,
    transportation,
    transportType,
    passengerType,
    passengerCount,
    farePerPassenger,
    totalFare,
    verificationStatus,
    fallbackNotice,
    calculationFormula,
    estimatedTimeMin,
    estimatedTimeMax,
    costBreakdown,
  } = result;

  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);
  const [simulatedGasPrice, setSimulatedGasPrice] = useState<number>(
    costBreakdown?.gasolinePricePerLiter || 60
  );

  const verificationBadge = getVerificationBadgeInfo(verificationStatus);
  const sourceName = selectedRoute?.source || 'Sample Data';
  const lastVerifiedDate = selectedRoute?.lastVerified || '2026-08-28';

  const handleShare = async () => {
    const text = `Tagum Fare Guide: ${origin.name} ➔ ${destination.name} via ${transportType} is approx ₱${totalFare} for ${passengerCount} ${passengerType} passenger(s). (Verify official fare)`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Tagum Fare Guide Estimate',
          text,
        });
      } catch {
        // user cancelled
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      alert('Fare summary copied to clipboard!');
    }
  };

  // Run simulation if distance is available
  const simResult =
    costBreakdown && costBreakdown.hasDistance && costBreakdown.distanceKm
      ? simulateGasPriceImpact({
          distanceKm: costBreakdown.distanceKm,
          currentGasPrice: costBreakdown.gasolinePricePerLiter,
          newGasPrice: simulatedGasPrice,
          transportKey: transportation,
          passengerCount,
        })
      : null;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-[#E6D5DA] space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Top Bar with Receipt Title & Quick Actions */}
      <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-[#E6D5DA]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-black text-sm">
            ₱
          </div>
          <div>
            <h3 className="font-extrabold text-lg sm:text-xl text-[#352B2F] tracking-tight">
              ESTIMATED FARE
            </h3>
            <p className="text-[11px] text-[#756A6F]">Trip calculation result</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFavorite}
            className={`p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-semibold cursor-pointer ${
              isFavorite
                ? 'bg-amber-50 text-amber-700 border-amber-300'
                : 'bg-[#FCF8F9] text-[#756A6F] border-[#E6D5DA] hover:bg-[#F5E6EB]'
            }`}
            title={isFavorite ? 'Saved in Favorites' : 'Save to Favorites'}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span className="hidden xs:inline">{isFavorite ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="p-2 rounded-xl bg-[#FCF8F9] hover:bg-[#F5E6EB] border border-[#E6D5DA] text-[#756A6F] hover:text-[#352B2F] transition-colors cursor-pointer"
            title="Share Fare Summary"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Structured Receipt Layout matching User Result Screen Specification */}
      <div className="bg-[#FCF8F9] rounded-2xl p-4 sm:p-6 border border-[#E6D5DA] space-y-4 font-sans text-center">
        {/* Divider */}
        <div className="text-[#E6D5DA] tracking-widest text-xs select-none">
          ━━━━━━━━━━━━━━━━━━━━━━━━━━
        </div>

        {/* Header Label */}
        <div className="text-xs font-black tracking-widest text-[#756A6F] uppercase">
          ESTIMATED FARE
        </div>

        {/* Transportation Mode */}
        <div className="text-xl sm:text-2xl font-black text-[#352B2F] flex items-center justify-center gap-2">
          <span>{transportation === 'motorcycle' ? '🏍️' : '🛺'}</span>
          <span>{transportType}</span>
        </div>

        {/* Route Origin ↓ Destination */}
        <div className="py-2 space-y-1">
          <div className="font-bold text-base sm:text-lg text-[#352B2F]">
            {origin.shortName || origin.name}
          </div>
          <div className="text-lg font-bold text-[#C97A91]">↓</div>
          <div className="font-bold text-base sm:text-lg text-[#352B2F]">
            {destination.shortName || destination.name}
          </div>
          <div className="text-[11px] text-[#756A6F] pt-0.5">
            Tagum City, Davao del Norte
          </div>
        </div>

        {/* Passenger Type */}
        <div className="inline-block px-3 py-1 bg-white border border-[#E6D5DA] rounded-full text-xs font-bold text-[#352B2F] capitalize">
          {passengerType} Passenger
        </div>

        {/* Fare Per Passenger */}
        <div className="text-base sm:text-lg font-bold text-[#352B2F]">
          <span className="text-2xl font-black text-[#A95F76]">₱{farePerPassenger}</span> <span className="text-[#756A6F] text-sm font-semibold">per passenger</span>
        </div>

        {/* Passenger Count */}
        <div className="text-sm font-semibold text-[#756A6F]">
          {passengerCount} {passengerCount === 1 ? 'passenger' : 'passengers'}
        </div>

        {/* Breakdown Multiplication */}
        <div className="text-sm sm:text-base font-bold text-[#352B2F] bg-white py-1.5 px-3.5 rounded-xl inline-block border border-[#E6D5DA]">
          ₱{farePerPassenger} × {passengerCount}
        </div>

        {/* Divider */}
        <div className="text-[#E6D5DA] tracking-widest text-xs select-none">
          ━━━━━━━━━━━━━━━━━━━━━━━━━━
        </div>

        {/* TOTAL ESTIMATED FARE */}
        <div className="space-y-1">
          <div className="text-xs font-black tracking-widest text-[#756A6F] uppercase">
            TOTAL ESTIMATED FARE
          </div>
          <div className="text-4xl sm:text-5xl font-black text-[#A95F76] tracking-tight">
            ₱{totalFare}
          </div>
          <p className="text-xs font-semibold text-[#756A6F]">
            {calculationFormula}
          </p>
        </div>

        {/* Divider */}
        <div className="text-[#E6D5DA] tracking-widest text-xs select-none">
          ━━━━━━━━━━━━━━━━━━━━━━━━━━
        </div>

        {/* Estimated Travel Time */}
        <div className="space-y-0.5">
          <div className="text-xs text-[#756A6F] font-semibold">
            Estimated travel time:
          </div>
          <div className="text-base font-extrabold text-[#352B2F]">
            {estimatedTimeMin}–{estimatedTimeMax} minutes
          </div>
        </div>

        {/* Divider */}
        <div className="text-[#E6D5DA] tracking-widest text-xs select-none">
          ━━━━━━━━━━━━━━━━━━━━━━━━━━
        </div>

        {/* Official Fare Warning */}
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs font-medium text-left space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>⚠️ Fare information is an estimate.</span>
          </div>
          <p className="text-amber-800 pl-5">
            Verify the current official fare before taking your trip.
          </p>
        </div>

        {/* Divider */}
        <div className="text-[#E6D5DA] tracking-widest text-xs select-none">
          ━━━━━━━━━━━━━━━━━━━━━━━━━━
        </div>
      </div>

      {/* DETAILED COST BREAKDOWN: FUEL EXPENSE, OPERATING COSTS & DRIVER PROFIT */}
      <div className="bg-white rounded-2xl border border-[#E6D5DA] p-4 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6D5DA] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-bold">
              <Fuel className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-extrabold text-base sm:text-lg text-[#352B2F]">
                Cost Analysis: Fuel Expense &amp; Driver Profit
              </h4>
              <p className="text-xs text-[#756A6F]">
                Evaluating whether the estimated fare covers fuel, operating expenses, and reasonable driver profit
              </p>
            </div>
          </div>
          {onOpenFuelManager && (
            <button
              type="button"
              onClick={onOpenFuelManager}
              className="text-xs font-bold text-[#C97A91] hover:text-[#A95F76] hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Fuel Settings</span>
            </button>
          )}
        </div>

        {/* Case A: Distance unavailable */}
        {(!costBreakdown || !costBreakdown.hasDistance || costBreakdown.distanceKm === null) && (
          <div className="p-4 bg-[#FCF8F9] rounded-xl border border-[#E6D5DA] text-xs text-[#352B2F] space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-[#352B2F]">
              <Info className="w-4 h-4 text-[#756A6F]" />
              <span>Distance information is not available for this route yet.</span>
            </div>
            <p className="text-[#756A6F] pl-5">
              Fuel expense and operating costs require a verified distance. The estimate above is based on standard
              Tagum City short-distance base fare matrix rules.
            </p>
          </div>
        )}

        {/* Case B: Distance available — Full Transparent Breakdown */}
        {costBreakdown && costBreakdown.hasDistance && costBreakdown.distanceKm !== null && (
          <div className="space-y-4">
            {/* Gasoline Price Notice Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-amber-50/70 p-2.5 rounded-xl border border-amber-200">
              <span className="font-bold text-amber-900">
                Gasoline Benchmark: ₱{costBreakdown.gasolinePricePerLiter.toFixed(2)} / L
              </span>
              <span className="text-[10px] font-black tracking-wider uppercase bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                SAMPLE DATA — NOT CURRENT OFFICIAL PRICE
              </span>
            </div>

            {/* Structured Metric Rows */}
            <div className="divide-y divide-[#E6D5DA] text-xs sm:text-sm font-medium">
              <div className="py-2 flex justify-between items-center">
                <span className="text-[#756A6F]">Trip Distance:</span>
                <strong className="text-[#352B2F] font-bold">{costBreakdown.distanceKm.toFixed(1)} km</strong>
              </div>

              <div className="py-2 flex justify-between items-center">
                <span className="text-[#756A6F]">Vehicle Fuel Efficiency:</span>
                <span className="text-[#352B2F] font-semibold">{costBreakdown.fuelEfficiencyKmPerLiter} km/L</span>
              </div>

              <div className="py-2 flex justify-between items-center">
                <span className="text-[#756A6F]">Estimated Fuel Used:</span>
                <span className="text-[#352B2F]">
                  {costBreakdown.distanceKm.toFixed(1)} km ÷ {costBreakdown.fuelEfficiencyKmPerLiter} km/L ={' '}
                  <strong className="text-[#352B2F]">{costBreakdown.fuelUsedLiters.toFixed(3)} L</strong>
                </span>
              </div>

              <div className="py-2 flex justify-between items-center">
                <span className="text-[#756A6F]">Fuel Cost:</span>
                <span className="text-[#352B2F]">
                  {costBreakdown.fuelUsedLiters.toFixed(3)} L × ₱{costBreakdown.gasolinePricePerLiter.toFixed(2)} ={' '}
                  <strong className="text-[#A95F76] font-bold">₱{costBreakdown.fuelCost.toFixed(2)}</strong>
                </span>
              </div>

              <div className="py-2 flex justify-between items-center">
                <span className="text-[#756A6F]">Operating &amp; Maintenance Expense:</span>
                <span className="text-[#352B2F]">
                  {costBreakdown.distanceKm.toFixed(1)} km × ₱{costBreakdown.operatingCostPerKm.toFixed(2)}/km ={' '}
                  <strong className="text-[#352B2F] font-bold">₱{costBreakdown.operatingCost.toFixed(2)}</strong>
                </span>
              </div>

              <div className="py-2 flex justify-between items-center bg-[#FCF8F9] px-2.5 rounded-lg my-1 border border-[#E6D5DA]">
                <span className="text-[#756A6F] font-semibold">Subtotal Basic Operating Expense:</span>
                <strong className="text-[#352B2F] font-black">₱{costBreakdown.subtotalCost.toFixed(2)}</strong>
              </div>

              <div className="py-2 flex justify-between items-center">
                <div className="flex items-center gap-1">
                  <span className="text-[#756A6F]">Driver Profit Allowance ({costBreakdown.profitMarginPercent}%):</span>
                  <span className="text-[10px] text-[#756A6F] italic hidden sm:inline">
                    (Example profit margin — adjustable)
                  </span>
                </div>
                <strong className="text-[#A95F76] font-bold">
                  +₱{costBreakdown.profitAllowance.toFixed(2)}
                </strong>
              </div>

              <div className="py-2 flex justify-between items-center bg-[#F5E6EB] px-2.5 rounded-lg my-1">
                <span className="text-[#352B2F] font-bold">Suggested Total Trip Revenue:</span>
                <strong className="text-[#A95F76] font-black text-base">
                  ₱{costBreakdown.suggestedTotalTripRevenue.toFixed(2)}
                </strong>
              </div>

              <div className="py-2 flex justify-between items-center">
                <span className="text-[#756A6F]">Suggested Fare (Rounded):</span>
                <span className="text-[#352B2F] font-bold">
                  {costBreakdown.roundedFareRange || `₱${costBreakdown.roundedSuggestedTripFare}`} (Target: ₱{costBreakdown.roundedSuggestedTripFare})
                </span>
              </div>

              {passengerCount > 1 && (
                <div className="py-2 flex justify-between items-center bg-[#F5E6EB]/60 px-2.5 rounded-lg my-1 border border-[#E6D5DA]">
                  <span className="text-[#352B2F] font-semibold">
                    Cost Split ({passengerCount} Paying Passengers):
                  </span>
                  <span className="text-[#352B2F] font-bold">
                    ₱{costBreakdown.suggestedTotalTripRevenue.toFixed(2)} ÷ {passengerCount} ={' '}
                    <strong className="text-[#A95F76]">₱{costBreakdown.farePerPassenger.toFixed(2)}</strong> / pax
                  </span>
                </div>
              )}
            </div>

            {/* Official Fare Comparison (if available) */}
            {costBreakdown.isOfficialFareAvailable && costBreakdown.officialFare !== null && (
              <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1.5 text-xs text-blue-950">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-blue-700" />
                    <span>Official Fare Comparison</span>
                  </span>
                  <span className="bg-blue-100 text-blue-900 px-2 py-0.5 rounded-full font-black">
                    Official: ₱{costBreakdown.officialFare}
                  </span>
                </div>
                {costBreakdown.officialFareNotice && (
                  <p className="text-blue-900 font-medium">
                    {costBreakdown.officialFareNotice}
                  </p>
                )}
                <p className="text-blue-800 text-[11px] italic pt-1 border-t border-blue-200/60">
                  The official fare should be followed where applicable. The cost-based calculation is provided for analysis only.
                </p>
              </div>
            )}

            {/* Interactive "What If Gas Prices Increase?" Drawer / Toggle */}
            <div className="border border-[#E6D5DA] rounded-xl overflow-hidden bg-[#FCF8F9]">
              <button
                type="button"
                onClick={() => setIsSimulatorOpen(!isSimulatorOpen)}
                className="w-full p-3 flex items-center justify-between text-xs font-bold text-[#352B2F] hover:bg-[#F5E6EB]/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#C97A91]">
                  <TrendingUp className="w-4 h-4" />
                  <span>&ldquo;What If Gas Prices Increase?&rdquo; Simulation</span>
                </div>
                <div className="flex items-center gap-1 text-[#756A6F]">
                  <span>{isSimulatorOpen ? 'Hide' : 'Test Gas Price Impact'}</span>
                  {isSimulatorOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isSimulatorOpen && simResult && (
                <div className="p-4 bg-white border-t border-[#E6D5DA] space-y-3 text-xs animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#756A6F]">Simulate Gas Price:</span>
                    <span className="font-black text-[#A95F76] text-sm">₱{simulatedGasPrice.toFixed(2)} / L</span>
                  </div>
                  <input
                    type="range"
                    min="45"
                    max="95"
                    step="1"
                    value={simulatedGasPrice}
                    onChange={(e) => setSimulatedGasPrice(parseFloat(e.target.value))}
                    className="w-full accent-[#C97A91] cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1">
                    {[55, 60, 65, 70, 75, 80].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSimulatedGasPrice(p)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                          simulatedGasPrice === p ? 'bg-[#C97A91] text-white' : 'bg-[#FCF8F9] text-[#352B2F] border border-[#E6D5DA]'
                        }`}
                      >
                        ₱{p}
                      </button>
                    ))}
                  </div>

                  <div className="p-2.5 bg-[#F5E6EB] border border-[#E6D5DA] rounded-xl space-y-1">
                    <div className="flex justify-between font-bold text-[#352B2F]">
                      <span>Simulated Estimated Fare:</span>
                      <span className="text-[#A95F76]">₱{simResult.simulatedEstimate} per passenger</span>
                    </div>
                    <div className="text-[11px] text-[#756A6F]">
                      If gasoline changes to ₱{simulatedGasPrice}/L, fuel expense becomes ₱{simResult.simulatedFuelCost.toFixed(2)} ({simResult.fuelCostDiff >= 0 ? `+₱${simResult.fuelCostDiff.toFixed(2)}` : `-₱${Math.abs(simResult.fuelCostDiff).toFixed(2)}`}).
                    </div>
                  </div>
                  <p className="text-[10px] text-[#756A6F] italic">
                    Demonstrates how fuel price changes impact transportation operating costs.
                  </p>
                </div>
              )}
            </div>

            {/* MANDATORY FAIRNESS NOTICE */}
            <div className="bg-[#FCF8F9] p-3.5 rounded-xl border border-[#E6D5DA] text-xs text-[#756A6F] space-y-1.5">
              <p className="leading-relaxed">
                <strong className="text-[#352B2F]">Important Notice:</strong> The suggested fare is an estimate based on fuel cost, vehicle efficiency,
                operating expenses, passenger count, and the selected profit allowance. It is not an official fare and does
                not replace the current government-approved fare matrix.
              </p>
              <p className="leading-relaxed text-[#756A6F]">
                The app is intended to help passengers and drivers understand transportation costs. It does not determine
                or legally enforce transportation fares.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* DATA VERIFICATION STATUS BADGE */}
      <div className="bg-white p-4 rounded-2xl border border-[#E6D5DA] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#756A6F] uppercase tracking-wider">
            Data Verification Status
          </span>
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border ${verificationBadge.badgeClass}`}
          >
            <span>{verificationBadge.icon}</span>
            <span>{verificationBadge.label}</span>
          </span>
        </div>

        <div className="text-xs text-[#756A6F] space-y-1">
          <div className="flex justify-between">
            <span>Source:</span>
            <strong className="text-[#352B2F]">{sourceName}</strong>
          </div>
          <div className="flex justify-between">
            <span>Last Verified:</span>
            <strong className="text-[#352B2F]">{lastVerifiedDate}</strong>
          </div>
          {fallbackNotice && (
            <div className="p-2 bg-[#FCF8F9] rounded-lg text-[#756A6F] italic border border-[#E6D5DA] mt-1">
              &ldquo;{fallbackNotice}&rdquo;
            </div>
          )}
        </div>
      </div>

      {/* ACTIONS: CHECK MY FARE & COMPARISON */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOpenCheckMyFare}
          className="p-3.5 bg-[#F5E6EB] hover:bg-[#ebd5dc] text-[#A95F76] text-xs font-bold uppercase tracking-wider rounded-2xl transition-all border border-[#E6D5DA] flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <HelpCircle className="w-4 h-4 text-[#C97A91]" />
          <span>CHECK MY FARE (DRIVER QUOTE)</span>
        </button>

        {onOpenComparison && (
          <button
            type="button"
            onClick={onOpenComparison}
            className="p-3.5 bg-white hover:bg-[#FCF8F9] text-[#352B2F] text-xs font-bold uppercase tracking-wider rounded-2xl transition-all border border-[#E6D5DA] flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <span>🏍️ ↔ 🛺</span>
            <span>COMPARE TRANSPORT MODES</span>
          </button>
        )}
      </div>
    </div>
  );
};
