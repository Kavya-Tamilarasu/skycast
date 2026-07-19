import { motion } from 'motion/react';
import { Sunrise, Sunset, Sun, Thermometer, CloudRain, Moon, Sparkles } from 'lucide-react';
import { formatLocalTime } from '../utils/formatDate';

interface WeatherTimelineProps {
  sunrise: number;
  sunset: number;
  timezone: number;
  currentDt: number;
  forecast: any;
  tempUnit: 'C' | 'F';
}

export default function WeatherTimeline({
  sunrise,
  sunset,
  timezone,
  currentDt,
  forecast,
  tempUnit,
}: WeatherTimelineProps) {
  const displayTemp = (c: number) => tempUnit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);

  // 1. Sunrise Time
  const sunriseTimeStr = formatLocalTime(sunrise, timezone);

  // 2. UV Peak (Solar Noon)
  const solarNoon = sunrise + Math.floor((sunset - sunrise) / 2);
  const uvPeakTimeStr = formatLocalTime(solarNoon, timezone);

  // 3. Highest Temperature (Find max temp in next 8 forecast periods ~24 hours)
  let highestTemp = -999;
  let highestTempTime = currentDt;
  if (forecast && forecast.list) {
    const next24h = forecast.list.slice(0, 8);
    next24h.forEach((item: any) => {
      if (item.main.temp > highestTemp) {
        highestTemp = item.main.temp;
        highestTempTime = item.dt;
      }
    });
  }
  const highestTempTimeStr = formatLocalTime(highestTempTime, timezone);
  const highestTempDisplay = highestTemp !== -999 ? `${displayTemp(highestTemp)}°${tempUnit}` : 'N/A';

  // 4. Rain Expected (Find first upcoming period with pop > 0.1)
  let rainTime: number | null = null;
  let rainChance = 0;
  if (forecast && forecast.list) {
    const next24h = forecast.list.slice(0, 8);
    const firstRain = next24h.find((item: any) => item.pop > 0.1 || item.weather[0]?.main.toLowerCase().includes('rain'));
    if (firstRain) {
      rainTime = firstRain.dt;
      rainChance = Math.round(firstRain.pop * 100);
    }
  }
  const rainTimeStr = rainTime ? formatLocalTime(rainTime, timezone) : null;

  // 5. Sunset Time
  const sunsetTimeStr = formatLocalTime(sunset, timezone);

  // 6. Night Begins (approx 45 minutes after sunset)
  const nightBegins = sunset + 2700;
  const nightBeginsTimeStr = formatLocalTime(nightBegins, timezone);

  // Timeline events array
  const events = [
    {
      id: 'sunrise',
      label: 'Sunrise',
      time: sunriseTimeStr,
      desc: 'First solar contact',
      icon: Sunrise,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    },
    {
      id: 'uvpeak',
      label: 'UV Peak',
      time: uvPeakTimeStr,
      desc: 'Maximum solar radiation',
      icon: Sun,
      color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    },
    {
      id: 'highest_temp',
      label: 'Peak Temperature',
      time: highestTempTimeStr,
      desc: `Warmest point: ${highestTempDisplay}`,
      icon: Thermometer,
      color: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    },
    {
      id: 'rain_expected',
      label: 'Precipitation Window',
      time: rainTimeStr || 'Clear Skies',
      desc: rainTimeStr ? `Rain Expected (${rainChance}%)` : 'No rain predicted',
      icon: CloudRain,
      color: rainTimeStr 
        ? 'text-sky-500 bg-sky-500/10 border-sky-500/20' 
        : 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      id: 'sunset',
      label: 'Sunset',
      time: sunsetTimeStr,
      desc: 'Dusk phase start',
      icon: Sunset,
      color: 'text-pink-500 bg-pink-500/10 border-pink-500/20',
    },
    {
      id: 'night',
      label: 'Night Begins',
      time: nightBeginsTimeStr,
      desc: 'Full sky occlusion',
      icon: Moon,
      color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/30 backdrop-blur-md border border-slate-200/40 p-6 rounded-3xl shadow-2xl text-slate-900 relative overflow-hidden transition-all duration-300 hover:border-slate-300/65 hover:bg-white/40 flex flex-col justify-between h-full"
      id="skycast-weather-timeline-card"
    >
      {/* Glow highlight */}
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none"></div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 leading-none">
              Daily Timeline
            </h3>
            <p className="text-[10px] text-slate-500 font-normal mt-0.5">
              Diurnal progression & key meteorological times
            </p>
          </div>
        </div>

        {/* Timeline Path */}
        <div className="relative pl-6 border-l-2 border-slate-200/50 space-y-4 my-2 ml-2">
          {events.map((event, idx) => {
            const Icon = event.icon;
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="relative flex items-start gap-3.5 group"
              >
                {/* Visual Bullet Ring */}
                <span className="absolute -left-[31px] top-1.5 flex items-center justify-center">
                  <span className="w-3 h-3 rounded-full bg-white border-2 border-indigo-500 group-hover:scale-125 transition-transform" />
                </span>

                {/* Event Icon */}
                <div className={`p-1.5 rounded-xl border ${event.color} shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>

                {/* Details */}
                <div className="flex flex-col text-left leading-tight">
                  <span className="text-xs font-bold text-slate-900">{event.label}</span>
                  <span className="text-[10px] text-slate-500 font-normal mt-0.5">{event.desc}</span>
                  <span className="text-[11px] font-bold font-mono text-indigo-600 mt-1">{event.time}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
