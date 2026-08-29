/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, X, MapPin, AlertCircle, School, ShoppingBag, Bus, Stethoscope, Building2, Landmark } from 'lucide-react';
import { TagumLocation, LocationCategory } from '../types';
import { TAGUM_LOCATIONS, OUTSIDE_TAGUM_PLACES } from '../data/tagumLocations';
import { isOutsideTagumCity } from '../data/tagumRoutes';

interface LocationSearchModalProps {
  isOpen: boolean;
  mode: 'origin' | 'destination';
  currentSelectedId?: string;
  onSelect: (location: TagumLocation) => void;
  onClose: () => void;
}

export const LocationSearchModal: React.FC<LocationSearchModalProps> = ({
  isOpen,
  mode,
  currentSelectedId,
  onSelect,
  onClose,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<LocationCategory | 'all'>('all');

  const title = mode === 'origin' ? 'Select Starting Location' : 'Select Destination';
  const placeholder = mode === 'origin' ? 'Search starting point in Tagum City...' : 'Search destination in Tagum City...';

  const isOutsideQuery = useMemo(() => {
    return isOutsideTagumCity(searchTerm);
  }, [searchTerm]);

  const filteredLocations = useMemo(() => {
    if (isOutsideQuery) return [];

    let list = TAGUM_LOCATIONS;
    if (selectedCategory !== 'all') {
      list = list.filter((loc) => loc.category === selectedCategory);
    }

    if (!searchTerm.trim()) {
      return list;
    }

    const term = searchTerm.toLowerCase().trim();
    return list.filter(
      (loc) =>
        loc.name.toLowerCase().includes(term) ||
        (loc.shortName && loc.shortName.toLowerCase().includes(term)) ||
        loc.barangay.toLowerCase().includes(term) ||
        loc.addressSnippet.toLowerCase().includes(term)
    );
  }, [searchTerm, selectedCategory, isOutsideQuery]);

  if (!isOpen) return null;

  const categories: { id: LocationCategory | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Places', icon: <MapPin className="w-3.5 h-3.5" /> },
    { id: 'school', label: 'Schools', icon: <School className="w-3.5 h-3.5" /> },
    { id: 'terminal', label: 'Terminals', icon: <Bus className="w-3.5 h-3.5" /> },
    { id: 'mall', label: 'Malls', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
    { id: 'civic', label: 'Govt / Civic', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'hospital', label: 'Hospitals', icon: <Stethoscope className="w-3.5 h-3.5" /> },
    { id: 'barangay', label: 'Barangays', icon: <Landmark className="w-3.5 h-3.5" /> },
  ];

  const getCategoryIcon = (cat: LocationCategory) => {
    switch (cat) {
      case 'school':
        return <School className="w-4 h-4 text-[#C97A91]" />;
      case 'terminal':
        return <Bus className="w-4 h-4 text-[#C97A91]" />;
      case 'mall':
        return <ShoppingBag className="w-4 h-4 text-[#C97A91]" />;
      case 'hospital':
        return <Stethoscope className="w-4 h-4 text-[#A95F76]" />;
      case 'civic':
        return <Building2 className="w-4 h-4 text-[#A95F76]" />;
      default:
        return <MapPin className="w-4 h-4 text-[#C97A91]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-[#E6D5DA]">
        {/* Header */}
        <div className="p-4 border-b border-[#E6D5DA] flex items-center justify-between bg-[#FCF8F9]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-bold">
              {mode === 'origin' ? 'A' : 'B'}
            </div>
            <div>
              <h2 className="font-bold text-base text-[#352B2F]">{title}</h2>
              <p className="text-xs text-[#756A6F]">Restricted to Tagum City only</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F5E6EB] text-[#756A6F] hover:text-[#352B2F] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Box */}
        <div className="p-3 border-b border-[#E6D5DA] bg-white">
          <div className="relative flex items-center">
            <Search className="w-5 h-5 text-[#756A6F] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={placeholder}
              className="w-full pl-10 pr-10 py-3 bg-[#FCF8F9] border border-[#E6D5DA] rounded-xl text-sm text-[#352B2F] placeholder:text-[#756A6F]/60 focus:outline-none focus:ring-2 focus:ring-[#C97A91] focus:border-transparent font-medium transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 p-1 rounded-full text-[#756A6F] hover:text-[#352B2F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Outside-Tagum City Detection Alert */}
          {isOutsideQuery && (
            <div className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">Outside Tagum City Boundary</strong>
                <p className="mt-0.5">
                  This application currently supports transportation routes within Tagum City only.
                </p>
                <p className="mt-1 text-[11px] text-amber-700">
                  Please select places within Tagum City (e.g. Poblacion, Apokon, Visayan Village, Mankilam, Magugpo, San Miguel).
                </p>
              </div>
            </div>
          )}

          {/* Category Chips */}
          {!isOutsideQuery && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-2.5 pb-1 no-scrollbar text-xs">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors font-medium cursor-pointer ${
                      isActive
                        ? 'bg-[#C97A91] text-white shadow-xs'
                        : 'bg-[#FCF8F9] text-[#352B2F] hover:bg-[#F5E6EB] border border-[#E6D5DA]'
                    }`}
                  >
                    {cat.icon}
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Location List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-[#E6D5DA]/60 max-h-[50vh]">
          {isOutsideQuery ? (
            <div className="p-8 text-center text-[#756A6F] text-sm">
              <MapPin className="w-10 h-10 text-amber-500/40 mx-auto mb-2" />
              <p className="font-semibold text-[#352B2F]">Location Outside Service Area</p>
              <p className="text-xs text-[#756A6F] mt-1 max-w-xs mx-auto">
                Tagum Fare Guide does not calculate routes outside Tagum City borders.
              </p>
            </div>
          ) : filteredLocations.length === 0 ? (
            <div className="p-8 text-center text-[#756A6F] text-sm">
              <p className="font-medium text-[#352B2F]">No matching Tagum City locations found</p>
              <p className="text-xs text-[#756A6F] mt-1">
                Try searching for a school, mall, terminal, or barangay (e.g., &quot;Public Market&quot;, &quot;UM&quot;, &quot;Apokon&quot;).
              </p>
            </div>
          ) : (
            filteredLocations.map((loc) => {
              const isSelected = loc.id === currentSelectedId;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    onSelect(loc);
                    onClose();
                  }}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-3 group cursor-pointer ${
                    isSelected
                      ? 'bg-[#F5E6EB]/80 border border-[#C97A91]/40'
                      : 'hover:bg-[#FCF8F9]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-white shadow-xs border border-[#E6D5DA] flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                    {getCategoryIcon(loc.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-semibold text-[#352B2F] truncate">
                        {loc.name}
                      </h4>
                      {loc.isPopular && (
                        <span className="bg-[#F5E6EB] text-[#A95F76] text-[10px] font-bold px-1.5 py-0.2 rounded shrink-0 border border-[#E6D5DA]">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#756A6F] truncate mt-0.5">
                      {loc.addressSnippet}
                    </p>
                    <span className="inline-block mt-1 text-[11px] text-[#A95F76] font-medium bg-[#FCF8F9] px-1.5 py-0.2 rounded border border-[#E6D5DA]">
                      Brgy. {loc.barangay}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Info */}
        <div className="p-3 bg-[#FCF8F9] border-t border-[#E6D5DA] flex items-center justify-between text-[11px] text-[#756A6F]">
          <span>Official Tagum City Locations ({TAGUM_LOCATIONS.length} places)</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[#C97A91] hover:text-[#A95F76] hover:underline cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
