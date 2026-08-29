/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { TagumLocation, TransportType } from '../types';
import { TAGUM_LOCATIONS } from '../data/tagumLocations';
import { MapPin, Navigation, ZoomIn, ZoomOut, RotateCcw, Bus, School, ShoppingBag, Stethoscope, Building2, Layers } from 'lucide-react';

interface TagumTransitMapProps {
  origin: TagumLocation | null;
  destination: TagumLocation | null;
  transportType?: TransportType | 'ALL';
  onSelectLocationAsOrigin?: (location: TagumLocation) => void;
  onSelectLocationAsDestination?: (location: TagumLocation) => void;
}

export const TagumTransitMap: React.FC<TagumTransitMapProps> = ({
  origin,
  destination,
  transportType = 'Tricycle',
  onSelectLocationAsOrigin,
  onSelectLocationAsDestination,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedNode, setSelectedNode] = useState<TagumLocation | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredLocations = useMemo(() => {
    if (categoryFilter === 'all') return TAGUM_LOCATIONS;
    return TAGUM_LOCATIONS.filter((loc) => loc.category === categoryFilter);
  }, [categoryFilter]);

  // Handle zoom in/out
  const handleZoomIn = () => setZoomLevel((z) => Math.min(1.8, Math.round((z + 0.2) * 10) / 10));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(0.8, Math.round((z - 0.2) * 10) / 10));
  const handleReset = () => {
    setZoomLevel(1);
    setSelectedNode(null);
  };

  // Convert normalized coordinates (0..100) to SVG viewBox units (0..800, 0..600)
  const toSvgX = (x: number) => 50 + (x / 100) * 700;
  const toSvgY = (y: number) => 50 + (y / 100) * 500;

  const originCoords = origin ? { x: toSvgX(origin.mapCoord.x), y: toSvgY(origin.mapCoord.y) } : null;
  const destCoords = destination ? { x: toSvgX(destination.mapCoord.x), y: toSvgY(destination.mapCoord.y) } : null;

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-[#E6D5DA] space-y-4">
      {/* Map Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-lg sm:text-xl text-[#352B2F]">
              Tagum City Transit & Route Map
            </h3>
            <span className="bg-[#F5E6EB] text-[#C97A91] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#E6D5DA]">
              Offline Schematic
            </span>
          </div>
          <p className="text-xs text-[#756A6F] mt-0.5">
            Key transit corridors, schools, terminals, and route pathways
          </p>
        </div>

        {/* Map Controls */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-2 rounded-xl bg-white hover:bg-[#F5E6EB]/50 border border-[#E6D5DA] text-[#352B2F] text-xs font-bold transition-colors cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-2 rounded-xl bg-white hover:bg-[#F5E6EB]/50 border border-[#E6D5DA] text-[#352B2F] text-xs font-bold transition-colors cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-xl bg-white hover:bg-[#F5E6EB]/50 border border-[#E6D5DA] text-[#352B2F] text-xs font-bold transition-colors cursor-pointer"
            title="Reset map view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Badges */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
        {[
          { id: 'all', label: 'All Landmarks' },
          { id: 'terminal', label: '🚏 Terminals' },
          { id: 'school', label: '🎓 Schools' },
          { id: 'mall', label: '🛍️ Malls' },
          { id: 'civic', label: '🏛️ Civic' },
          { id: 'hospital', label: '🏥 Hospitals' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setCategoryFilter(f.id)}
            className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
              categoryFilter === f.id
                ? 'bg-[#C97A91] text-white shadow-2xs'
                : 'bg-white text-[#352B2F] hover:bg-[#F5E6EB] border border-[#E6D5DA]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* SVG Canvas Container */}
      <div className="relative w-full aspect-4/3 sm:aspect-16/9 bg-[#FCF8F9] rounded-2xl border border-[#E6D5DA] overflow-hidden shadow-inner">
        <svg
          viewBox="0 0 800 600"
          className="w-full h-full select-none transition-transform duration-300"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
        >
          {/* Subtle Grid background */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E6D5DA" strokeWidth="0.5" />
            </pattern>
            {/* Pulsing route line gradient */}
            <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C97A91" />
              <stop offset="100%" stopColor="#A95F76" />
            </linearGradient>
          </defs>
          <rect width="800" height="600" fill="url(#grid)" />

          {/* Major Geographical Road Arterials in Tagum City */}
          {/* 1. Daang Maharlika / Pan-Philippine Highway (North to South/West) */}
          <path
            d="M 150 150 Q 300 280, 500 350 T 720 400"
            fill="none"
            stroke="#D1D5DB"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 150 150 Q 300 280, 500 350 T 720 400"
            fill="none"
            stroke="#F9FAFB"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* 2. Pioneer Avenue (Central Tagum Commercial Spine) */}
          <path
            d="M 280 420 L 520 360"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 280 420 L 520 360"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* 3. JV Ayala Avenue to Apokon & New City Hall */}
          <path
            d="M 460 360 Q 560 380, 620 440"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* 4. Apokon Road towards DRMC */}
          <path
            d="M 500 350 Q 600 390, 680 450"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* 5. San Miguel / Canocotan Arterial Road */}
          <path
            d="M 380 390 L 320 520"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Road labels */}
          <text x="210" y="240" fill="#9CA3AF" fontSize="10" fontWeight="bold" letterSpacing="1">
            MAHARLIKA HIGHWAY
          </text>
          <text x="360" y="385" fill="#6B7280" fontSize="9" fontWeight="bold">
            PIONEER AVENUE
          </text>
          <text x="540" y="420" fill="#9CA3AF" fontSize="9" fontWeight="medium">
            JV AYALA AVE / APOKON
          </text>

          {/* Connective Trip Route Line if both Origin and Destination exist */}
          {originCoords && destCoords && (
            <g>
              {/* Shadow / glow */}
              <line
                x1={originCoords.x}
                y1={originCoords.y}
                x2={destCoords.x}
                y2={destCoords.y}
                stroke="#C97A91"
                strokeWidth="6"
                strokeOpacity="0.25"
                strokeLinecap="round"
              />
              {/* Main animated dashed route */}
              <line
                x1={originCoords.x}
                y1={originCoords.y}
                x2={destCoords.x}
                y2={destCoords.y}
                stroke="url(#routeGradient)"
                strokeWidth="3.5"
                strokeDasharray="8 6"
                strokeLinecap="round"
              />
              {/* Midpoint Mode Badge */}
              <g
                transform={`translate(${(originCoords.x + destCoords.x) / 2}, ${
                  (originCoords.y + destCoords.y) / 2
                })`}
              >
                <circle r="14" fill="#C97A91" stroke="#FFFFFF" strokeWidth="2" shadow="md" />
                <text
                  textAnchor="middle"
                  dy="4"
                  fill="#FFFFFF"
                  fontSize="12"
                  fontWeight="bold"
                >
                  {transportType === 'Motorcycle' ? '🏍️' : '🛺'}
                </text>
              </g>
            </g>
          )}

          {/* Render All Landmarks */}
          {filteredLocations.map((loc) => {
            const cx = toSvgX(loc.mapCoord.x);
            const cy = toSvgY(loc.mapCoord.y);
            const isOrigin = origin?.id === loc.id;
            const isDestination = destination?.id === loc.id;
            const isSelected = selectedNode?.id === loc.id;

            let fillColor = '#C97A91';
            let strokeColor = '#A95F76';

            if (loc.category === 'school') {
              fillColor = '#818CF8';
              strokeColor = '#6366F1';
            } else if (loc.category === 'mall') {
              fillColor = '#F472B6';
              strokeColor = '#DB2777';
            } else if (loc.category === 'hospital') {
              fillColor = '#FB7185';
              strokeColor = '#E11D48';
            } else if (loc.category === 'terminal') {
              fillColor = '#FBBF24';
              strokeColor = '#D97706';
            } else if (loc.category === 'civic') {
              fillColor = '#A78BFA';
              strokeColor = '#7C3AED';
            }

            return (
              <g
                key={loc.id}
                onClick={() => setSelectedNode(loc)}
                className="cursor-pointer transition-transform hover:scale-125 group"
                style={{ transformOrigin: `${cx}px ${cy}px` }}
              >
                {/* Outer ring on hover / selected */}
                {(isSelected || isOrigin || isDestination) && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isOrigin || isDestination ? 14 : 11}
                    fill={isOrigin ? '#C97A91' : isDestination ? '#A95F76' : strokeColor}
                    fillOpacity="0.2"
                    stroke={isOrigin ? '#C97A91' : isDestination ? '#A95F76' : strokeColor}
                    strokeWidth="1.5"
                  />
                )}

                {/* Node Center Dot */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isOrigin || isDestination ? 7 : 5}
                  fill={isOrigin ? '#C97A91' : isDestination ? '#A95F76' : fillColor}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />

                {/* Node Label */}
                <text
                  x={cx}
                  y={cy - 9}
                  textAnchor="middle"
                  fill="#352B2F"
                  fontSize="9.5"
                  fontWeight={isOrigin || isDestination || loc.isPopular ? 'bold' : 'normal'}
                  className="pointer-events-none drop-shadow-xs"
                >
                  {loc.shortName || loc.name}
                </text>
              </g>
            );
          })}

          {/* Active Origin Pin (Point A) */}
          {originCoords && (
            <g transform={`translate(${originCoords.x}, ${originCoords.y - 18})`}>
              <rect x="-12" y="-18" width="24" height="20" rx="6" fill="#C97A91" stroke="#FFFFFF" strokeWidth="2" />
              <text x="0" y="-4" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                A
              </text>
              <polygon points="0,2 -4,-2 4,-2" fill="#C97A91" />
            </g>
          )}

          {/* Active Destination Pin (Point B) */}
          {destCoords && (
            <g transform={`translate(${destCoords.x}, ${destCoords.y - 18})`}>
              <rect x="-12" y="-18" width="24" height="20" rx="6" fill="#A95F76" stroke="#FFFFFF" strokeWidth="2" />
              <text x="0" y="-4" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                B
              </text>
              <polygon points="0,2 -4,-2 4,-2" fill="#A95F76" />
            </g>
          )}
        </svg>

        {/* Selected Landmark Quick Action Overlay Card */}
        {selectedNode && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xs bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-[#E6D5DA] animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-extrabold text-sm text-[#352B2F] leading-tight">
                  {selectedNode.name}
                </h4>
                <p className="text-[11px] text-[#756A6F] mt-0.5">
                  Brgy. {selectedNode.barangay}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="text-[#756A6F] hover:text-[#352B2F] p-1 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-2 mt-3 pt-2 border-t border-[#E6D5DA]">
              {onSelectLocationAsOrigin && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectLocationAsOrigin(selectedNode);
                    setSelectedNode(null);
                  }}
                  className="flex-1 py-1.5 px-2 bg-[#C97A91] hover:bg-[#A95F76] text-white text-xs font-bold rounded-lg transition-colors text-center cursor-pointer"
                >
                  Set as Origin (A)
                </button>
              )}

              {onSelectLocationAsDestination && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectLocationAsDestination(selectedNode);
                    setSelectedNode(null);
                  }}
                  className="flex-1 py-1.5 px-2 bg-[#A95F76] hover:bg-[#8F4E62] text-white text-xs font-bold rounded-lg transition-colors text-center cursor-pointer"
                >
                  Set as Dest (B)
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#756A6F] bg-[#FCF8F9] p-2.5 rounded-xl border border-[#E6D5DA]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C97A91]"></span> Starting Point (A)
          </span>
          <span className="flex items-center gap-1 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A95F76]"></span> Destination (B)
          </span>
        </div>
        <span className="text-[#756A6F]">
          Tip: Tap any landmark to set Origin or Destination
        </span>
      </div>
    </div>
  );
};
