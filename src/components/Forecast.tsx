import { motion } from 'motion/react';
import { CalendarDays, Droplet } from 'lucide-react';
import { formatDayName, getLocalTime } from '../utils/formatDate';
import PremiumHeroIcon from './PremiumHeroIcon';

interface ForecastProps {
  data: any;
  tempUnit: 'C' | 'F';
}

/**
 * Filter forecast list to obtain exactly 5 distinct future daily weather items by grouping.
 * For each group of the same local date, select the item closest to 12 PM local time.
 */
function extractDailyForecasts(list: any[], timezone: number): any[] {
  const groups: { [key: string]: any[] } = {};

  list.forEach(item => {
    const localDate = getLocalTime(item.dt, timezone);
    const dateKey = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${String(localDate.getDate()).padStart(2, '0')}`;
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(item);
  });

  const daily: any[] = [];
  const sortedKeys = Object.keys(groups).sort();

  // If we have more than 5 days, we can slice to exactly 5.
  // Take the first 5 unique keys to ensure exactly 5 unique calendar dates.
  const today = getLocalTime(Math.floor(Date.now() / 1000), timezone);

const todayKey = `${today.getFullYear()}-${String(
  today.getMonth() + 1
).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

const futureKeys = sortedKeys.filter((key) => key !== todayKey);

const selectedKeys =
  futureKeys.length >= 5
    ? futureKeys.slice(0, 5)
    : sortedKeys.slice(0, 5);

  selectedKeys.forEach(key => {
    const items = groups[key];
    
    // Find closest to 12 PM local time
    let bestItem = items[0];
    let minDiff = Infinity;
    items.forEach(item => {
      const localDate = getLocalTime(item.dt, timezone);
      const hours = localDate.getHours();
      const diff = Math.abs(hours - 12);
      if (diff < minDiff) {
        minDiff = diff;
        bestItem = item;
      }
    });

    // Calculate true overall min/max temp and highest rain chance for this specific calendar day
    let overallMin = Infinity;
    let overallMax = -Infinity;
    let maxPop = 0;

    items.forEach(item => {
      if (item.main.temp_min < overallMin) {
        overallMin = item.main.temp_min;
      }
      if (item.main.temp_max > overallMax) {
        overallMax = item.main.temp_max;
      }
      if (item.pop > maxPop) {
        maxPop = item.pop;
      }
    });

    daily.push({
      ...bestItem,
      main: {
        ...bestItem.main,
        temp_min: overallMin,
        temp_max: overallMax,
      },
      pop: maxPop,
    });
  });

  return daily;
}

export default function Forecast({ data, tempUnit }: ForecastProps) {
  const { list, city } = data;
  const timezone = city?.timezone || 0;
  const dailyData = extractDailyForecasts(list, timezone);

  const displayTemp = (c: number) => tempUnit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 sm:p-8 rounded-3xl shadow-2xl h-full relative overflow-hidden hover:shadow-sky-500/5"
      id="skycast-forecast-card"
    >
      {/* Decorative Neon Glow Spot */}
      <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-6">
          <CalendarDays className="w-5 h-5 text-sky-500" />
          <h3 className="text-lg font-bold tracking-tight text-slate-900">5-Day Meteorological Outlook</h3>
        </div>

        <div className="space-y-5">
          {dailyData.map((item, index) => {
            const dayName = formatDayName(item.dt, timezone);
            const tempMax = displayTemp(item.main.temp_max);
            const tempMin = displayTemp(item.main.temp_min);
            const desc =item.weather[0]?.description?.replace(/\b\w/g, (c: string) => c.toUpperCase()) ??'Clear Sky';
            const mainCondition = item.weather[0]?.main || 'Clouds';
            const popChance = Math.round((item.pop || 0) * 100);

            return (
              <motion.div
                key={item.dt}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{  y: -4,scale: 1.03,boxShadow: "0 16px 32px rgba(14,165,233,0.18)",}}
                className="flex items-center justify-between p-4 glass-card hover:border-slate-300/65 hover:bg-white/50 rounded-2xl shadow-sm"
              >
                {/* Large Weather Icon with Floating Style */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 flex items-center justify-center bg-slate-200/30 rounded-2xl border border-slate-200/40 shadow-inner overflow-hidden shrink-0">
                    <PremiumHeroIcon condition={mainCondition} size={48} />
                  </div>
                  
                  {/* Day and Description details */}
                  <div className="flex flex-col text-left">
                    <span className="font-extrabold text-slate-900 text-lg leading-tight">{dayName}</span>
                    <span className="text-xs text-slate-600 capitalize font-medium mt-1">
                      {desc}
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal mt-0.5">
{new Date((item.dt + timezone) * 1000).toLocaleDateString(
  "en-US",
  {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }
)}                    </span>
                  </div>
                </div>

                {/* Pop chance & Temperatures */}
                <div className="flex items-center gap-4">
                  {popChance > 0 && (
                    <div className="flex items-center gap-1 text-xs text-sky-600 font-bold bg-sky-500/15 px-2.5 py-1 rounded-lg border border-sky-400/20">
                      <Droplet className="w-3.5 h-3.5 fill-sky-500/30" />
                      <span>{popChance}%</span>
                    </div>
                  )}

                  <div className="flex flex-col items-end justify-center min-w-[85px]">
                    <span className="text-lg font-extrabold text-slate-950">
                      {tempMax}&deg;{tempUnit}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Low {tempMin}°{tempUnit}
                    </span>
                  </div>
                </div>

              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
