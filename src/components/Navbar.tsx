import { motion } from 'motion/react';
import { CloudRain, Heart, Sparkles } from 'lucide-react';
import { isDemoMode } from '../services/weatherApi';

interface NavbarProps {
  favoriteCount: number;
  onScrollToFavorites: () => void;
  tempUnit: 'C' | 'F';
  onToggleTempUnit: () => void;
}

export default function Navbar({
  favoriteCount,
  onScrollToFavorites,
  tempUnit,
  onToggleTempUnit,
}: NavbarProps) {
  return (
    <nav
      className="sticky top-0 z-50 w-full glass-card !rounded-none !border-t-0 !border-x-0 !border-b shadow-md"
      id="skycast-navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Dynamic Logo with pulse/shimmer animation */}
        <motion.div
          className="flex items-center gap-2.5 cursor-pointer"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="bg-gradient-to-tr from-sky-400 to-blue-600 p-2.5 rounded-xl shadow-lg shadow-sky-500/20 text-white flex items-center justify-center">
            <CloudRain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
              SkyCast
              <span className="text-xs font-semibold py-0.5 px-1.5 rounded-md bg-sky-500/20 text-sky-600 border border-sky-400/20">
                PRO
              </span>
            </h1>
            <p className="text-[10px] text-slate-500 font-normal leading-none mt-0.5">
              Atmospheric Analytics
            </p>
          </div>
        </motion.div>

        {/* Demo Mode Badge for Preview Transparency */}
        {isDemoMode && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="hidden sm:flex items-center gap-1 bg-amber-500/20 border border-amber-400/30 px-3 py-1 rounded-full text-[11px] text-amber-600 font-medium"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            Active Sandbox Mode
          </motion.div>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Favorite Drawer Link */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onScrollToFavorites}
            className="relative p-2.5 rounded-xl bg-slate-200/50 border border-slate-300/30 hover:bg-slate-200/80 text-slate-800 transition duration-150 flex items-center justify-center cursor-pointer"
            title="Favorite Cities"
          >
            <Heart className={`w-5 h-5 ${favoriteCount > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-600'}`} />
            {favoriteCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-md shadow-rose-500/30"
              >
                {favoriteCount}
              </motion.span>
            )}
          </motion.button>

          {/* Celsius / Fahrenheit sliding selector switch */}
          <div className="flex bg-slate-200/50 border border-slate-300/30 p-0.5 rounded-xl text-xs font-semibold select-none mr-1">
            <button
              onClick={() => tempUnit !== 'C' && onToggleTempUnit()}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                tempUnit === 'C'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 hover:bg-slate-200/80 text-[11px]'
              }`}
            >
              &deg;C
            </button>
            <button
              onClick={() => tempUnit !== 'F' && onToggleTempUnit()}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                tempUnit === 'F'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 hover:bg-slate-200/80 text-[11px]'
              }`}
            >
              &deg;F
            </button>
          </div>
        </div>

      </div>
    </nav>
  );
}
