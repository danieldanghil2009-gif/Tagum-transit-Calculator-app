/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FareCalculationResult,
  FavoriteTrip,
  NavTab,
  RecentTrip,
  RouteRecord,
  TagumLocation,
  TransportKey,
} from './types';
import { TAGUM_LOCATIONS } from './data/tagumLocations';
import {
  calculateFare,
  fareData,
  motorcycleFare,
  tricycleFare,
  normalizeTransportKey,
  getTransportDisplayLabel,
  getVerificationBadgeInfo,
} from './utils/fareEngine';
import { isOutsideTagumCity } from './data/tagumRoutes';
import { Header } from './components/Header';
import { BottomNavigation } from './components/BottomNavigation';
import { FareCalculatorCard } from './components/FareCalculatorCard';
import { ReceiptFareBreakdown } from './components/ReceiptFareBreakdown';
import { RouteComparison } from './components/RouteComparison';
import { TagumTransitMap } from './components/TagumTransitMap';
import { FavoritesView } from './components/FavoritesView';
import { RecentTripsView } from './components/RecentTripsView';
import { AboutView } from './components/AboutView';
import { LocationSearchModal } from './components/LocationSearchModal';
import { CheckMyFareModal } from './components/CheckMyFareModal';
import { FuelPriceManager } from './components/FuelPriceManager';
import {
  addFavoriteTrip,
  clearRecentTrips,
  getCustomRoutes,
  getFavoriteTrips,
  getRecentTrips,
  getUserPreferences,
  isFavoriteTrip,
  removeFavoriteTrip,
  saveCustomRoute,
  saveRecentTrip,
} from './utils/storage';
import { Info, History, Star, ArrowRight, ShieldAlert } from 'lucide-react';

export default function App() {
  // State for Calculator
  const [origin, setOrigin] = useState<TagumLocation | null>(() => {
    return TAGUM_LOCATIONS.find((l) => l.id === 'city_hall') || TAGUM_LOCATIONS[0];
  });
  const [destination, setDestination] = useState<TagumLocation | null>(() => {
    return TAGUM_LOCATIONS.find((l) => l.id === 'gaisano_grand') || TAGUM_LOCATIONS[1];
  });
  const [transportKey, setTransportKey] = useState<TransportKey>('motorcycle');
  const [passengerType, setPassengerType] = useState<'student' | 'regular'>(() => {
    return getUserPreferences().defaultPassengerType || 'student';
  });
  const [passengerCount, setPassengerCount] = useState<number>(1);

  // Result & Errors
  const [calculationResult, setCalculationResult] = useState<FareCalculationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals & Navigation
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [searchMode, setSearchMode] = useState<'origin' | 'destination'>('origin');
  const [isCheckMyFareOpen, setIsCheckMyFareOpen] = useState<boolean>(false);

  // Persistence State
  const [favorites, setFavorites] = useState<FavoriteTrip[]>([]);
  const [recentTrips, setRecentTrips] = useState<RecentTrip[]>([]);
  const [customRoutes, setCustomRoutes] = useState<RouteRecord[]>([]);

  // Ref to scroll to receipt
  const receiptRef = useRef<HTMLDivElement>(null);

  // Show error helper for both UI state and direct DOM #fareResult
  const showError = useCallback((msg: string) => {
    setErrorMessage(msg);
    const resultEl = document.getElementById('fareResult');
    if (resultEl) {
      resultEl.innerHTML = `
        <div class="p-3.5 bg-red-50 text-red-800 border border-red-200 rounded-2xl text-sm font-semibold flex items-center gap-2">
          <span>⚠️</span>
          <span>${msg}</span>
        </div>
      `;
    }
  }, []);

  /**
   * Central Fare Calculation Handler
   * Reads from DOM elements (#transport, #passenger, #passengers) or React state,
   * performs strict validation and calculation using fareData,
   * writes exact required HTML structure into #fareResult,
   * and updates rich React breakdown state.
   */
  const centralCalculateFare = useCallback(() => {
    const transportEl = document.getElementById('transport') as HTMLSelectElement | null;
    const passengerEl = document.getElementById('passenger') as HTMLSelectElement | null;
    const passengersEl = document.getElementById('passengers') as HTMLInputElement | null;
    const resultEl = document.getElementById('fareResult');

    const rawTransport = (transportEl ? transportEl.value : transportKey) || transportKey;
    const rawPassengerType = ((passengerEl ? passengerEl.value : passengerType) || passengerType) as 'student' | 'regular';
    const rawPassengers = parseInt(passengersEl ? passengersEl.value : String(passengerCount)) || 1;

    // Boundary check for Tagum City
    if (origin && isOutsideTagumCity(origin.name)) {
      showError('This application currently supports transportation within Tagum City only.');
      return;
    }
    if (destination && isOutsideTagumCity(destination.name)) {
      showError('This application currently supports transportation within Tagum City only.');
      return;
    }

    const tKey = normalizeTransportKey(rawTransport) || 'motorcycle';

    const originLoc = origin || TAGUM_LOCATIONS.find((l) => l.id === 'city_hall') || TAGUM_LOCATIONS[0];
    const destLoc = destination || TAGUM_LOCATIONS.find((l) => l.id === 'gaisano_grand') || TAGUM_LOCATIONS[1];

    if (originLoc.id === destLoc.id) {
      showError('Starting point and destination cannot be the same.');
      return;
    }

    setErrorMessage(null);

    // Calculate full rich model
    const calc = calculateFare({
      originId: originLoc.id,
      destinationId: destLoc.id,
      transportType: tKey,
      passengerType: rawPassengerType,
      passengerCount: rawPassengers,
    });

    if (calc.error) {
      showError(calc.error);
      return;
    }

    if (calc.result) {
      const res = calc.result;
      setCalculationResult(res);

      const verificationBadge = getVerificationBadgeInfo(res.verificationStatus);
      const isMotorcycle = res.transportation === 'motorcycle';
      const transportIcon = isMotorcycle ? '🏍️' : '🛺';

      // Populate required HTML structure inside #fareResult matching the Result Screen Specification
      if (resultEl) {
        resultEl.innerHTML = `
          <div class="fare-result bg-[#FCF8F9] border border-[#E6D5DA] rounded-3xl p-5 sm:p-6 mt-4 space-y-4 text-center font-sans">
              <div class="text-xs font-black tracking-widest text-[#E6D5DA] select-none">━━━━━━━━━━━━━━━━━━━━</div>

              <div class="text-xs font-black tracking-widest text-[#756A6F] uppercase">ESTIMATED FARE</div>

              <div class="text-xl sm:text-2xl font-black text-[#352B2F] flex items-center justify-center gap-2">
                  <span>${transportIcon}</span>
                  <span>${res.transportType}</span>
              </div>

              <div class="py-1">
                  <div class="font-bold text-base text-[#352B2F]">${res.origin.shortName || res.origin.name}</div>
                  <div class="text-lg font-bold text-[#C97A91] leading-none my-1">↓</div>
                  <div class="font-bold text-base text-[#352B2F]">${res.destination.shortName || res.destination.name}</div>
              </div>

              <div class="inline-block px-3 py-1 bg-white border border-[#E6D5DA] rounded-full text-xs font-bold text-[#352B2F] capitalize">
                  ${res.passengerType}
              </div>

              <div class="text-base font-bold text-[#352B2F]">
                  <span class="text-2xl font-black text-[#A95F76]">₱${res.farePerPassenger}</span> <span class="text-[#756A6F] text-sm">per passenger</span>
              </div>

              <div class="text-sm font-semibold text-[#756A6F]">
                  ${res.passengerCount} passenger${res.passengerCount > 1 ? 's' : ''}
              </div>

              <div class="text-sm font-bold text-[#352B2F] bg-white py-1 px-3 rounded-xl inline-block border border-[#E6D5DA]">
                  ₱${res.farePerPassenger} × ${res.passengerCount}
              </div>

              <div class="text-xs font-black tracking-widest text-[#E6D5DA] select-none">━━━━━━━━━━━━━━━━━━━━</div>

              <div class="space-y-1">
                  <div class="text-xs font-black tracking-widest text-[#756A6F] uppercase">TOTAL ESTIMATED FARE</div>
                  <div class="text-4xl sm:text-5xl font-black text-[#A95F76]">₱${res.totalFare}</div>
              </div>

              <div class="text-xs font-black tracking-widest text-[#E6D5DA] select-none">━━━━━━━━━━━━━━━━━━━━</div>

              <div class="space-y-0.5">
                  <div class="text-xs text-[#756A6F] font-semibold">Estimated travel time:</div>
                  <div class="text-base font-extrabold text-[#352B2F]">${res.estimatedTimeMin}–${res.estimatedTimeMax} minutes</div>
              </div>

              <div class="text-xs font-black tracking-widest text-[#E6D5DA] select-none">━━━━━━━━━━━━━━━━━━━━</div>

              <div class="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs font-medium text-left space-y-1">
                  <div class="font-bold flex items-center gap-1.5">
                      <span>⚠️</span>
                      <span>Fare information is an estimate.</span>
                  </div>
                  <p class="text-amber-800 pl-5">Verify the current official fare.</p>
              </div>

              <div class="text-xs font-black tracking-widest text-[#E6D5DA] select-none">━━━━━━━━━━━━━━━━━━━━</div>

              <div class="pt-2 flex items-center justify-between text-xs text-[#756A6F] bg-white p-3 rounded-xl border border-[#E6D5DA]">
                  <span>Status: <strong>${verificationBadge.icon} ${verificationBadge.label}</strong></span>
                  <span>${res.selectedRoute?.source || 'Sample Data'}</span>
              </div>

              ${
                res.costBreakdown && res.costBreakdown.hasDistance && res.costBreakdown.distanceKm !== null
                  ? `
                <div class="text-xs font-black tracking-widest text-[#E6D5DA] select-none">━━━━━━━━━━━━━━━━━━━━</div>
                <div class="p-3.5 bg-white rounded-2xl border border-[#E6D5DA] text-left space-y-2 text-xs">
                  <div class="flex items-center justify-between">
                    <strong class="text-[#352B2F]">⛽ Cost &amp; Profit Analysis</strong>
                    <span class="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded">SAMPLE DATA</span>
                  </div>
                  <div class="text-[#756A6F]">
                    Distance: <strong class="text-[#352B2F]">${res.costBreakdown.distanceKm.toFixed(1)} km</strong> | Fuel Cost: <strong class="text-[#A95F76]">₱${res.costBreakdown.fuelCost.toFixed(2)}</strong>
                  </div>
                  <div class="text-[#756A6F]">
                    Operating Allowance: <strong class="text-[#352B2F]">₱${res.costBreakdown.operatingCost.toFixed(2)}</strong> | Driver Profit (${res.costBreakdown.profitMarginPercent}%): <strong class="text-[#A95F76]">₱${res.costBreakdown.profitAllowance.toFixed(2)}</strong>
                  </div>
                  <div class="font-bold text-[#352B2F] pt-1 border-t border-[#E6D5DA] flex justify-between">
                    <span>Suggested Trip Revenue:</span>
                    <span class="text-[#A95F76] text-sm font-black">₱${res.costBreakdown.suggestedTotalTripRevenue.toFixed(2)}</span>
                  </div>
                </div>
              `
                  : ''
              }
          </div>
        `;
      }

      // Keep React state in sync
      setTransportKey(tKey);
      setPassengerType(rawPassengerType);
      setPassengerCount(rawPassengers);

      // Save to recent trips
      saveRecentTrip({
        originId: originLoc.id,
        originName: originLoc.name,
        destinationId: destLoc.id,
        destinationName: destLoc.name,
        transportation: tKey,
        transportType: res.transportType,
        passengerType: rawPassengerType,
        passengerCount: rawPassengers,
        farePerPassenger: res.farePerPassenger,
        totalFare: res.totalFare,
      });
      setRecentTrips(getRecentTrips());

      // Scroll smoothly to receipt on mobile
      setTimeout(() => {
        receiptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  }, [origin, destination, transportKey, passengerType, passengerCount, showError]);

  // Initial load & Bind global functions and listeners
  useEffect(() => {
    setFavorites(getFavoriteTrips());
    setRecentTrips(getRecentTrips());
    setCustomRoutes(getCustomRoutes());

    // Expose calculateFare and fareData globally for external tests
    (window as any).fareData = fareData;
    (window as any).motorcycleFare = motorcycleFare;
    (window as any).tricycleFare = tricycleFare;
    (window as any).calculateFare = centralCalculateFare;

    // Attach click listener to button#calculateFare if present in DOM
    const btn = document.getElementById('calculateFare');
    if (btn) {
      btn.addEventListener('click', centralCalculateFare);
    }

    // Initial calculation on mount
    const timer = setTimeout(() => {
      centralCalculateFare();
    }, 50);

    return () => {
      clearTimeout(timer);
      if (btn) {
        btn.removeEventListener('click', centralCalculateFare);
      }
    };
  }, [centralCalculateFare]);

  // Swap Locations
  const handleSwapLocations = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
    setErrorMessage(null);
  };

  // Location search handlers
  const handleOpenOriginSearch = () => {
    setSearchMode('origin');
    setIsSearchModalOpen(true);
  };

  const handleOpenDestinationSearch = () => {
    setSearchMode('destination');
    setIsSearchModalOpen(true);
  };

  const handleSelectLocation = (loc: TagumLocation) => {
    if (searchMode === 'origin') {
      setOrigin(loc);
      if (destination && destination.id === loc.id) {
        setDestination(null);
      }
    } else {
      setDestination(loc);
      if (origin && origin.id === loc.id) {
        setOrigin(null);
      }
    }
    setErrorMessage(null);
  };

  // Toggle Favorite
  const isCurrentFavorite = origin && destination ? isFavoriteTrip(origin.id, destination.id) : false;

  const handleToggleFavorite = () => {
    if (!origin || !destination) return;

    if (isCurrentFavorite) {
      const match = favorites.find(
        (f) =>
          (f.originId === origin.id && f.destinationId === destination.id) ||
          (f.originId === destination.id && f.destinationId === origin.id)
      );
      if (match) {
        removeFavoriteTrip(match.id);
        setFavorites(getFavoriteTrips());
      }
    } else {
      addFavoriteTrip({
        originId: origin.id,
        originName: origin.name,
        destinationId: destination.id,
        destinationName: destination.name,
        preferredTransport: transportKey,
        passengerType,
      });
      setFavorites(getFavoriteTrips());
    }
  };

  // Load from Favorite
  const handleSelectFavorite = (fav: FavoriteTrip) => {
    const origLoc = TAGUM_LOCATIONS.find((l) => l.id === fav.originId);
    const destLoc = TAGUM_LOCATIONS.find((l) => l.id === fav.destinationId);

    if (origLoc && destLoc) {
      setOrigin(origLoc);
      setDestination(destLoc);
      if (fav.preferredTransport) {
        const key = normalizeTransportKey(fav.preferredTransport) || 'motorcycle';
        setTransportKey(key);
      }
      if (fav.passengerType) setPassengerType(fav.passengerType);

      setActiveTab('calculator');
      setTimeout(() => centralCalculateFare(), 50);
    }
  };

  // Load from Recent
  const handleSelectRecentTrip = (trip: RecentTrip) => {
    const origLoc = TAGUM_LOCATIONS.find((l) => l.id === trip.originId);
    const destLoc = TAGUM_LOCATIONS.find((l) => l.id === trip.destinationId);

    if (origLoc && destLoc) {
      setOrigin(origLoc);
      setDestination(destLoc);
      const key = normalizeTransportKey(trip.transportation) || 'motorcycle';
      setTransportKey(key);
      setPassengerType(trip.passengerType);
      setPassengerCount(trip.passengerCount);

      setActiveTab('calculator');
      setTimeout(() => centralCalculateFare(), 50);
    }
  };

  // Add custom route
  const handleAddCustomRoute = (route: RouteRecord) => {
    saveCustomRoute(route);
    setCustomRoutes(getCustomRoutes());
    alert(`Route ${route.origin} ➔ ${route.destination} (${route.transportation}) added to local database!`);
  };

  return (
    <div className="min-h-screen bg-[#FCF8F9] text-[#352B2F] flex flex-col font-sans antialiased pb-24 selection:bg-[#C97A91] selection:text-white">
      {/* Top Header */}
      <Header
        onOpenAbout={() => setActiveTab('about')}
        onOpenMap={() => setActiveTab('map')}
        onOpenFuel={() => setActiveTab('fuel')}
      />

      {/* Mandatory Official Disclaimer Bar */}
      <div className="bg-[#F5E6EB] border-b border-[#E6D5DA] text-[#352B2F]">
        <div className="max-w-3xl mx-auto px-4 py-2 flex items-start gap-2 text-[11px] sm:text-xs">
          <Info className="w-4 h-4 text-[#C97A91] shrink-0 mt-0.5" />
          <p className="leading-snug">
            <strong>Informational Guide:</strong> Tagum Fare Guide helps passengers estimate transportation costs before traveling within Tagum City. Fares are estimates. Always verify current official fares.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6">
        {/* VIEW 1: HOME (All-in-one view with Quick Cards) */}
        {activeTab === 'home' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Tagum Welcome Card */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E6D5DA] shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center text-xl shrink-0">
                  🏙️
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-[#352B2F]">
                    Welcome to Tagum Fare Guide
                  </h3>
                  <p className="text-xs text-[#756A6F]">
                    Motorcycle (Habal-habal) &amp; motorized tricycle transit within Tagum City
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('about')}
                className="text-xs font-bold text-[#C97A91] hover:text-[#A95F76] hover:underline shrink-0 cursor-pointer"
              >
                Learn More
              </button>
            </div>

            {/* Main Calculator Card */}
            <FareCalculatorCard
              origin={origin}
              destination={destination}
              transportKey={transportKey}
              passengerType={passengerType}
              passengerCount={passengerCount}
              errorMessage={errorMessage}
              onOpenOriginSearch={handleOpenOriginSearch}
              onOpenDestinationSearch={handleOpenDestinationSearch}
              onSwapLocations={handleSwapLocations}
              onChangeTransport={(key) => {
                setTransportKey(key);
                setErrorMessage(null);
              }}
              onChangePassengerType={(type) => {
                setPassengerType(type);
                setErrorMessage(null);
              }}
              onChangePassengerCount={(count) => {
                setPassengerCount(count);
                setErrorMessage(null);
              }}
              onQuickSelectDestination={(loc) => {
                setDestination(loc);
                setErrorMessage(null);
              }}
              onCalculate={centralCalculateFare}
              onOpenFuelManager={() => setActiveTab('fuel')}
            />

            {/* Receipt Card Breakdown (Anchor for scroll) */}
            {calculationResult && (
              <div ref={receiptRef} className="space-y-6">
                <ReceiptFareBreakdown
                  result={calculationResult}
                  isFavorite={isCurrentFavorite}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenCheckMyFare={() => setIsCheckMyFareOpen(true)}
                  onOpenFuelManager={() => setActiveTab('fuel')}
                />

                {/* Transportation Comparison Options (Motorcycle vs. Tricycle) */}
                {calculationResult.comparisonOptions.length > 1 && (
                  <RouteComparison
                    routes={calculationResult.comparisonOptions}
                    currentSelectedTransport={calculationResult.transportation}
                    passengerType={passengerType}
                    passengerCount={passengerCount}
                    onSelectTransport={(t) => {
                      setTransportKey(t);
                      setTimeout(() => centralCalculateFare(), 50);
                    }}
                  />
                )}
              </div>
            )}

            {/* Quick Recent & Favorites Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {/* Recent preview */}
              <div
                onClick={() => setActiveTab('recent')}
                className="bg-white p-4 rounded-2xl border border-[#E6D5DA] hover:border-[#C97A91] transition-all cursor-pointer shadow-xs flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center">
                    <History className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#352B2F]">Recent Calculations</h4>
                    <p className="text-[11px] text-[#756A6F]">
                      {recentTrips.length} recent trip{recentTrips.length === 1 ? '' : 's'} saved
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#756A6F]" />
              </div>

              {/* Favorites preview */}
              <div
                onClick={() => setActiveTab('favorites')}
                className="bg-white p-4 rounded-2xl border border-[#E6D5DA] hover:border-amber-400 transition-all cursor-pointer shadow-xs flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Star className="w-4 h-4 fill-amber-500" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#352B2F]">Saved Favorites</h4>
                    <p className="text-[11px] text-[#756A6F]">
                      {favorites.length} saved route{favorites.length === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#756A6F]" />
              </div>
            </div>

            {/* Embedded Transit Map */}
            <TagumTransitMap
              origin={origin}
              destination={destination}
              transportType={calculationResult?.transportType || 'Motorcycle'}
              onSelectLocationAsOrigin={(loc) => setOrigin(loc)}
              onSelectLocationAsDestination={(loc) => setDestination(loc)}
            />
          </div>
        )}

        {/* VIEW 2: CALCULATOR ONLY */}
        {activeTab === 'calculator' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <FareCalculatorCard
              origin={origin}
              destination={destination}
              transportKey={transportKey}
              passengerType={passengerType}
              passengerCount={passengerCount}
              errorMessage={errorMessage}
              onOpenOriginSearch={handleOpenOriginSearch}
              onOpenDestinationSearch={handleOpenDestinationSearch}
              onSwapLocations={handleSwapLocations}
              onChangeTransport={(key) => {
                setTransportKey(key);
                setErrorMessage(null);
              }}
              onChangePassengerType={(type) => {
                setPassengerType(type);
                setErrorMessage(null);
              }}
              onChangePassengerCount={(count) => {
                setPassengerCount(count);
                setErrorMessage(null);
              }}
              onQuickSelectDestination={(loc) => {
                setDestination(loc);
                setErrorMessage(null);
              }}
              onCalculate={centralCalculateFare}
              onOpenFuelManager={() => setActiveTab('fuel')}
            />

            {calculationResult && (
              <div ref={receiptRef} className="space-y-6">
                <ReceiptFareBreakdown
                  result={calculationResult}
                  isFavorite={isCurrentFavorite}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenCheckMyFare={() => setIsCheckMyFareOpen(true)}
                  onOpenFuelManager={() => setActiveTab('fuel')}
                />

                {calculationResult.comparisonOptions.length > 1 && (
                  <RouteComparison
                    routes={calculationResult.comparisonOptions}
                    currentSelectedTransport={calculationResult.transportation}
                    passengerType={passengerType}
                    passengerCount={passengerCount}
                    onSelectTransport={(t) => {
                      setTransportKey(t);
                      setTimeout(() => centralCalculateFare(), 50);
                    }}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* VIEW: FUEL PRICE DATABASE & VEHICLE SETTINGS */}
        {activeTab === 'fuel' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <FuelPriceManager
              onFuelPriceUpdated={() => {
                centralCalculateFare();
              }}
            />
          </div>
        )}

        {/* VIEW 3: INTERACTIVE MAP */}
        {activeTab === 'map' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <TagumTransitMap
              origin={origin}
              destination={destination}
              transportType={calculationResult?.transportType || 'Motorcycle'}
              onSelectLocationAsOrigin={(loc) => {
                setOrigin(loc);
                setActiveTab('calculator');
              }}
              onSelectLocationAsDestination={(loc) => {
                setDestination(loc);
                setActiveTab('calculator');
              }}
            />

            {/* Quick action bar */}
            {origin && destination && (
              <div className="bg-white p-4 rounded-2xl border border-[#E6D5DA] flex items-center justify-between gap-3">
                <div className="text-xs truncate">
                  <span className="text-[#756A6F]">Selected Path:</span>
                  <strong className="block text-[#352B2F] truncate">
                    {origin.name} ➔ {destination.name}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    centralCalculateFare();
                    setActiveTab('calculator');
                  }}
                  className="py-2 px-4 bg-[#C97A91] hover:bg-[#A95F76] text-white text-xs font-bold rounded-xl shrink-0 transition-colors cursor-pointer"
                >
                  Calculate Fare
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW 4: FAVORITES */}
        {activeTab === 'favorites' && (
          <FavoritesView
            favorites={favorites}
            onSelectFavorite={handleSelectFavorite}
            onRemoveFavorite={(id) => {
              removeFavoriteTrip(id);
              setFavorites(getFavoriteTrips());
            }}
            onAddFavorite={(newFav) => {
              addFavoriteTrip(newFav);
              setFavorites(getFavoriteTrips());
            }}
          />
        )}

        {/* VIEW 5: RECENT TRIPS */}
        {activeTab === 'recent' && (
          <RecentTripsView
            recentTrips={recentTrips}
            onSelectTrip={handleSelectRecentTrip}
            onClearHistory={() => {
              clearRecentTrips();
              setRecentTrips([]);
            }}
          />
        )}

        {/* VIEW 6: ABOUT & LEGAL MATRIX */}
        {activeTab === 'about' && (
          <AboutView
            customRoutes={customRoutes}
            onAddCustomRoute={handleAddCustomRoute}
          />
        )}
      </main>

      {/* Location Search Modal */}
      <LocationSearchModal
        isOpen={isSearchModalOpen}
        mode={searchMode}
        currentSelectedId={searchMode === 'origin' ? origin?.id : destination?.id}
        onSelect={handleSelectLocation}
        onClose={() => setIsSearchModalOpen(false)}
      />

      {/* Check My Fare Modal */}
      {calculationResult && (
        <CheckMyFareModal
          isOpen={isCheckMyFareOpen}
          expectedFare={calculationResult.totalFare}
          passengerCount={calculationResult.passengerCount}
          passengerType={calculationResult.passengerType}
          transportation={calculationResult.transportation}
          originName={calculationResult.origin.name}
          destinationName={calculationResult.destination.name}
          onClose={() => setIsCheckMyFareOpen(false)}
        />
      )}

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab={activeTab}
        favoritesCount={favorites.length}
        recentCount={recentTrips.length}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
