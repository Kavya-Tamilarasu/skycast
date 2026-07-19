import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sun, Sunset, Sunrise, Clock, Compass, Sparkles, Moon } from 'lucide-react';
import { formatLocalTime } from '../utils/formatDate';

interface SunCycleProps {
  sunrise: number;
  sunset: number;
  timezone: number;
  currentDt: number;
}

export default function SunCycle({ sunrise, sunset, timezone, currentDt }: SunCycleProps) {
  const [now, setNow] = useState<number>(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Calculate day length
  const dayLengthSeconds = sunset - sunrise;
  const hours = Math.floor(dayLengthSeconds / 3600);
  const minutes = Math.floor((dayLengthSeconds % 3600) / 60);

  // Solar Noon (exactly halfway between sunrise and sunset)
  const solarNoon = sunrise + Math.floor(dayLengthSeconds / 2);

  // Golden Hour (approx 1 hr before sunset to sunset)
  const goldenHourStart = sunset - 3600;
  const goldenHourEnd = sunset;

  // Blue Hour (approx 40 minutes after sunset)
  const blueHourStart = sunset;
  const blueHourEnd = sunset + 2400;

  // Calculate Sun position percentage on the arc (from 0 to 100)
  // 0% at sunrise, 100% at sunset
  let percent = 0;
  let isDay = false;
  
  if (now >= sunrise && now <= sunset) {
    percent = ((now - sunrise) / (sunset - sunrise)) * 100;
    isDay = true;
  } else if (now > sunset) {
    percent = 100;
  } else {
    percent = 0;
  }

  // Map 0-100% to angle on semicircle (180deg to 0deg)
  // angle in radians = (180 - percent * 1.8) * Math.PI / 180
  const angleDeg = 180 - percent * 1.8;
  const angleRad = (angleDeg * Math.PI) / 180;

  // Semicircle center: x=100, y=100, radius=80
  // Sun coords on arc
  const radius = 80;
  const centerX = 100;
  const centerY = 100;
  const sunX = centerX + radius * Math.cos(angleRad);
  const sunY = centerY - radius * Math.sin(angleRad); // subtract because SVG y goes down

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/30 backdrop-blur-md border border-slate-200/40 p-6 rounded-3xl shadow-2xl text-slate-900 relative overflow-hidden transition-all duration-300 hover:border-slate-300/65 hover:bg-white/40 flex flex-col justify-between h-full"
      id="skycast-solar-cycle-card"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sun className="w-5 h-5 text-amber-500 animate-spin-slow" />
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 leading-none">
            Solar Chronometry
          </h3>
          <p className="text-[10px] text-slate-500 font-normal mt-0.5">
            Sunrise, Sunset & Solar Positioning Arc
          </p>
        </div>

      </div>

      {/* Solar Arc Graphic */}
      <div className="relative w-full flex justify-center py-4">
        <div className="relative w-56 h-32 flex items-end justify-center">
          <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible">
            {/* Semicircle Arc (Sky Dome) */}
            <path
              d="M 20,100 A 80,80 0 0,1 180,100"
              fill="none"
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            {/* Active Sun Path Arc */}
            {percent > 0 && (
              <path
                d={`M 20,100 A 80,80 0 0,1 ${sunX},${sunY}`}
                fill="none"
                stroke="url(#solarPathGrad)"
                strokeWidth="3.5"
              />
            )}

            {/* Horizon Ground Line */}
            <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(148, 163, 184, 0.3)" strokeWidth="1.5" />

            {/* Gradients */}
            <defs>
              <linearGradient id="solarPathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
              <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={1} />
                <stop offset="30%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </radialGradient>
            </defs>

            {/* Floating Sun Orb */}
            {isDay && (
              <>
                <motion.circle
                  animate={{ cx: sunX, cy: sunY, scale: [1, 1.15, 1] }}
                  r="12"
                  fill="url(#sunGlow)"
                  transition={{ 
                    cx: { type: 'spring', stiffness: 40, damping: 12 },
                    cy: { type: 'spring', stiffness: 40, damping: 12 },
                    scale: { repeat: Infinity, duration: 4, ease: "easeInOut" }
                  }}
                />
                <motion.circle 
                  animate={{ cx: sunX, cy: sunY }} 
                  r="4.5" 
                  fill="#f59e0b" 
                  stroke="#ffffff" 
                  strokeWidth="1.5" 
                  transition={{ type: 'spring', stiffness: 40, damping: 12 }}
                />
              </>
            )}
          </svg>

          {/* Symmetrical Displays for Sunrise & Sunset under arc ends */}
          <div className="absolute inset-x-0 bottom-0 flex justify-between px-1 text-slate-800">
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                <Sunrise className="w-3 h-3 text-amber-500" /> SUNRISE
              </span>
              <span className="text-xs font-bold font-mono mt-0.5">{formatLocalTime(sunrise, timezone)}</span>
            </div>
            <div className="flex flex-col items-end leading-tight">
              <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                <Sunset className="w-3 h-3 text-rose-500" /> SUNSET
              </span>
              <span className="text-xs font-bold font-mono mt-0.5">{formatLocalTime(sunset, timezone)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Solar Metrics Grid */}
      <div className="mt-4 pt-4 border-t border-slate-200/40 space-y-2 text-xs">
        {/* Day Length */}
        <div className="flex items-center justify-between text-slate-700 font-medium">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-sky-500" />
            <span>Day Length:</span>
          </div>
          <span className="font-bold font-mono text-slate-900">
            {hours}h {minutes}m
          </span>
        </div>

        {/* Solar Noon */}
        <div className="flex items-center justify-between text-slate-700 font-medium">
          <div className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-emerald-500" />
            <span>Solar Noon:</span>
          </div>
          <span className="font-bold font-mono text-slate-900">
            {formatLocalTime(solarNoon, timezone)}
          </span>
        </div>

        {/* Golden Hour */}
        <div className="flex items-center justify-between text-slate-700 font-medium">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Golden Hour:</span>
          </div>
          <span className="font-bold font-mono text-slate-900">
            {formatLocalTime(goldenHourStart, timezone)} - {formatLocalTime(goldenHourEnd, timezone)}
          </span>
        </div>

        {/* Blue Hour */}
        <div className="flex items-center justify-between text-slate-700 font-medium">
          <div className="flex items-center gap-2">
            <Moon className="w-3.5 h-3.5 text-indigo-500" />
            <span>Blue Hour:</span>
          </div>
          <span className="font-bold font-mono text-slate-900">
            {formatLocalTime(blueHourStart, timezone)} - {formatLocalTime(blueHourEnd, timezone)}
          </span>
        </div>
      </div>

      {/* Sun elevation state */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/20 flex items-center justify-between text-[11px] font-medium text-slate-500">
        <span>Horizon Index:</span>
        <span className="font-semibold text-sky-600">
          {isDay ? `Ascending (${Math.round(percent)}%)` : 'Below Horizon'}
        </span>
      </div>
    </motion.div>
  );
}
