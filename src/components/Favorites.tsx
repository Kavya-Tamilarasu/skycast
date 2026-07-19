import { useState, Dispatch, SetStateAction } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, X, MapPin, ChevronLeft, ChevronRight, Search, Star, Pin } from 'lucide-react';

interface FavoritesProps {
  favorites: string[];
  activeCity: string;
  onSelectCity: (city: string) => void;
  onRemoveFavorite: (city: string) => void;
  setFavorites?: Dispatch<SetStateAction<string[]>>;
}

export default function Favorites({
  favorites,
  activeCity,
  onSelectCity,
  onRemoveFavorite,
  setFavorites,
}: FavoritesProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Handle reordering / shifting items
  const handleShift = (cityName: string, direction: 'left' | 'right') => {
    if (!setFavorites) return;
    const idx = favorites.indexOf(cityName);
    if (idx === -1) return;
    const targetIdx = direction === 'left' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= favorites.length) return;

    setFavorites((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  // Pin city: moves the selected city to the absolute top of the favorites list
  const handlePinToTop = (cityName: string) => {
    if (!setFavorites) return;
    setFavorites((prev) => {
      const filtered = prev.filter((c) => c !== cityName);
      return [cityName, ...filtered];
    });
  };

  // Filter based on user query
  const filteredFavorites = favorites.filter((city) =>
    city.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/30 backdrop-blur-md border border-slate-200/40 p-6 sm:p-8 rounded-3xl shadow-2xl text-slate-900 relative overflow-hidden transition-all duration-300 hover:border-slate-300/65 hover:shadow-sky-500/5"
      id="skycast-favorites-card"
    >
      {/* Decorative Neon Glow Spot */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-rose-400/10 blur-[80px] rounded-full pointer-events-none" />

      <div className="relative z-10 space-y-6">
        
        {/* Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse animate-duration-1000" />
            <div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900 leading-none">
                Saved Locations
              </h3>
              <p className="text-[10px] text-slate-500 font-semibold uppercase mt-1 tracking-wider">
                Custom Personal Observatory List ({favorites.length} / 10 saved)
              </p>
            </div>
          </div>

          {/* Real-time search filter */}
          {favorites.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search saved locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs font-semibold bg-white/40 border border-slate-200/50 rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:border-sky-400/60 focus:bg-white/70 transition-all text-slate-800"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-slate-400 hover:text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Favorites capacity bar */}
        <div className="w-full bg-slate-200/50 h-1 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(favorites.length / 10) * 100}%` }}
            className={`h-full ${favorites.length >= 10 ? 'bg-amber-500' : 'bg-rose-400'}`}
          />
        </div>

        {/* Saved List Cards Container */}
        <AnimatePresence mode="popLayout">
          {favorites.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-10 px-4"
            >
              <Heart className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-700 font-bold">No saved locations yet</p>
              <p className="text-xs text-slate-500 mt-1.5 font-normal leading-relaxed max-w-sm mx-auto">
                Search for any city above and tap the heart icon in the main card to pin it here for instant monitoring!
              </p>
            </motion.div>
          ) : filteredFavorites.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8"
            >
              <p className="text-xs font-bold text-slate-500">No matching saved cities found for "{searchQuery}"</p>
            </motion.div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {filteredFavorites.map((cityName, idx) => {
                const isActive = activeCity.toLowerCase() === cityName.toLowerCase();
                const isFirst = idx === 0;
                const isLast = idx === filteredFavorites.length - 1;

                return (
                  <motion.div
                    key={cityName}
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className={`group relative flex items-center pr-2 pl-4 py-2.5 rounded-2xl border transition-all duration-300 select-none ${
                      isActive
                        ? 'bg-sky-500/20 border-sky-400/40 text-slate-900 shadow-md shadow-sky-500/5'
                        : 'bg-white/40 border-slate-200/50 hover:border-slate-300 hover:bg-white/55 text-slate-800'
                    }`}
                  >
                    {/* Select Observatory Action */}
                    <button
                      type="button"
                      onClick={() => onSelectCity(cityName)}
                      className="flex items-center gap-1.5 text-xs font-extrabold text-left mr-3 cursor-pointer text-slate-900"
                    >
                      <MapPin className={`w-3.5 h-3.5 ${isActive ? 'text-sky-600' : 'text-sky-400'}`} />
                      <span>{cityName}</span>
                    </button>

                    {/* Interactive Action Belt */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ml-1">
                      
                      {/* Pin to top action */}
                      {!isFirst && (
                        <button
                          type="button"
                          onClick={() => handlePinToTop(cityName)}
                          className="p-1 rounded bg-slate-200/50 hover:bg-amber-100 text-slate-500 hover:text-amber-600 transition"
                          title="Pin to top of list"
                        >
                          <Star className="w-3 h-3 fill-current" />
                        </button>
                      )}

                      {/* Reorder Shift Left */}
                      {!isFirst && (
                        <button
                          type="button"
                          onClick={() => handleShift(cityName, 'left')}
                          className="p-1 rounded bg-slate-200/50 hover:bg-sky-100 text-slate-500 hover:text-sky-600 transition"
                          title="Move left"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                      )}

                      {/* Reorder Shift Right */}
                      {!isLast && (
                        <button
                          type="button"
                          onClick={() => handleShift(cityName, 'right')}
                          className="p-1 rounded bg-slate-200/50 hover:bg-sky-100 text-slate-500 hover:text-sky-600 transition"
                          title="Move right"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}

                    </div>

                    {/* Remove Action Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(cityName);
                      }}
                      className="p-1 ml-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition cursor-pointer"
                      title="Remove from favorites"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
