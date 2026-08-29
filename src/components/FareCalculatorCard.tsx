/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  MapPin,
  ChevronRight,
  AlertCircle,
  ShieldAlert,
  ArrowUpDown,
  GraduationCap,
  User,
  Fuel,
  Sliders,
} from 'lucide-react';
import { TagumLocation, TransportKey } from '../types';
import { TAGUM_LOCATIONS } from '../data/tagumLocations';
import { getFuelPrices, getVehicleSettings } from '../utils/storage';

interface FareCalculatorCardProps {
  origin: TagumLocation | null;
  destination: TagumLocation | null;
  transportKey: TransportKey;
  passengerType: 'student' | 'regular';
  passengerCount: number;
  errorMessage: string | null;
  onOpenOriginSearch: () => void;
  onOpenDestinationSearch: () => void;
  onSwapLocations: () => void;
  onChangeTransport: (type: TransportKey) => void;
  onChangePassengerType: (type: 'student' | 'regular') => void;
  onChangePassengerCount: (count: number) => void;
  onQuickSelectDestination: (loc: TagumLocation) => void;
  onCalculate: () => void;
  onOpenFuelManager?: () => void;
}

export const FareCalculatorCard: React.FC<FareCalculatorCardProps> = ({
  origin,
  destination,
  transportKey,
  passengerType,
  passengerCount,
  errorMessage,
  onOpenOriginSearch,
  onOpenDestinationSearch,
  onSwapLocations,
  onChangeTransport,
  onChangePassengerType,
  onChangePassengerCount,
  onQuickSelectDestination,
  onCalculate,
  onOpenFuelManager,
}) => {
  const popularPlaces = TAGUM_LOCATIONS.filter((l) => l.isPopular).slice(0, 5);
  const fuelPrices = getFuelPrices();
  const vehicleSettings = getVehicleSettings();
  const activeVehicle = vehicleSettings[transportKey];
  const isOverCapacity = passengerCount > activeVehicle.capacity;

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-7 shadow-sm border border-[#E6D5DA] space-y-6">
      {/* Prominent Sample Data Notice */}
      <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
          <div>
            <p className="text-xs sm:text-sm font-black text-amber-900 tracking-wide uppercase leading-tight">
              SAMPLE DATA — NOT OFFICIAL
            </p>
            <p className="text-[11px] sm:text-xs text-amber-800 font-medium">
              Cost-based estimates reflect fuel price, operating expenses, and vehicle capacity. Verify with current official fares.
            </p>
          </div>
        </div>
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 bg-amber-200 text-amber-900 rounded-lg shrink-0">
          Sample
        </span>
      </div>

      {/* Fuel Benchmark Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[#F5E6EB]/50 rounded-2xl border border-[#E6D5DA] text-xs">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-bold">
            <Fuel className="w-3.5 h-3.5" />
          </div>
          <span className="text-[#352B2F]">
            Gasoline Benchmark:{' '}
            <strong className="text-[#A95F76]">₱{fuelPrices.pricePerLiter.toFixed(2)} / L</strong>
          </span>
          <span className="text-[10px] font-bold text-[#756A6F] hidden sm:inline">
            ({fuelPrices.source})
          </span>
        </div>
        {onOpenFuelManager && (
          <button
            type="button"
            onClick={onOpenFuelManager}
            className="text-[11px] font-bold text-[#C97A91] hover:text-[#A95F76] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Sliders className="w-3 h-3" />
            <span>Manage Fuel &amp; Efficiency</span>
          </button>
        )}
      </div>

      {/* Header text */}
      <div className="text-center sm:text-left space-y-1">
        <h2 className="text-2xl sm:text-3xl font-black text-[#352B2F] tracking-tight">
          Tagum Fare Guide
        </h2>
        <p className="text-sm sm:text-base font-semibold text-[#A95F76]">
          &ldquo;Know your fare before you ride.&rdquo;
        </p>
        <p className="text-xs text-[#756A6F]">
          Tagum Fare Guide helps passengers estimate transportation costs before traveling within Tagum City.
        </p>
      </div>

      {/* Error Message Alert */}
      {errorMessage && (
        <div className="p-3.5 rounded-2xl bg-[#F5E6EB] border border-[#C97A91]/40 text-[#A95F76] flex items-start gap-3 text-sm animate-in fade-in duration-200">
          <AlertCircle className="w-5 h-5 text-[#C97A91] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-[#352B2F] leading-tight">Notice</p>
            <p className="text-xs sm:text-sm mt-0.5 text-[#A95F76]">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* 1. STARTING LOCATION & 2. DESTINATION */}
      <div className="space-y-3 bg-[#FCF8F9] p-4 rounded-2xl border border-[#E6D5DA] relative">
        {/* FROM */}
        <div>
          <label className="block text-xs font-black tracking-wider text-[#352B2F] uppercase mb-1.5 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-[#C97A91] text-white flex items-center justify-center text-[10px] font-black">
              1
            </span>
            FROM (Starting Location)
          </label>
          <button
            type="button"
            id="origin-select-btn"
            onClick={onOpenOriginSearch}
            className="w-full text-left bg-white border-2 border-[#E6D5DA] hover:border-[#C97A91] transition-all rounded-xl p-3.5 flex items-center justify-between group min-h-[50px] shadow-xs cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-[#C97A91] shrink-0" />
              {origin ? (
                <div className="truncate">
                  <span className="font-bold text-sm text-[#352B2F] block truncate">
                    {origin.name}
                  </span>
                  <span className="text-[11px] text-[#756A6F] block truncate">
                    Brgy. {origin.barangay}, Tagum City
                  </span>
                </div>
              ) : (
                <span className="text-sm font-medium text-gray-400">
                  [ Select starting location ]
                </span>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#C97A91] shrink-0 transition-colors" />
          </button>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center -my-1">
          <button
            type="button"
            onClick={onSwapLocations}
            className="w-8 h-8 rounded-full bg-white hover:bg-[#F5E6EB] border border-[#E6D5DA] shadow-xs flex items-center justify-center text-[#756A6F] hover:text-[#C97A91] transition-transform active:rotate-180 cursor-pointer"
            title="Swap Origin and Destination"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* TO */}
        <div>
          <label className="block text-xs font-black tracking-wider text-[#352B2F] uppercase mb-1.5 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-[#C97A91] text-white flex items-center justify-center text-[10px] font-black">
              2
            </span>
            TO (Destination)
          </label>
          <button
            type="button"
            id="destination-select-btn"
            onClick={onOpenDestinationSearch}
            className="w-full text-left bg-white border-2 border-[#E6D5DA] hover:border-[#C97A91] transition-all rounded-xl p-3.5 flex items-center justify-between group min-h-[50px] shadow-xs cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-[#A95F76] shrink-0" />
              {destination ? (
                <div className="truncate">
                  <span className="font-bold text-sm text-[#352B2F] block truncate">
                    {destination.name}
                  </span>
                  <span className="text-[11px] text-[#756A6F] block truncate">
                    Brgy. {destination.barangay}, Tagum City
                  </span>
                </div>
              ) : (
                <span className="text-sm font-medium text-gray-400">
                  [ Select destination ]
                </span>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#C97A91] shrink-0 transition-colors" />
          </button>
        </div>

        {/* Quick Destination Chips */}
        <div className="pt-2">
          <div className="flex items-center justify-between text-xs text-[#756A6F] mb-1.5">
            <span className="font-semibold text-[#352B2F]">Quick Destination:</span>
            <span className="text-[11px] text-[#A95F76] font-semibold">Tagum Hubs</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {popularPlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => onQuickSelectDestination(place)}
                className="inline-flex items-center gap-1 bg-white hover:bg-[#F5E6EB] active:scale-95 text-[#352B2F] text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#E6D5DA] transition-all whitespace-nowrap shrink-0 shadow-2xs cursor-pointer"
              >
                <span>{place.shortName || place.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. TRANSPORTATION (LARGE SELECTABLE CARDS) */}
      <div>
        <label className="block text-xs font-black tracking-wider text-[#352B2F] uppercase mb-2">
          TRANSPORTATION METHOD
        </label>

        {/* DOM HTML SELECT (id="transport") for automated suite / accessibility */}
        <select
          id="transport"
          name="transport"
          value={transportKey}
          onChange={(e) => onChangeTransport(e.target.value as TransportKey)}
          className="sr-only"
          aria-hidden="true"
        >
          <option value="motorcycle">Motorcycle</option>
          <option value="tricycle">Tricycle</option>
        </select>

        {/* Large Selectable Cards: Motorcycle & Tricycle Only */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Motorcycle Card */}
          <button
            type="button"
            onClick={() => onChangeTransport('motorcycle')}
            className={`p-4 sm:p-5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between cursor-pointer min-h-[110px] ${
              transportKey === 'motorcycle'
                ? 'border-[#C97A91] bg-[#F5E6EB] shadow-xs'
                : 'border-[#E6D5DA] bg-white hover:bg-[#FCF8F9]'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <span className="text-3xl sm:text-4xl">🏍️</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        transportKey === 'motorcycle'
                          ? 'border-[#C97A91] bg-[#C97A91]'
                          : 'border-gray-400 bg-white'
                      }`}
                    >
                      {transportKey === 'motorcycle' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      )}
                    </span>
                    <span className="text-base sm:text-lg font-black text-[#352B2F] tracking-tight uppercase">
                      Motorcycle
                    </span>
                  </div>
                  <p className="text-xs text-[#756A6F] mt-0.5">
                    Habal-habal / Single direct ride
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  transportKey === 'motorcycle'
                    ? 'bg-[#C97A91] text-white'
                    : 'bg-[#FCF8F9] text-[#756A6F] border border-[#E6D5DA]'
                }`}
              >
                {transportKey === 'motorcycle' ? 'Selected' : 'Select'}
              </span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#E6D5DA] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#756A6F]">Sample Fare:</span>
              <span className="font-bold text-[#A95F76]">₱30 regular / ₱24 student</span>
            </div>
          </button>

          {/* Tricycle Card */}
          <button
            type="button"
            onClick={() => onChangeTransport('tricycle')}
            className={`p-4 sm:p-5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between cursor-pointer min-h-[110px] ${
              transportKey === 'tricycle'
                ? 'border-[#C97A91] bg-[#F5E6EB] shadow-xs'
                : 'border-[#E6D5DA] bg-white hover:bg-[#FCF8F9]'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <span className="text-3xl sm:text-4xl">🛺</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        transportKey === 'tricycle'
                          ? 'border-[#C97A91] bg-[#C97A91]'
                          : 'border-gray-400 bg-white'
                      }`}
                    >
                      {transportKey === 'tricycle' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      )}
                    </span>
                    <span className="text-base sm:text-lg font-black text-[#352B2F] tracking-tight uppercase">
                      Tricycle
                    </span>
                  </div>
                  <p className="text-xs text-[#756A6F] mt-0.5">
                    Standard Tagum motorized tricycle
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  transportKey === 'tricycle'
                    ? 'bg-[#C97A91] text-white'
                    : 'bg-[#FCF8F9] text-[#756A6F] border border-[#E6D5DA]'
                }`}
              >
                {transportKey === 'tricycle' ? 'Selected' : 'Select'}
              </span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#E6D5DA] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#756A6F]">Sample Fare:</span>
              <span className="font-bold text-[#A95F76]">₱20 regular / ₱16 student</span>
            </div>
          </button>
        </div>
      </div>

      {/* 4. PASSENGER TYPE & 5. NUMBER OF PASSENGERS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[#E6D5DA]">
        {/* 4. PASSENGER TYPE */}
        <div>
          <label className="block text-xs font-black tracking-wider text-[#352B2F] uppercase mb-2">
            PASSENGER TYPE
          </label>

          {/* DOM select (id="passenger") */}
          <select
            id="passenger"
            name="passenger"
            value={passengerType}
            onChange={(e) => onChangePassengerType(e.target.value as 'student' | 'regular')}
            className="sr-only"
            aria-hidden="true"
          >
            <option value="student">Student</option>
            <option value="regular">Regular</option>
          </select>

          {/* Selectable Passenger Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChangePassengerType('student')}
              className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                passengerType === 'student'
                  ? 'border-[#C97A91] bg-[#F5E6EB] text-[#A95F76] font-bold shadow-xs'
                  : 'border-[#E6D5DA] bg-white hover:bg-[#FCF8F9] text-[#756A6F]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-sm">
                <span
                  className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                    passengerType === 'student'
                      ? 'border-[#C97A91] bg-[#C97A91]'
                      : 'border-gray-400 bg-white'
                  }`}
                >
                  {passengerType === 'student' && <span className="w-1 h-1 rounded-full bg-white"></span>}
                </span>
                <GraduationCap className="w-4 h-4" />
                <span>Student</span>
              </div>
              <span className="text-[10px] text-[#A95F76] font-semibold mt-1">
                20% Student Discount
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChangePassengerType('regular')}
              className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                passengerType === 'regular'
                  ? 'border-[#C97A91] bg-[#F5E6EB] text-[#A95F76] font-bold shadow-xs'
                  : 'border-[#E6D5DA] bg-white hover:bg-[#FCF8F9] text-[#756A6F]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-sm">
                <span
                  className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                    passengerType === 'regular'
                      ? 'border-[#C97A91] bg-[#C97A91]'
                      : 'border-gray-400 bg-white'
                  }`}
                >
                  {passengerType === 'regular' && <span className="w-1 h-1 rounded-full bg-white"></span>}
                </span>
                <User className="w-4 h-4" />
                <span>Regular</span>
              </div>
              <span className="text-[10px] text-[#756A6F] mt-1">
                Standard Fare
              </span>
            </button>
          </div>
        </div>

        {/* 5. NUMBER OF PASSENGERS */}
        <div>
          <label htmlFor="passengers" className="block text-xs font-black tracking-wider text-[#352B2F] uppercase mb-2">
            NUMBER OF PASSENGERS
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={passengerCount <= 1}
              onClick={() => onChangePassengerCount(Math.max(1, passengerCount - 1))}
              className="w-12 h-12 rounded-2xl bg-[#FCF8F9] hover:bg-[#F5E6EB] border-2 border-[#E6D5DA] flex items-center justify-center text-xl font-black text-[#352B2F] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              aria-label="Decrease passenger count"
            >
              [-]
            </button>

            <input
              type="number"
              id="passengers"
              name="passengers"
              value={passengerCount}
              min="1"
              onChange={(e) => {
                const val = parseInt(e.target.value);
                onChangePassengerCount(isNaN(val) || val < 1 ? 1 : val);
              }}
              className="w-full text-center bg-white border-2 border-[#E6D5DA] focus:border-[#C97A91] rounded-2xl p-3 text-lg font-black text-[#352B2F] outline-none shadow-2xs transition-colors"
            />

            <button
              type="button"
              onClick={() => onChangePassengerCount(passengerCount + 1)}
              className="w-12 h-12 rounded-2xl bg-[#F5E6EB] hover:bg-[#ebd5dc] border-2 border-[#C97A91]/30 flex items-center justify-center text-xl font-black text-[#A95F76] transition-colors cursor-pointer"
              aria-label="Increase passenger count"
            >
              [+]
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#756A6F] mt-1.5">
            <span>Formula: Fare × Pax</span>
            <span className="font-semibold text-[#352B2F]">
              Capacity: Max {activeVehicle.capacity} pax
            </span>
          </div>

          {isOverCapacity && (
            <div className="mt-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p>
                <strong>Capacity notice:</strong> The number of passengers exceeds the configured vehicle capacity (maximum {activeVehicle.capacity} for {transportKey === 'motorcycle' ? 'Motorcycle' : 'Tricycle'}).
              </p>
            </div>
          )}
        </div>
      </div>

      {/* [ CALCULATE FARE ] BUTTON */}
      <button
        type="button"
        id="calculateFare"
        onClick={onCalculate}
        className="w-full py-4 bg-[#C97A91] hover:bg-[#A95F76] active:bg-[#964f66] text-white text-base sm:text-lg font-black tracking-wide uppercase rounded-2xl shadow-md shadow-[#C97A91]/20 hover:shadow-[#C97A91]/30 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>CALCULATE FARE</span>
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* REQUIRED HTML CONTAINER: FARE RESULT (id="fareResult") */}
      <div id="fareResult" className="w-full transition-all"></div>
    </div>
  );
};
