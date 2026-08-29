/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, HelpCircle, ArrowRight, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import { evaluateDriverFare } from '../utils/fareEngine';
import { TransportKey } from '../types';

interface CheckMyFareModalProps {
  isOpen: boolean;
  expectedFare: number;
  passengerCount: number;
  passengerType: 'student' | 'regular';
  transportation: TransportKey;
  originName: string;
  destinationName: string;
  onClose: () => void;
}

export const CheckMyFareModal: React.FC<CheckMyFareModalProps> = ({
  isOpen,
  expectedFare,
  passengerCount: initialPaxCount,
  passengerType,
  transportation: initialTransport,
  originName,
  destinationName,
  onClose,
}) => {
  const [transport, setTransport] = useState<TransportKey>(initialTransport || 'motorcycle');
  const [estimatedInput, setEstimatedInput] = useState<string>(String(expectedFare || 30));
  const [askedInput, setAskedInput] = useState<string>('');
  const [passengers, setPassengers] = useState<number>(initialPaxCount || 1);
  const [hasEvaluated, setHasEvaluated] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentEst = parseFloat(estimatedInput) || expectedFare || 0;
  const askedAmount = parseFloat(askedInput) || 0;
  const evaluation = evaluateDriverFare(askedAmount, currentEst, passengers);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (askedAmount > 0) {
      setHasEvaluated(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl p-5 sm:p-7 shadow-2xl border border-[#E6D5DA] space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E6D5DA] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-bold">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-[#352B2F]">Check My Fare</h3>
              <p className="text-xs text-[#756A6F]">Compare driver&apos;s quote with app estimate</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F5E6EB] text-[#756A6F] hover:text-[#352B2F] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Trip Summary */}
        <div className="bg-[#FCF8F9] p-3.5 rounded-2xl text-xs space-y-1.5 border border-[#E6D5DA]">
          <div className="text-[#756A6F] font-semibold uppercase tracking-wider text-[10px]">
            Trip Route (Tagum City):
          </div>
          <div className="font-bold text-sm text-[#352B2F] flex items-center gap-1.5 truncate">
            <span className="truncate">{originName}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C97A91] shrink-0" />
            <span className="truncate">{destinationName}</span>
          </div>
        </div>

        {/* Form to enter / verify details */}
        <form onSubmit={handleCheck} className="space-y-4">
          {/* Transportation */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#756A6F] mb-1.5">
              Transportation:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTransport('motorcycle')}
                className={`p-2.5 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  transport === 'motorcycle'
                    ? 'border-[#C97A91] bg-[#F5E6EB] text-[#A95F76]'
                    : 'border-[#E6D5DA] bg-white text-[#756A6F] hover:bg-[#FCF8F9]'
                }`}
              >
                <span>🏍️</span>
                <span>Motorcycle</span>
              </button>
              <button
                type="button"
                onClick={() => setTransport('tricycle')}
                className={`p-2.5 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  transport === 'tricycle'
                    ? 'border-[#C97A91] bg-[#F5E6EB] text-[#A95F76]'
                    : 'border-[#E6D5DA] bg-white text-[#756A6F] hover:bg-[#FCF8F9]'
                }`}
              >
                <span>🛺</span>
                <span>Tricycle</span>
              </button>
            </div>
          </div>

          {/* Estimated Fare & Passengers */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#756A6F] mb-1.5">
                Estimated fare:
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-[#756A6F]">
                  ₱
                </span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={estimatedInput}
                  onChange={(e) => setEstimatedInput(e.target.value)}
                  className="w-full bg-white border-2 border-[#E6D5DA] focus:border-[#C97A91] rounded-xl py-2 pl-7 pr-3 text-sm font-bold text-[#352B2F] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#756A6F] mb-1.5">
                Passengers:
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={passengers}
                onChange={(e) => setPassengers(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-white border-2 border-[#E6D5DA] focus:border-[#C97A91] rounded-xl py-2 px-3 text-sm font-bold text-[#352B2F] outline-none"
              />
            </div>
          </div>

          {/* Driver Requested */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#756A6F] mb-1.5">
              Driver requested:
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-black text-[#756A6F]">
                ₱
              </span>
              <input
                type="number"
                min="1"
                step="1"
                required
                autoFocus
                placeholder="e.g. 50"
                value={askedInput}
                onChange={(e) => {
                  setAskedInput(e.target.value);
                  setHasEvaluated(false);
                }}
                className="w-full bg-white border-2 border-[#E6D5DA] focus:border-[#C97A91] rounded-2xl py-3 pl-8 pr-4 text-xl font-black text-[#352B2F] outline-none shadow-xs transition-colors"
              />
            </div>
            <p className="text-[11px] text-[#756A6F] mt-1">
              Enter the total amount the driver is asking for this ride.
            </p>
          </div>

          <button
            type="submit"
            disabled={!askedInput || parseFloat(askedInput) <= 0}
            className="w-full py-3.5 bg-[#C97A91] hover:bg-[#A95F76] active:bg-[#8F4E62] text-white font-black text-sm uppercase tracking-wide rounded-xl shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Compare Driver Fare
          </button>
        </form>

        {/* Evaluation Output Section */}
        {hasEvaluated && askedAmount > 0 && (
          <div className="space-y-3 pt-3 border-t border-[#E6D5DA] animate-in fade-in slide-in-from-bottom-2 duration-200">
            {/* Difference Block */}
            <div className="bg-[#FCF8F9] p-4 rounded-2xl border border-[#E6D5DA] space-y-2">
              <div className="flex items-center justify-between text-xs text-[#756A6F]">
                <span>Estimated Fare:</span>
                <strong className="text-sm font-bold text-[#352B2F]">₱{currentEst}</strong>
              </div>
              <div className="flex items-center justify-between text-xs text-[#756A6F]">
                <span>Driver Requested:</span>
                <strong className="text-sm font-bold text-[#352B2F]">₱{askedAmount}</strong>
              </div>
              <div className="pt-2 border-t border-[#E6D5DA] flex items-center justify-between">
                <span className="text-xs font-black uppercase text-[#756A6F]">Difference:</span>
                <span
                  className={`text-xl font-black ${
                    evaluation.difference > 0
                      ? 'text-amber-800'
                      : evaluation.difference < 0
                      ? 'text-[#A95F76]'
                      : 'text-[#352B2F]'
                  }`}
                >
                  {evaluation.difference > 0 ? `+₱${evaluation.difference}` : evaluation.difference < 0 ? `-₱${Math.abs(evaluation.difference)}` : '₱0'}
                </span>
              </div>
            </div>

            {/* Headline Message */}
            <div
              className={`p-4 rounded-2xl border text-sm font-semibold leading-snug flex items-start gap-2.5 ${
                evaluation.status === 'higher'
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : evaluation.status === 'lower'
                  ? 'bg-[#F5E6EB] border-[#E6D5DA] text-[#352B2F]'
                  : 'bg-blue-50 border-blue-200 text-blue-950'
              }`}
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <p className="font-bold">{evaluation.headlineMessage}</p>
              </div>
            </div>

            {/* Neutral Disclaimer */}
            <div className="p-3.5 bg-[#FCF8F9] border border-[#E6D5DA] rounded-xl text-xs text-[#756A6F] space-y-1">
              <div className="flex items-center gap-1 font-bold text-[#352B2F]">
                <ShieldAlert className="w-4 h-4 text-[#756A6F] shrink-0" />
                <span>Notice:</span>
              </div>
              <p className="italic">
                &ldquo;{evaluation.disclaimer}&rdquo;
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
