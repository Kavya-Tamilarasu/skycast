import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Calendar, Clock, MapPin, Compass, AlertCircle, Share2, Check, Wind, Droplets, Eye, Gauge, Cloud } from 'lucide-react';
import { formatLocalDate, formatLocalTime } from '../utils/formatDate';
import { getLucideIcon } from '../utils/weatherIcons';
import PremiumHeroIcon from './PremiumHeroIcon';

function getFlagEmoji(countryCode: string): string {
  if (!countryCode) return '';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  try {
    return String.fromCodePoint(...codePoints);
  } catch (e) {
    return countryCode;
  }
}

interface WeatherCardProps {
  data: any;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  tempUnit: 'C' | 'F';
}

/**
 * Generate premium meteorological context advice based on localized metrics.
 */
function getWeatherAdvice(temp: number, condition: string, visibility: number, humidity: number, windSpeed: number) {
  if (condition.toLowerCase() === 'thunderstorm') {
    return {
      message: 'Lightning Alert! Severe convective system detected. Stay sheltered indoors.',
      color: 'from-purple-500/15 to-indigo-500/15 border-purple-300 text-slate-900'
    };
  }
  if (condition.toLowerCase() === 'rain' || condition.toLowerCase() === 'drizzle') {
    return {
      message: 'Shower Warning. Carry an umbrella and wear slip-resistant footwear.',
      color: 'from-blue-500/15 to-sky-500/15 border-blue-300 text-slate-900'
    };
  }
  if (condition.toLowerCase() === 'snow') {
    return {
      message: 'Freezing Alert. Icy surface hazards. Layer up with thermal garments.',
      color: 'from-sky-500/15 to-indigo-500/15 border-sky-300 text-slate-900'
    };
  }
  if (temp >= 32) {
    return {
      message: 'Extreme Thermal Stress. Drink plenty of water and restrict sun exposure.',
      color: 'from-amber-500/15 to-rose-500/15 border-amber-300 text-slate-900'
    };
  }
  if (temp <= 8) {
    return {
      message: 'Hypothermal Chills. A warm coat, wool scarf, and gloves are recommended.',
      color: 'from-cyan-500/15 to-blue-500/15 border-cyan-300 text-slate-900'
    };
  }
  if (visibility < 3000) {
    return {
      message: 'Fog Danger. Extremely low driving visibility. Use fog beams if traveling.',
      color: 'from-slate-500/15 to-slate-600/15 border-slate-300 text-slate-900'
    };
  }
  if (windSpeed > 9) {
    return {
      message: 'Gale Warning. High-velocity drafts. Watch out for unsecured airborne debris.',
      color: 'from-emerald-500/15 to-teal-500/15 border-emerald-300 text-slate-900'
    };
  }
  if (condition.toLowerCase() === 'clear') {
    return {
      message: 'Pristine Conditions. Ideal solar alignment for walking or cycling outside.',
      color: 'from-sky-500/15 to-blue-500/15 border-sky-300 text-slate-900'
    };
  }
  return {
    message: 'Stable atmosphere. Excellent visibility for casual daytime commutes.',
    color: 'from-blue-500/15 to-indigo-500/15 border-slate-200 text-slate-900'
  };
}

export default function WeatherCard({ data, isFavorite, onToggleFavorite, tempUnit }: WeatherCardProps) {
  const { name, sys, main, weather, timezone, visibility, wind } = data;
  const currentCondition = weather[0]?.main || 'Clear';
  const description = weather[0]?.description || 'clear sky';

  const [showShareToast, setShowShareToast] = useState(false);

  // Temperature conversions based on active unit
  const displayTemp = (c: number) => tempUnit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);
  const currentTemp = displayTemp(main.temp);
  const feelsLike = displayTemp(main.feels_like);
  const tempMin = displayTemp(main.temp_min);
  const tempMax = displayTemp(main.temp_max);

  const advice = getWeatherAdvice(main.temp, currentCondition, visibility, main.humidity, wind.speed);
  const WeatherIcon = getLucideIcon(weather[0]?.id, weather[0]?.icon);

  // Live ticking UTC system clock in seconds
  const [currentUtcTime, setCurrentUtcTime] = useState<number>(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentUtcTime(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleShare = () => {
    const text = `Current weather in ${name}, ${sys.country}: ${currentTemp}°${tempUnit}, ${description}. Feels like ${feelsLike}°${tempUnit}. Check it out on SkyCast!`;
    if (navigator.share) {
      navigator.share({
        title: `SkyCast Weather - ${name}`,
        text: text,
        url: window.location.href,
      }).catch(err => console.log('Share skipped', err));
    } else {
      navigator.clipboard.writeText(text + ' ' + window.location.href);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 3000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 sm:p-8 rounded-3xl shadow-2xl flex flex-col justify-between h-full relative overflow-hidden hover:shadow-sky-500/5"
      id="skycast-current-card"
    >
      {/* Decorative Neon Glow Spot from Immersive UI setup */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-sky-400/10 blur-[80px] rounded-full pointer-events-none"></div>

      {/* Share clipboard copy toast alert popup */}
      <AnimatePresence>
        {showShareToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-4 left-4 right-4 z-50 bg-emerald-500/90 border border-emerald-400/20 backdrop-blur-md p-3 rounded-2xl flex items-center justify-center gap-2 text-white text-xs font-semibold shadow-xl"
          >
            <Check className="w-4 h-4 text-white" />
            <span>Weather profile copied to clipboard!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10">
        {/* Top Header Row with Location, Share, and Favorites Toggle */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-2.5">
            <div className="mt-1 bg-slate-200/50 text-sky-600 p-1.5 rounded-xl border border-slate-200/65 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-sky-500" />
            </div>
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 leading-tight flex items-center gap-2">
                  <span className="text-2xl filter drop-shadow-sm select-none">{getFlagEmoji(sys.country)}</span>
                  <span>{name}</span>
                </h2>
                <span className="text-xs font-semibold text-sky-600 bg-sky-500/15 px-2.5 py-0.5 rounded-lg border border-sky-400/30">
                  {sys.country}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Geo-Coordinates: {data.coord.lat.toFixed(2)}&deg;N, {data.coord.lon.toFixed(2)}&deg;E &bull; Last Updated: {formatLocalTime(data.dt, timezone)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Share Trigger Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleShare}
              className="p-3 rounded-2xl bg-slate-200/50 hover:bg-slate-200/80 border border-slate-200/60 text-slate-500 hover:text-sky-500 transition shadow-lg cursor-pointer flex items-center justify-center"
              title="Share Weather Details"
            >
              <Share2 className="w-5 h-5" />
            </motion.button>

            {/* Favorite Trigger Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onToggleFavorite}
              className="p-3 rounded-2xl bg-slate-200/50 hover:bg-slate-200/80 border border-slate-200/60 text-slate-500 hover:text-rose-500 transition shadow-lg cursor-pointer flex items-center justify-center"
              title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'text-rose-500 fill-rose-500' : ''}`} />
            </motion.button>
          </div>
        </div>

        {/* Date / Time info */}
        <div className="flex flex-wrap gap-4 mt-5 text-xs text-slate-700 font-medium">
          <div className="flex items-center gap-1.5 bg-slate-200/50 px-3 py-1.5 rounded-full border border-slate-200/60">
            <Calendar className="w-3.5 h-3.5 text-sky-500" />
            <span>{formatLocalDate(currentUtcTime, timezone)}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-200/50 px-3 py-1.5 rounded-full border border-slate-200/60">
            <Clock className="w-3.5 h-3.5 text-sky-500 animate-pulse" />
            <span>{formatLocalTime(currentUtcTime, timezone)}</span>
          </div>
        </div>

        {/* Main Temperature Displays */}
        <div className="flex items-center justify-between gap-6 my-10">
          <div className="text-[72px] font-normal tracking-tighter text-slate-900 flex select-none leading-none items-start">
            {currentTemp}
            <span className="text-4xl font-normal text-sky-500 ml-1">&deg;{tempUnit}</span>
          </div>

          <div className="flex items-center justify-center p-3 bg-slate-200/40 rounded-full border border-slate-200/50 shadow-inner overflow-hidden">
            <PremiumHeroIcon condition={currentCondition} isNight={currentUtcTime > 0 && (currentUtcTime < (sys.sunrise || 0) || currentUtcTime > (sys.sunset || 0))} size={76} />
          </div>
        </div>

        {/* Condition & Detailed High/Low Text */}
        <div className="border-l-2 border-sky-500 pl-4 py-1 mb-6">
          <p className="text-2xl font-semibold text-slate-900 capitalize leading-tight">
            {currentCondition}
          </p>
          <p className="text-sm text-slate-600 capitalize font-normal mt-0.5">
            {description}
          </p>
          <div className="flex items-center gap-2 mt-3 text-xs text-slate-700 font-semibold uppercase tracking-wider">
            <span>Feels like {feelsLike}&deg;{tempUnit}</span>
            <span>&bull;</span>
            <span className="text-sky-600">{tempMin}&deg;{tempUnit} L</span>
            <span>&bull;</span>
            <span className="text-rose-500">{tempMax}&deg;{tempUnit} H</span>
          </div>
        </div>

        {/* Detailed Hero Micro-telemetry Grid */}
        <div className="grid grid-cols-2 gap-2 mb-8 text-xs font-semibold text-slate-800">
          <div className="flex items-center gap-2 bg-slate-100/40 border border-slate-200/40 p-2.5 rounded-2xl">
            <Wind className="w-4 h-4 text-sky-500" />
            <div>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Wind</p>
              <p>{wind.speed} m/s {(() => {
                const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
                const index = Math.round(((wind.deg % 360) / 45)) % 8;
                return directions[index];
              })()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100/40 border border-slate-200/40 p-2.5 rounded-2xl">
            <Droplets className="w-4 h-4 text-sky-500" />
            <div>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Humidity</p>
              <p>{main.humidity}%</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100/40 border border-slate-200/40 p-2.5 rounded-2xl">
            <Eye className="w-4 h-4 text-sky-500" />
            <div>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Visibility</p>
              <p>{(visibility / 1000).toFixed(1)} km</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100/40 border border-slate-200/40 p-2.5 rounded-2xl">
            <Gauge className="w-4 h-4 text-sky-500" />
            <div>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Pressure</p>
              <p>{main.pressure} hPa</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-100/40 border border-slate-200/40 p-2.5 rounded-2xl col-span-2">
            <Cloud className="w-4 h-4 text-sky-500" />
            <div>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Cloud Coverage</p>
              <p>{data.clouds?.all ?? 0}% coverage across region</p>
            </div>
          </div>
        </div>
      </div>

      {/* Advisory recommendation block */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        className={`bg-gradient-to-r ${advice.color} backdrop-blur-md border p-4.5 rounded-2xl flex items-start gap-3 mt-auto shadow-md relative z-10`}
      >
        <div className="mt-0.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-sky-500" />
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider leading-none mb-1.5 flex items-center gap-1 text-slate-800">
            <Compass className="w-3.5 h-3.5 animate-spin-slow text-sky-500" /> Meteorological Advisory
          </h4>
          <p className="text-xs font-medium leading-relaxed text-slate-700">{advice.message}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
