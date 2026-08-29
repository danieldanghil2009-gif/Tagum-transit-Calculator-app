/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, Trash2, ArrowRight, Plus, Sparkles, Navigation } from 'lucide-react';
import { FavoriteTrip, TransportKey } from '../types';
import { TAGUM_LOCATIONS } from '../data/tagumLocations';

interface FavoritesViewProps {
  favorites: FavoriteTrip[];
  onSelectFavorite: (fav: FavoriteTrip) => void;
  onRemoveFavorite: (id: string) => void;
  onAddFavorite: (fav: Omit<FavoriteTrip, 'id' | 'createdAt'>) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favorites,
  onSelectFavorite,
  onRemoveFavorite,
  onAddFavorite,
}) => {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [originId, setOriginId] = useState(TAGUM_LOCATIONS[0].id);
  const [destinationId, setDestinationId] = useState(TAGUM_LOCATIONS[1].id);
  const [transportMode, setTransportMode] = useState<TransportKey>('motorcycle');
  const [customLabel, setCustomLabel] = useState('');

  const handleCreateFavorite = (e: React.FormEvent) => {
    e.preventDefault();
    const originLoc = TAGUM_LOCATIONS.find((l) => l.id === originId);
    const destLoc = TAGUM_LOCATIONS.find((l) => l.id === destinationId);

    if (originLoc && destLoc && originLoc.id !== destLoc.id) {
      onAddFavorite({
        label: customLabel.trim() || undefined,
        originId: originLoc.id,
        originName: originLoc.name,
        destinationId: destLoc.id,
        destinationName: destLoc.name,
        preferredTransport: transportMode,
        passengerType: 'student',
      });
      setIsAddingNew(false);
      setCustomLabel('');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-4 sm:p-5 rounded-3xl border border-[#E6D5DA] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-bold">
            <Star className="w-5 h-5 fill-[#C97A91]" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#352B2F]">Saved Favorite Trips</h2>
            <p className="text-xs text-[#756A6F]">Fast one-tap fare calculations (Stored locally)</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAddingNew(!isAddingNew)}
          className="inline-flex items-center gap-1 text-xs font-bold bg-[#C97A91] text-white hover:bg-[#A95F76] px-3 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom</span>
        </button>
      </div>

      {/* Add New Favorite Form */}
      {isAddingNew && (
        <form
          onSubmit={handleCreateFavorite}
          className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-[#E6D5DA] shadow-md space-y-3 animate-in fade-in duration-200"
        >
          <h3 className="text-sm font-extrabold text-[#352B2F] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#C97A91]" />
            Save a New Tagum City Route
          </h3>

          <div>
            <label className="block text-xs font-bold text-[#756A6F] mb-1">
              Custom Label (Optional, e.g. &quot;Daily School Trip&quot; or &quot;Home ➔ Mall&quot;)
            </label>
            <input
              type="text"
              placeholder="e.g. Daily School Commute"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl focus:outline-none focus:border-[#C97A91]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#756A6F] mb-1">
                Starting Location (Origin)
              </label>
              <select
                value={originId}
                onChange={(e) => setOriginId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl focus:outline-none focus:border-[#C97A91]"
              >
                {TAGUM_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#756A6F] mb-1">
                Destination
              </label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl focus:outline-none focus:border-[#C97A91]"
              >
                {TAGUM_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#756A6F] mb-1">
              Transportation Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTransportMode('motorcycle')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  transportMode === 'motorcycle'
                    ? 'border-[#C97A91] bg-[#F5E6EB] text-[#A95F76]'
                    : 'border-[#E6D5DA] bg-white text-[#756A6F]'
                }`}
              >
                <span>🏍️</span>
                <span>Motorcycle</span>
              </button>

              <button
                type="button"
                onClick={() => setTransportMode('tricycle')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  transportMode === 'tricycle'
                    ? 'border-[#C97A91] bg-[#F5E6EB] text-[#A95F76]'
                    : 'border-[#E6D5DA] bg-white text-[#756A6F]'
                }`}
              >
                <span>🛺</span>
                <span>Tricycle</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-3 py-1.5 text-xs font-bold text-[#756A6F] hover:text-[#352B2F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold bg-[#C97A91] text-white rounded-xl hover:bg-[#A95F76] cursor-pointer"
            >
              Save Trip
            </button>
          </div>
        </form>
      )}

      {/* Favorites List */}
      {favorites.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-[#E6D5DA] text-center space-y-2">
          <Star className="w-10 h-10 text-[#C97A91]/40 mx-auto" />
          <h4 className="font-bold text-base text-[#352B2F]">No Saved Favorites Yet</h4>
          <p className="text-xs text-[#756A6F] max-w-sm mx-auto">
            You can bookmark any frequent trip (like Home ➔ School or School ➔ City Hall) from the calculator card using the star icon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {favorites.map((fav) => (
            <div
              key={fav.id}
              className="bg-white p-4 rounded-2xl border border-[#E6D5DA] hover:border-[#C97A91] transition-all shadow-xs flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#A95F76] bg-[#F5E6EB] px-2 py-0.5 rounded-md flex items-center gap-1 border border-[#E6D5DA]">
                    <Star className="w-3 h-3 fill-[#C97A91] text-[#C97A91]" />
                    {fav.label || 'Saved Trip'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(fav.id);
                    }}
                    className="p-1 rounded-lg text-[#756A6F] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Route Path */}
                <div className="space-y-1 my-2">
                  <div className="text-xs font-semibold text-[#352B2F] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#C97A91] shrink-0"></span>
                    <span className="truncate">{fav.originName}</span>
                  </div>
                  <div className="text-xs font-semibold text-[#352B2F] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#A95F76] shrink-0"></span>
                    <span className="truncate">{fav.destinationName}</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#756A6F] flex items-center gap-1">
                  <span>{fav.preferredTransport === 'motorcycle' ? '🏍️ Motorcycle' : '🛺 Tricycle'}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={() => onSelectFavorite(fav)}
                className="mt-3 w-full py-2 px-3 bg-[#F5E6EB] hover:bg-[#C97A91] text-[#A95F76] hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Calculate This Trip</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
