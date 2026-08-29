/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { History, Trash2, ArrowRight, Clock, MapPin } from 'lucide-react';
import { RecentTrip } from '../types';

interface RecentTripsViewProps {
  recentTrips: RecentTrip[];
  onSelectTrip: (trip: RecentTrip) => void;
  onClearHistory: () => void;
}

export const RecentTripsView: React.FC<RecentTripsViewProps> = ({
  recentTrips,
  onSelectTrip,
  onClearHistory,
}) => {
  const formatTime = (ts: number) => {
    const diffMin = Math.round((Date.now() - ts) / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.round(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return new Date(ts).toLocaleDateString();
  };

  const getTransportIcon = (type: string) => {
    return type.toLowerCase().includes('motorcycle') ? '🏍️' : '🛺';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-4 sm:p-5 rounded-3xl border border-[#E6D5DA] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-bold">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#352B2F]">Recent Calculations</h2>
            <p className="text-xs text-[#756A6F]">Your recent fare estimates (Offline local storage)</p>
          </div>
        </div>

        {recentTrips.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#756A6F] hover:text-red-600 px-2.5 py-1.5 rounded-xl hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Trips list */}
      {recentTrips.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-[#E6D5DA] text-center space-y-2">
          <Clock className="w-10 h-10 text-[#C97A91]/40 mx-auto" />
          <h4 className="font-bold text-base text-[#352B2F]">No Recent Trips Yet</h4>
          <p className="text-xs text-[#756A6F] max-w-sm mx-auto">
            Whenever you calculate a fare in Tagum City, it will be automatically saved here for quick reference.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {recentTrips.map((trip) => (
            <div
              key={trip.id}
              onClick={() => onSelectTrip(trip)}
              className="bg-white p-4 rounded-2xl border border-[#E6D5DA] hover:border-[#C97A91] transition-all shadow-xs flex items-center justify-between gap-3 cursor-pointer group"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FCF8F9] border border-[#E6D5DA] flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">
                  {getTransportIcon(trip.transportType)}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#352B2F] truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#C97A91] shrink-0" />
                    <span className="truncate">{trip.originName}</span>
                    <ArrowRight className="w-3 h-3 text-[#756A6F] shrink-0" />
                    <span className="truncate">{trip.destinationName}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-1 text-[11px] text-[#756A6F]">
                    <span className="font-semibold text-[#A95F76]">
                      {trip.transportType}
                    </span>
                    <span>•</span>
                    <span className="capitalize">
                      {trip.passengerType} ({trip.passengerCount} {trip.passengerCount === 1 ? 'pax' : 'pax'})
                    </span>
                    <span>•</span>
                    <span>{formatTime(trip.timestamp)}</span>
                  </div>
                </div>
              </div>

              {/* Price & Re-calculate button */}
              <div className="text-right shrink-0 flex flex-col items-end">
                <span className="text-base font-extrabold text-[#352B2F]">
                  ₱{trip.totalFare}
                </span>
                <span className="text-[10px] font-bold text-[#C97A91] group-hover:underline flex items-center gap-0.5 mt-0.5">
                  Recalculate <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
