/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Fuel,
  TrendingUp,
  AlertTriangle,
  History,
  Save,
  RotateCcw,
  Sliders,
  CheckCircle2,
  Calendar,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  FuelPriceHistoryItem,
  FuelPriceRecord,
  TransportKey,
  VehicleCostSettings,
} from '../types';
import {
  getFuelPriceHistory,
  getFuelPrices,
  getVehicleSettings,
  resetVehicleSettings,
  saveFuelPrices,
  saveVehicleSettings,
} from '../utils/storage';
import { simulateGasPriceImpact } from '../utils/fareEngine';

interface FuelPriceManagerProps {
  onFuelPriceUpdated?: () => void;
}

export const FuelPriceManager: React.FC<FuelPriceManagerProps> = ({ onFuelPriceUpdated }) => {
  // Fuel Price State
  const [fuelPrices, setFuelPrices] = useState<FuelPriceRecord>(() => getFuelPrices());
  const [priceInput, setPriceInput] = useState<string>(String(fuelPrices.pricePerLiter));
  const [sourceInput, setSourceInput] = useState<string>(fuelPrices.source);
  const [dateInput, setDateInput] = useState<string>(fuelPrices.lastUpdated);

  // History State
  const [history, setHistory] = useState<FuelPriceHistoryItem[]>(() => getFuelPriceHistory());

  // Vehicle Settings State
  const [vehicleSettings, setVehicleSettings] = useState<Record<TransportKey, VehicleCostSettings>>(() =>
    getVehicleSettings()
  );

  // Success / Feedback Message
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  // "What If" Simulation State
  const [simulatedPrice, setSimulatedPrice] = useState<number>(65);
  const [simDistanceKm, setSimDistanceKm] = useState<number>(5.0);

  const handleSaveFuelPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(priceInput);
    if (isNaN(num) || num <= 0) {
      alert('Please enter a valid gasoline price per liter.');
      return;
    }

    const updated = saveFuelPrices({
      pricePerLiter: num,
      source: sourceInput.trim() || 'To be verified',
      lastUpdated: dateInput.trim() || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      isSample: false,
    });

    setFuelPrices(updated);
    setHistory(getFuelPriceHistory());
    setSavedFeedback('Gasoline price database updated successfully!');
    if (onFuelPriceUpdated) onFuelPriceUpdated();

    setTimeout(() => setSavedFeedback(null), 3000);
  };

  const handleSaveVehicleConfig = (key: TransportKey, updates: Partial<VehicleCostSettings>) => {
    const updated = saveVehicleSettings({
      [key]: updates,
    });
    setVehicleSettings(updated);
    setSavedFeedback(`Vehicle settings for ${key} updated.`);
    if (onFuelPriceUpdated) onFuelPriceUpdated();
    setTimeout(() => setSavedFeedback(null), 3000);
  };

  const handleResetDefaults = () => {
    if (confirm('Reset vehicle fuel efficiency and operating expenses to default assumptions?')) {
      const def = resetVehicleSettings();
      setVehicleSettings(def);
      setSavedFeedback('Vehicle settings reset to defaults.');
      if (onFuelPriceUpdated) onFuelPriceUpdated();
      setTimeout(() => setSavedFeedback(null), 3000);
    }
  };

  // Run simulation metrics
  const motoSim = simulateGasPriceImpact({
    distanceKm: simDistanceKm,
    currentGasPrice: fuelPrices.pricePerLiter,
    newGasPrice: simulatedPrice,
    transportKey: 'motorcycle',
    passengerCount: 1,
  });

  const triSim = simulateGasPriceImpact({
    distanceKm: simDistanceKm,
    currentGasPrice: fuelPrices.pricePerLiter,
    newGasPrice: simulatedPrice,
    transportKey: 'tricycle',
    passengerCount: 3,
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#C97A91] text-white p-5 sm:p-6 rounded-3xl shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
          <Fuel className="w-4 h-4" />
          <span>Fuel Cost &amp; Operating Expense Engine</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
          Fuel Price Database &amp; Vehicle Config
        </h2>
        <p className="text-sm text-[#F5E6EB] max-w-xl leading-relaxed">
          Tagum Fare Guide calculates transportation fares using current gasoline prices, vehicle fuel efficiency,
          operating allowances, and driver profit margins.
        </p>
      </div>

      {/* Prominent Mandatory Sample Notice */}
      <div className="bg-amber-50 border-2 border-amber-300/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm text-amber-900">
          <div className="font-extrabold uppercase tracking-wide flex items-center gap-2">
            <span>SAMPLE DATA — NOT CURRENT OFFICIAL PRICE</span>
          </div>
          <p className="leading-relaxed text-amber-800">
            Fuel prices and vehicle operating parameters shown in this application are benchmark estimates for
            cost analysis. The official fare should be followed where applicable.
          </p>
        </div>
      </div>

      {savedFeedback && (
        <div className="bg-[#F5E6EB] border border-[#C97A91] text-[#352B2F] px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#C97A91] shrink-0" />
          <span>{savedFeedback}</span>
        </div>
      )}

      {/* Current Gasoline Price Record Display & Edit */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E6D5DA] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6D5DA] pb-3">
          <div>
            <h3 className="font-extrabold text-lg sm:text-xl text-[#352B2F]">
              Gasoline Benchmark Price
            </h3>
            <p className="text-xs text-[#756A6F]">
              Active baseline price used in all trip fuel calculations
            </p>
          </div>
          <div className="inline-flex items-center gap-2 bg-[#F5E6EB] text-[#C97A91] font-black text-sm px-3.5 py-1.5 rounded-full border border-[#E6D5DA]">
            <Fuel className="w-4 h-4" />
            <span>₱{fuelPrices.pricePerLiter.toFixed(2)} / Liter</span>
          </div>
        </div>

        {/* Database JSON representation preview */}
        <div className="bg-[#352B2F] text-[#F5E6EB] p-4 rounded-2xl font-mono text-xs overflow-x-auto shadow-inner space-y-1">
          <div className="text-[#E6D5DA]/70">// Stored Fuel Price Record</div>
          <div>const fuelPrices = &#123;</div>
          <div className="pl-4">gasoline: &#123;</div>
          <div className="pl-8">pricePerLiter: {fuelPrices.pricePerLiter.toFixed(2)},</div>
          <div className="pl-8">unit: &quot;{fuelPrices.unit}&quot;,</div>
          <div className="pl-8">source: &quot;{fuelPrices.source}&quot;,</div>
          <div className="pl-8">lastUpdated: &quot;{fuelPrices.lastUpdated}&quot;</div>
          <div className="pl-4">&#125;</div>
          <div>&#125;;</div>
        </div>

        {/* Editable Form */}
        <form onSubmit={handleSaveFuelPrice} className="pt-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#756A6F] uppercase tracking-wider">
                Price Per Liter (PHP)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[#756A6F] text-sm">
                  ₱
                </span>
                <input
                  type="number"
                  step="0.25"
                  min="30"
                  max="150"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-[#E6D5DA] font-bold text-[#352B2F] focus:ring-2 focus:ring-[#C97A91] focus:outline-hidden text-sm"
                  placeholder="60.00"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#756A6F] uppercase tracking-wider">
                Source
              </label>
              <input
                type="text"
                value={sourceInput}
                onChange={(e) => setSourceInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6D5DA] font-medium text-[#352B2F] focus:ring-2 focus:ring-[#C97A91] focus:outline-hidden text-sm"
                placeholder="To be verified / Survey"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#756A6F] uppercase tracking-wider">
                Last Updated Date
              </label>
              <input
                type="text"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6D5DA] font-medium text-[#352B2F] focus:ring-2 focus:ring-[#C97A91] focus:outline-hidden text-sm"
                placeholder="August 28, 2026"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#C97A91] hover:bg-[#A95F76] active:bg-[#8F4E62] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Update Gasoline Price</span>
            </button>
          </div>
        </form>
      </div>

      {/* Fuel Price History Table */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E6D5DA] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6D5DA] pb-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#C97A91]" />
            <h3 className="font-extrabold text-lg text-[#352B2F]">
              Fuel Price History
            </h3>
          </div>
          <span className="text-xs text-[#756A6F]">
            {history.length} Record{history.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-[#E6D5DA] rounded-xl overflow-hidden">
            <thead className="bg-[#FCF8F9] text-[#756A6F] font-bold uppercase border-b border-[#E6D5DA]">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3 text-right">Price (PHP/L)</th>
                <th className="p-3">Source</th>
                <th className="p-3">Status / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6D5DA] font-medium">
              {history.map((item) => (
                <tr key={item.id} className="hover:bg-[#FCF8F9]">
                  <td className="p-3 font-semibold text-[#352B2F] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#756A6F]" />
                    <span>{item.date}</span>
                  </td>
                  <td className="p-3 text-right font-black text-[#A95F76]">
                    ₱{item.pricePerLiter.toFixed(2)}
                  </td>
                  <td className="p-3 text-[#756A6F]">{item.source || 'Standard Survey'}</td>
                  <td className="p-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                      {item.note || 'SAMPLE DATA'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vehicle Efficiency & Operating Expense Parameters */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E6D5DA] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6D5DA] pb-3">
          <div>
            <h3 className="font-extrabold text-lg sm:text-xl text-[#352B2F]">
              Vehicle Cost &amp; Efficiency Parameters
            </h3>
            <p className="text-xs text-[#756A6F]">
              Adjust vehicle fuel efficiency, maintenance expense per km, capacity, and profit margin
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-xs text-[#756A6F] hover:text-[#C97A91] font-semibold flex items-center gap-1 p-1.5 rounded-lg hover:bg-[#F5E6EB]/50 transition-colors cursor-pointer"
            title="Reset to default assumptions"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Motorcycle Card */}
          <div className="p-4 sm:p-5 rounded-2xl border-2 border-[#E6D5DA] bg-[#FCF8F9] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏍️</span>
                <div>
                  <h4 className="font-black text-[#352B2F]">Motorcycle</h4>
                  <p className="text-[11px] text-[#756A6F]">Solo Commuter Transport</p>
                </div>
              </div>
              <span className="text-xs font-bold bg-white text-[#C97A91] px-2.5 py-1 rounded-full border border-[#E6D5DA]">
                Max {vehicleSettings.motorcycle.capacity} Pax
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E6D5DA]">
                <span className="font-medium text-[#756A6F]">Fuel Efficiency:</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="10"
                    max="80"
                    value={vehicleSettings.motorcycle.kmPerLiter}
                    onChange={(e) =>
                      handleSaveVehicleConfig('motorcycle', {
                        kmPerLiter: parseFloat(e.target.value) || 35,
                      })
                    }
                    className="w-16 p-1 text-right font-bold text-[#352B2F] border border-[#E6D5DA] rounded focus:ring-1 focus:ring-[#C97A91] focus:outline-hidden"
                  />
                  <span className="font-bold text-[#756A6F]">km/L</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E6D5DA]">
                <span className="font-medium text-[#756A6F]">Operating Cost per km:</span>
                <div className="flex items-center gap-1">
                  <span className="font-bold text-[#756A6F]">₱</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="20"
                    value={vehicleSettings.motorcycle.operatingCostPerKm}
                    onChange={(e) =>
                      handleSaveVehicleConfig('motorcycle', {
                        operatingCostPerKm: parseFloat(e.target.value) || 2,
                      })
                    }
                    className="w-16 p-1 text-right font-bold text-[#352B2F] border border-[#E6D5DA] rounded focus:ring-1 focus:ring-[#C97A91] focus:outline-hidden"
                  />
                  <span className="font-bold text-[#756A6F]">/km</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E6D5DA]">
                <span className="font-medium text-[#756A6F]">Driver Profit Margin:</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={vehicleSettings.motorcycle.profitMarginPercent}
                    onChange={(e) =>
                      handleSaveVehicleConfig('motorcycle', {
                        profitMarginPercent: parseFloat(e.target.value) || 30,
                      })
                    }
                    className="w-16 p-1 text-right font-bold text-[#352B2F] border border-[#E6D5DA] rounded focus:ring-1 focus:ring-[#C97A91] focus:outline-hidden"
                  />
                  <span className="font-bold text-[#756A6F]">%</span>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-[#756A6F] italic">
              Example profit margin — adjustable
            </p>
          </div>

          {/* Tricycle Card */}
          <div className="p-4 sm:p-5 rounded-2xl border-2 border-[#E6D5DA] bg-[#FCF8F9] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🛺</span>
                <div>
                  <h4 className="font-black text-[#352B2F]">Tricycle</h4>
                  <p className="text-[11px] text-[#756A6F]">Shared / Route Commuter Transport</p>
                </div>
              </div>
              <span className="text-xs font-bold bg-white text-[#C97A91] px-2.5 py-1 rounded-full border border-[#E6D5DA]">
                Max {vehicleSettings.tricycle.capacity} Pax
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E6D5DA]">
                <span className="font-medium text-[#756A6F]">Fuel Efficiency:</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="10"
                    max="50"
                    value={vehicleSettings.tricycle.kmPerLiter}
                    onChange={(e) =>
                      handleSaveVehicleConfig('tricycle', {
                        kmPerLiter: parseFloat(e.target.value) || 20,
                      })
                    }
                    className="w-16 p-1 text-right font-bold text-[#352B2F] border border-[#E6D5DA] rounded focus:ring-1 focus:ring-[#C97A91] focus:outline-hidden"
                  />
                  <span className="font-bold text-[#756A6F]">km/L</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E6D5DA]">
                <span className="font-medium text-[#756A6F]">Operating Cost per km:</span>
                <div className="flex items-center gap-1">
                  <span className="font-bold text-[#756A6F]">₱</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="20"
                    value={vehicleSettings.tricycle.operatingCostPerKm}
                    onChange={(e) =>
                      handleSaveVehicleConfig('tricycle', {
                        operatingCostPerKm: parseFloat(e.target.value) || 3,
                      })
                    }
                    className="w-16 p-1 text-right font-bold text-[#352B2F] border border-[#E6D5DA] rounded focus:ring-1 focus:ring-[#C97A91] focus:outline-hidden"
                  />
                  <span className="font-bold text-[#756A6F]">/km</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E6D5DA]">
                <span className="font-medium text-[#756A6F]">Driver Profit Margin:</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={vehicleSettings.tricycle.profitMarginPercent}
                    onChange={(e) =>
                      handleSaveVehicleConfig('tricycle', {
                        profitMarginPercent: parseFloat(e.target.value) || 30,
                      })
                    }
                    className="w-16 p-1 text-right font-bold text-[#352B2F] border border-[#E6D5DA] rounded focus:ring-1 focus:ring-[#C97A91] focus:outline-hidden"
                  />
                  <span className="font-bold text-[#756A6F]">%</span>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-[#756A6F] italic">
              Example profit margin — adjustable
            </p>
          </div>
        </div>
      </div>

      {/* "WHAT IF GAS PRICES INCREASE?" SIMULATION PLAYGROUND */}
      <div className="bg-[#FCF8F9] rounded-3xl p-5 sm:p-7 border-2 border-[#E6D5DA] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6D5DA] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#C97A91] text-white flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg sm:text-xl text-[#352B2F]">
                &ldquo;What If Gas Prices Increase?&rdquo; Simulation
              </h3>
              <p className="text-xs text-[#756A6F]">
                Simulate different gasoline prices to see the direct mathematical impact on fares
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C97A91] bg-white px-3 py-1 rounded-full border border-[#E6D5DA] self-start sm:self-auto">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Simulator</span>
          </span>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2 bg-white p-4 rounded-2xl border border-[#E6D5DA]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#756A6F] uppercase">
                Simulated Gasoline Price:
              </span>
              <span className="text-lg font-black text-[#A95F76]">
                ₱{simulatedPrice.toFixed(2)} / L
              </span>
            </div>
            <input
              type="range"
              min="40"
              max="100"
              step="1"
              value={simulatedPrice}
              onChange={(e) => setSimulatedPrice(parseFloat(e.target.value))}
              className="w-full accent-[#C97A91] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#756A6F] font-bold">
              <span>₱40</span>
              <span>₱60 (Current Benchmark)</span>
              <span>₱80</span>
              <span>₱100</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[55, 60, 65, 70, 75, 80].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSimulatedPrice(preset)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    simulatedPrice === preset
                      ? 'bg-[#C97A91] text-white'
                      : 'bg-white border border-[#E6D5DA] text-[#352B2F] hover:bg-[#F5E6EB]/50'
                  }`}
                >
                  ₱{preset}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 bg-white p-4 rounded-2xl border border-[#E6D5DA]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#756A6F] uppercase">
                Trip Distance:
              </span>
              <span className="text-lg font-black text-[#352B2F]">
                {simDistanceKm.toFixed(1)} km
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="15"
              step="0.5"
              value={simDistanceKm}
              onChange={(e) => setSimDistanceKm(parseFloat(e.target.value))}
              className="w-full accent-[#C97A91] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#756A6F] font-bold">
              <span>1 km (City center)</span>
              <span>5 km (Cross-city)</span>
              <span>15 km (Outskirts)</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[2.0, 3.5, 5.0, 6.5, 10.0].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSimDistanceKm(preset)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    simDistanceKm === preset
                      ? 'bg-[#C97A91] text-white'
                      : 'bg-white border border-[#E6D5DA] text-[#352B2F] hover:bg-[#F5E6EB]/50'
                  }`}
                >
                  {preset} km
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Simulation Output Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Motorcycle Simulation */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E6D5DA] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏍️</span>
                <div>
                  <h4 className="font-extrabold text-[#352B2F]">Motorcycle (1 Pax)</h4>
                  <p className="text-[11px] text-[#756A6F]">Distance: {simDistanceKm} km</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                motoSim.difference > 0 ? 'bg-amber-100 text-amber-900' : motoSim.difference < 0 ? 'bg-[#F5E6EB] text-[#A95F76]' : 'bg-[#FCF8F9] text-[#756A6F]'
              }`}>
                {motoSim.difference >= 0 ? `+₱${motoSim.difference}` : `-₱${Math.abs(motoSim.difference)}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-[#FCF8F9] rounded-xl border border-[#E6D5DA]">
                <span className="text-[#756A6F] block">At ₱{fuelPrices.pricePerLiter}/L:</span>
                <span className="font-bold text-[#352B2F] text-sm">₱{motoSim.currentEstimate}</span>
                <span className="text-[10px] text-[#756A6F] block mt-0.5">Fuel: ₱{motoSim.currentFuelCost.toFixed(2)}</span>
              </div>
              <div className="p-2.5 bg-[#F5E6EB]/60 rounded-xl border border-[#E6D5DA]">
                <span className="text-[#A95F76] font-medium block">At ₱{simulatedPrice}/L:</span>
                <span className="font-black text-[#A95F76] text-sm">₱{motoSim.simulatedEstimate}</span>
                <span className="text-[10px] text-[#756A6F] block mt-0.5">Fuel: ₱{motoSim.simulatedFuelCost.toFixed(2)}</span>
              </div>
            </div>

            <p className="text-xs text-[#756A6F]">
              Fuel cost change: <strong>₱{motoSim.currentFuelCost.toFixed(2)} ➔ ₱{motoSim.simulatedFuelCost.toFixed(2)}</strong> ({motoSim.fuelCostDiff >= 0 ? `+₱${motoSim.fuelCostDiff.toFixed(2)}` : `-₱${Math.abs(motoSim.fuelCostDiff).toFixed(2)}`})
            </p>
          </div>

          {/* Tricycle Simulation */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E6D5DA] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🛺</span>
                <div>
                  <h4 className="font-extrabold text-[#352B2F]">Tricycle (3 Pax)</h4>
                  <p className="text-[11px] text-[#756A6F]">Distance: {simDistanceKm} km</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                triSim.difference > 0 ? 'bg-amber-100 text-amber-900' : triSim.difference < 0 ? 'bg-[#F5E6EB] text-[#A95F76]' : 'bg-[#FCF8F9] text-[#756A6F]'
              }`}>
                {triSim.difference >= 0 ? `+₱${triSim.difference}` : `-₱${Math.abs(triSim.difference)}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-[#FCF8F9] rounded-xl border border-[#E6D5DA]">
                <span className="text-[#756A6F] block">At ₱{fuelPrices.pricePerLiter}/L:</span>
                <span className="font-bold text-[#352B2F] text-sm">₱{triSim.currentEstimate} / pax</span>
                <span className="text-[10px] text-[#756A6F] block mt-0.5">Fuel: ₱{triSim.currentFuelCost.toFixed(2)}</span>
              </div>
              <div className="p-2.5 bg-[#F5E6EB]/60 rounded-xl border border-[#E6D5DA]">
                <span className="text-[#A95F76] font-medium block">At ₱{simulatedPrice}/L:</span>
                <span className="font-black text-[#A95F76] text-sm">₱{triSim.simulatedEstimate} / pax</span>
                <span className="text-[10px] text-[#756A6F] block mt-0.5">Fuel: ₱{triSim.simulatedFuelCost.toFixed(2)}</span>
              </div>
            </div>

            <p className="text-xs text-[#756A6F]">
              Fuel cost change: <strong>₱{triSim.currentFuelCost.toFixed(2)} ➔ ₱{triSim.simulatedFuelCost.toFixed(2)}</strong> ({triSim.fuelCostDiff >= 0 ? `+₱${triSim.fuelCostDiff.toFixed(2)}` : `-₱${Math.abs(triSim.fuelCostDiff).toFixed(2)}`})
            </p>
          </div>
        </div>

        {/* Informative Explanation */}
        <div className="p-3.5 bg-white rounded-xl border border-[#E6D5DA] text-xs text-[#756A6F] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#C97A91] shrink-0 mt-0.5" />
          <p>
            <strong>Analytical purpose:</strong> Demonstrates how fuel price changes impact transportation operating costs.
            Because fuel represents only a portion of total trip costs alongside maintenance, depreciation, and driver labor,
            a ₱5/L increase in gasoline translates to a proportionate, realistic adjustment in estimated fare.
          </p>
        </div>
      </div>
    </div>
  );
};
