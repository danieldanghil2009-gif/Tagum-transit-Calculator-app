/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, MapPin, Fuel } from 'lucide-react';

interface HeaderProps {
  onOpenAbout?: () => void;
  onOpenMap?: () => void;
  onOpenFuel?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAbout, onOpenMap, onOpenFuel }) => {
  return (
    <header className="bg-[#C97A91] text-white shadow-md sticky top-0 z-30 border-b border-[#A95F76]/40">
      <div className="max-w-3xl mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Tagum City Transportation Icon Badge */}
            <div className="w-11 h-11 rounded-xl bg-white text-[#C97A91] flex items-center justify-center shadow-inner shrink-0 font-bold text-2xl">
              🛺
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-xl sm:text-2xl tracking-tight leading-none text-white">
                  Tagum Fare Guide
                </h1>
                <span className="bg-white/20 text-white text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border border-white/30">
                  Tagum City
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#F5E6EB] font-medium mt-0.5 opacity-95">
                Know your fare before you ride.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenFuel && (
              <button
                type="button"
                onClick={onOpenFuel}
                className="hidden xs:inline-flex items-center gap-1 text-xs bg-white/15 hover:bg-white/25 text-white px-2.5 py-1.5 rounded-lg font-medium transition-colors border border-white/20 cursor-pointer"
                title="Fuel Price Database & Vehicle Config"
              >
                <Fuel className="w-3.5 h-3.5" />
                <span>Fuel</span>
              </button>
            )}

            {onOpenMap && (
              <button
                type="button"
                onClick={onOpenMap}
                className="hidden sm:inline-flex items-center gap-1 text-xs bg-white/15 hover:bg-white/25 text-white px-2.5 py-1.5 rounded-lg font-medium transition-colors border border-white/20 cursor-pointer"
                title="View Tagum City Transit Map"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Map</span>
              </button>
            )}

            {onOpenAbout && (
              <button
                type="button"
                onClick={onOpenAbout}
                className="inline-flex items-center gap-1 text-xs bg-white text-[#A95F76] hover:bg-[#F5E6EB] px-2.5 py-1.5 rounded-lg font-semibold shadow-sm transition-colors cursor-pointer"
                title="About Tagum Fare Guide & Legal Notice"
              >
                <ShieldCheck className="w-4 h-4 text-[#C97A91]" />
                <span className="hidden xs:inline">Notice</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
