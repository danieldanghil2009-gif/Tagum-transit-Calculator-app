/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Calculator, Fuel, MapPin, Star, History, Info } from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavigationProps {
  activeTab: NavTab;
  favoritesCount: number;
  recentCount: number;
  onTabChange: (tab: NavTab) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  favoritesCount,
  recentCount,
  onTabChange,
}) => {
  const tabs: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'calculator', label: 'Calc', icon: <Calculator className="w-5 h-5" /> },
    { id: 'fuel', label: 'Fuel', icon: <Fuel className="w-5 h-5" /> },
    { id: 'map', label: 'Map', icon: <MapPin className="w-5 h-5" /> },
    {
      id: 'favorites',
      label: 'Saved',
      icon: <Star className="w-5 h-5" />,
      badge: favoritesCount > 0 ? favoritesCount : undefined,
    },
    {
      id: 'recent',
      label: 'Recent',
      icon: <History className="w-5 h-5" />,
      badge: recentCount > 0 ? recentCount : undefined,
    },
    { id: 'about', label: 'About', icon: <Info className="w-5 h-5" /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6D5DA] shadow-lg">
      <div className="max-w-3xl mx-auto px-2">
        <div className="flex items-center justify-around">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center justify-center py-2 px-2 sm:px-3 min-w-[50px] min-h-[54px] rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-[#C97A91] font-extrabold bg-[#F5E6EB]/40'
                    : 'text-[#756A6F] hover:text-[#352B2F] font-medium'
                }`}
              >
                {/* Active Indicator Top Pill */}
                {isActive && (
                  <span className="absolute top-0 w-8 h-1 bg-[#C97A91] rounded-full"></span>
                )}

                <div className="relative">
                  {tab.icon}
                  {tab.badge !== undefined && (
                    <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-[#C97A91] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                      {tab.badge > 9 ? '9+' : tab.badge}
                    </span>
                  )}
                </div>

                <span className="text-[10px] sm:text-[11px] mt-0.5 tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
