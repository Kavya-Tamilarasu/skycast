import { motion } from 'motion/react';
import {
  Droplets,
  Wind,
  Eye,
  Gauge,
  Cloud,
  Sunrise,
  Sunset,
  Compass,
  Navigation,
  Thermometer,
  CloudRain,
  Shield,
  Leaf
} from 'lucide-react';
import { formatLocalTime } from '../utils/formatDate';

interface WeatherDetailsProps {
  data: any;
  airQuality?: any;
  uvIndex?: number;
  tempUnit: 'C' | 'F';
}

function getWindDirection(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((deg % 360) / 45)) % 8;
  return directions[index];
}

export default function WeatherDetails({ data, airQuality, uvIndex = 0, tempUnit }: WeatherDetailsProps) {
  const { main, wind, visibility, clouds, sys, timezone, rain } = data;

  const humidity = main.humidity;
  const pressure = main.pressure;
  const tempC = main.temp; // temp is always in Celsius in root raw state
  const feelsLikeC = main.feels_like;
  const windSpeed = wind.speed;
  const windDeg = wind.deg;
  const windGust = wind.gust || (windSpeed * 1.2); // Fallback estimate
  const cloudPct = clouds.all;
  const sunrise = sys.sunrise;
  const sunset = sys.sunset;

  // Rain details
  const rainAmount = rain?.['1h'] || rain?.['3h'] || 0;
  // Estimated probability based on clouds and humidity
  const estimatedRainProb = rain ? 100 : Math.min(100, Math.max(0, Math.round((cloudPct * 0.7) + (humidity * 0.3) - 20)));

  // Dew Point Calculation (Magnus-Tetens)
  const dewPointC = Math.round(tempC - (100 - humidity) / 5);
  
  // Conversions based on active unit
  const displayTemp = (c: number) => tempUnit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);
  const feelsLikeVal = displayTemp(feelsLikeC);
  const tempVal = displayTemp(tempC);
  const dewPointVal = displayTemp(dewPointC);

  // Status Classifications
  const humidityStatus = humidity < 35 ? 'Dry' : humidity <= 65 ? 'Comfortable' : 'Humid';
  const visibilityStatus = visibility < 3000 ? 'Poor' : visibility < 8000 ? 'Moderate' : 'Excellent';
  const cloudStatus = cloudPct < 15 ? 'Clear' : cloudPct <= 50 ? 'Scattered' : 'Overcast';
  const pressureStatus = pressure < 1009 ? 'Low' : pressure <= 1018 ? 'Normal' : 'High';

  // Comfort Level (Feels Like classification)
  let comfortLevel = 'Pleasant';
  let comfortColor = 'text-emerald-500';
  if (feelsLikeC < 10) {
    comfortLevel = 'Cold';
    comfortColor = 'text-sky-500';
  } else if (feelsLikeC >= 10 && feelsLikeC < 24) {
    comfortLevel = 'Pleasant';
    comfortColor = 'text-emerald-500';
  } else if (feelsLikeC >= 24 && feelsLikeC < 32) {
    comfortLevel = 'Warm';
    comfortColor = 'text-amber-500';
  } else {
    comfortLevel = 'Hot';
    comfortColor = 'text-rose-500';
  }

  // UV Exposure classification
  let uvLevel = 'Low';
  let uvColor = 'text-green-500';
  if (uvIndex >= 3 && uvIndex < 6) {
    uvLevel = 'Moderate';
    uvColor = 'text-yellow-500';
  } else if (uvIndex >= 6 && uvIndex < 8) {
    uvLevel = 'High';
    uvColor = 'text-orange-500';
  } else if (uvIndex >= 8) {
    uvLevel = 'Very High';
    uvColor = 'text-rose-500';
  }

  // AQI classification (1 to 5)
  const aqiVal = airQuality?.list?.[0]?.main?.aqi || 1;
  const aqiMap: { [key: number]: { label: string; color: string } } = {
    1: { label: 'Good', color: 'text-green-500 bg-green-500/10' },
    2: { label: 'Fair', color: 'text-yellow-500 bg-yellow-500/10' },
    3: { label: 'Moderate', color: 'text-orange-500 bg-orange-500/10' },
    4: { label: 'Poor', color: 'text-rose-500 bg-rose-500/10' },
    5: { label: 'Very Poor', color: 'text-purple-500 bg-purple-500/10' },
  };
  const activeAqi = aqiMap[aqiVal] || { label: 'Good', color: 'text-green-500' };

  // Calculate feels_like needle rotation (from -10C to 45C -> map to -120deg to 120deg rotation)
  const clampedFeelsLike = Math.min(45, Math.max(-10, feelsLikeC));
  const needleRotation = ((clampedFeelsLike - (-10)) / (45 - (-10))) * 240 - 120;

  return (
    <div className="space-y-8" id="skycast-meteorology-telemetry">
      {/* Dynamic Advanced Gadgets Section (Top Row) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Feels Like Circular Gauge */}
        <motion.div
          whileHover={{ y: -4 }}
          className="glass-card p-6 rounded-3xl shadow-xl border border-slate-200/40 relative overflow-hidden hover:bg-white/45 hover:border-slate-300/60 transition-all duration-300 flex flex-col justify-between"
        >
          <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-sky-400/10 blur-[40px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-2 mb-4">
            <Thermometer className="w-4 h-4 text-sky-500" />
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Feels Like Gauge</span>
          </div>

          <div className="flex flex-col items-center justify-center my-2 relative">
            {/* SVG Circular Dial */}
            <svg viewBox="0 0 100 60" className="w-36 h-24 overflow-visible">
              {/* Dial Arc Background */}
              <path
                d="M 15,50 A 35,35 0 0,1 85,50"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Colored Threshold highlights */}
              <path
                d="M 15,50 A 35,35 0 0,1 40,24"
                fill="none"
                stroke="#38bdf8" // Cold blue
                strokeWidth="6"
              />
              <path
                d="M 40,24 A 35,35 0 0,1 65,24"
                fill="none"
                stroke="#10b981" // Pleasant green
                strokeWidth="6"
              />
              <path
                d="M 65,24 A 35,35 0 0,1 85,50"
                fill="none"
                stroke="#f59e0b" // Warm amber
                strokeWidth="6"
              />

              {/* Center Hub pin */}
              <circle cx="50" cy="50" r="3.5" fill="#475569" />
              
              {/* Animated Needle */}
              <motion.g
                animate={{ rotate: needleRotation }}
                style={{ originX: '50px', originY: '50px' }}
                transition={{ type: 'spring', stiffness: 60, damping: 12 }}
              >
                <line x1="50" y1="50" x2="50" y2="18" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
                <polygon points="48,22 52,22 50,14" fill="#1e293b" />
              </motion.g>
            </svg>

            {/* Value Display */}
            <div className="text-center -mt-2">
              <p className="text-3xl font-extrabold text-slate-900 leading-none">
                {feelsLikeVal}&deg;{tempUnit}
              </p>
              <p className={`text-xs font-bold ${comfortColor} mt-1.5 flex items-center justify-center gap-1`}>
                <span>Comfort Index:</span>
                <span className="underline decoration-wavy">{comfortLevel}</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Wind Compass */}
        <motion.div
          whileHover={{ y: -4 }}
          className="glass-card p-6 rounded-3xl shadow-xl border border-slate-200/40 relative overflow-hidden hover:bg-white/45 hover:border-slate-300/60 transition-all duration-300 flex flex-col justify-between"
        >
          <div className="absolute bottom-[-10%] left-[-10%] w-32 h-32 bg-emerald-400/10 blur-[40px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Wind Direction</span>
          </div>

          <div className="flex items-center justify-between my-2 gap-4">
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Heading</span>
              <span className="text-2xl font-extrabold text-slate-950 mt-0.5 leading-none">
                {getWindDirection(windDeg)}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 mt-1 font-mono">
                {windDeg}&deg; Azimuth
              </span>

              <div className="mt-3.5 space-y-1">
                <p className="text-xs font-medium text-slate-600 flex items-center gap-1">
                  <span>Speed:</span>
                  <span className="font-extrabold font-mono text-slate-900">{windSpeed.toFixed(1)} m/s</span>
                </p>
                <p className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                  <span>Gusts:</span>
                  <span className="font-bold font-mono text-slate-800">{windGust.toFixed(1)} m/s</span>
                </p>
              </div>
            </div>

            {/* Rotating Wind Compass Rose Dial */}
            <div className="w-20 h-20 rounded-full border-2 border-slate-300 relative flex items-center justify-center bg-slate-100/50 shadow-inner shrink-0 select-none">
              <span className="absolute top-1 text-[8px] font-extrabold text-slate-500 leading-none">N</span>
              <span className="absolute bottom-1 text-[8px] font-extrabold text-slate-500 leading-none">S</span>
              <span className="absolute left-1 text-[8px] font-extrabold text-slate-500 leading-none">W</span>
              <span className="absolute right-1 text-[8px] font-extrabold text-slate-500 leading-none">E</span>
              
              <div className="w-2 h-2 bg-emerald-500 rounded-full z-10 shadow-sm border border-white" />
              
              <motion.div
                animate={{ rotate: windDeg }}
                transition={{ type: 'spring', stiffness: 85, damping: 13 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="w-1.5 h-full relative flex justify-center">
                  {/* Compass pointers */}
                  <div className="absolute top-1.5 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[24px] border-b-emerald-500 filter drop-shadow-[0_0_2px_rgba(16,185,129,0.5)]" />
                  <div className="absolute bottom-1.5 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[18px] border-t-rose-500/80" />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Rain Probability / Precipitation */}
        <motion.div
          whileHover={{ y: -4 }}
          className="glass-card p-6 rounded-3xl shadow-xl border border-slate-200/40 relative overflow-hidden hover:bg-white/45 hover:border-slate-300/60 transition-all duration-300 flex flex-col justify-between"
        >
          <div className="absolute top-[-10%] left-[-10%] w-32 h-32 bg-blue-400/10 blur-[40px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-2 mb-4">
            <CloudRain className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Rain Chance</span>
          </div>

          <div className="space-y-4 my-2">
            <div>
              <p className="text-3xl font-extrabold text-slate-900 leading-none">
                {estimatedRainProb}%
              </p>
              <p className="text-[11px] font-semibold text-slate-500 mt-1.5">
                Precipitation potential based on micro-humidity
              </p>
            </div>

            {/* Custom Sliding Gradient Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden border border-slate-300/40">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${estimatedRainProb}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-blue-400 via-sky-500 to-indigo-600 rounded-full"
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                <span>0% Chance</span>
                <span className="text-blue-600">Rain: {rainAmount.toFixed(1)} mm/h</span>
              </div>
            </div>
          </div>
        </motion.div>

      </div>

      {/* Main Meteorological Grid Metrics Display */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-slate-500 rotate-45" />
          <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
            Unified Environmental Telemetry Indices
          </h4>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Humidity */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Humidity</span>
              <Droplets className="w-4 h-4 text-sky-500" />
            </div>
            <div className="mt-4 text-left">
              <p className="text-xl font-extrabold text-slate-900">{humidity}%</p>
              <span className="text-[10px] font-semibold text-slate-500 mt-1 block">{humidityStatus}</span>
            </div>
          </div>

          {/* Barometric Pressure */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Pressure</span>
              <Gauge className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-4 text-left">
              <p className="text-xl font-extrabold text-slate-900">{pressure} hPa</p>
              <span className="text-[10px] font-semibold text-slate-500 mt-1 block">{pressureStatus}</span>
            </div>
          </div>

          {/* Distance Visibility */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Visibility</span>
              <Eye className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="mt-4 text-left">
              <p className="text-xl font-extrabold text-slate-900">{(visibility / 1000).toFixed(1)} km</p>
              <span className="text-[10px] font-semibold text-slate-500 mt-1 block">{visibilityStatus} Sight</span>
            </div>
          </div>

          {/* Cloud Cover */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Cloud Cover</span>
              <Cloud className="w-4 h-4 text-slate-400" />
            </div>
            <div className="mt-4 text-left">
              <p className="text-xl font-extrabold text-slate-900">{cloudPct}%</p>
              <span className="text-[10px] font-semibold text-slate-500 mt-1 block">{cloudStatus}</span>
            </div>
          </div>

          {/* Dew Point */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Dew Point</span>
              <Thermometer className="w-4 h-4 text-blue-500" />
            </div>
            <div className="mt-4 text-left">
              <p className="text-xl font-extrabold text-slate-900">{dewPointVal}&deg;{tempUnit}</p>
              <span className="text-[10px] font-semibold text-slate-500 mt-1 block">Atmospheric condensation</span>
            </div>
          </div>

          {/* Solar UV Index */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">UV Index</span>
              <Shield className="w-4 h-4 text-rose-500" />
            </div>
            <div className="mt-4 text-left">
              <p className="text-xl font-extrabold text-slate-900">{uvIndex} / 11</p>
              <span className={`text-[10px] font-bold ${uvColor} mt-1 block`}>{uvLevel} Exposure</span>
            </div>
          </div>

          {/* Particulate AQI */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Air Quality</span>
              <Leaf className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="mt-4 text-left">
              <p className="text-xl font-extrabold text-slate-900">AQI {aqiVal} / 5</p>
              <span className="text-[10px] font-semibold mt-1 block">
                <span className={`px-1.5 py-0.5 rounded font-extrabold text-[9px] uppercase ${activeAqi.color}`}>
                  {activeAqi.label}
                </span>
              </span>
            </div>
          </div>

          {/* Sunrise / Sunset */}
          <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400">Sun Cycle</span>
              <div className="flex gap-1">
                <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                <Sunset className="w-3.5 h-3.5 text-rose-500" />
              </div>
            </div>
            <div className="mt-4 text-left">
              <p className="text-xs font-bold text-slate-900 flex items-center justify-between leading-snug">
                <span>Sunrise:</span>
                <span className="font-mono">{formatLocalTime(sunrise, timezone)}</span>
              </p>
              <p className="text-xs font-bold text-slate-900 flex items-center justify-between mt-1 leading-snug">
                <span>Sunset:</span>
                <span className="font-mono">{formatLocalTime(sunset, timezone)}</span>
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
