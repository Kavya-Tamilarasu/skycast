import { motion } from 'motion/react';
import { Clock, Droplet, Wind } from 'lucide-react';
import { formatHour } from '../utils/formatDate';
import { getLucideIcon } from '../utils/weatherIcons';

interface HourlyForecastProps {
  data: any;
  tempUnit: 'C' | 'F';
}

export default function HourlyForecast({
  data,
  tempUnit,
}: HourlyForecastProps) {
  const { list, city } = data;
  const timezone = city?.timezone || 0;

  // Current UNIX timestamp
  const currentTimestamp = Math.floor(Date.now() / 1000);

  // Next 8 upcoming forecast intervals
  const hourlyData = list
    .filter((item: any) => item.dt >= currentTimestamp)
    .slice(0, 8);

  const displayTemp = (temp: number) =>
    tempUnit === 'F'
      ? Math.round((temp * 9) / 5 + 32)
      : Math.round(temp);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden hover:shadow-sky-500/5"
    >
      {/* Background Glow */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-sky-500/10 blur-[80px] rounded-full pointer-events-none" />

      <div className="relative z-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-sky-500" />
            <h3 className="text-lg font-bold">
              Hourly Forecast
            </h3>
          </div>

          <span className="hidden sm:block text-xs text-slate-500">
            Next 24 Hours
          </span>
        </div>

        {/* Forecast Cards */}
        <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-thin scroll-smooth">

          {hourlyData.map((item: any, index: number) => {

            const Icon = getLucideIcon(
              item.weather[0]?.id,
              item.weather[0]?.icon
            );

            const actualTime = formatHour(item.dt, timezone);

            const isCurrent = index === 0;

            const temp = displayTemp(item.main.temp);

            const rainChance = Math.round((item.pop || 0) * 100);

            const wind = item.wind?.speed
              ? item.wind.speed.toFixed(1)
              : '0.0';

            const description =
              item.weather[0]?.description
                ?.replace(/\b\w/g, (c: string) => c.toUpperCase()) ??
              'Clear Sky';

            return (
              <motion.div
                key={item.dt}
                whileHover={{
                  y: -8,
                  scale: 1.05,
                  boxShadow:
                    '0 20px 40px rgba(14,165,233,.25)',
                }}
                className={`flex-shrink-0 w-28 rounded-2xl p-4 transition-all duration-300 border snap-start ${
                  isCurrent
                    ? 'bg-sky-500/20 border-sky-400 shadow-lg'
                    : 'glass-card hover:bg-white/50'
                }`}
              >

                {/* Time */}
                <div className="flex flex-col items-center mb-2">

                  {isCurrent && (
                    <span className="text-[10px] uppercase tracking-wider font-bold text-sky-600">
                      NOW
                    </span>
                  )}

                  <span
                    className={`text-xs ${
                      isCurrent
                        ? 'font-bold text-slate-900'
                        : 'font-semibold text-slate-600'
                    }`}
                  >
                    {actualTime}
                  </span>

                </div>

                {/* Weather Icon */}
                <div
                  className={`mx-auto mb-3 p-3 rounded-full ${
                    isCurrent
                      ? 'bg-sky-500/15'
                      : 'bg-slate-200/40'
                  }`}
                >
                  <Icon className="w-7 h-7 text-sky-500" />
                </div>

                {/* Temperature */}
                <div className="text-center">

                  <div className="text-xl font-extrabold">
                    {temp}°
                    {tempUnit}
                  </div>

                  <div className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                    {description}
                  </div>

                </div>

                {/* Wind */}
                <div className="flex items-center justify-center gap-1 mt-3 text-[10px] text-slate-500">
                  <Wind className="w-3 h-3" />
                  <span>{wind} m/s</span>
                </div>

                {/* Rain */}
                <div className="mt-3">

                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${rainChance}%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-center gap-1 mt-1 text-[10px] font-semibold text-sky-600">
                    <Droplet className="w-3 h-3 fill-sky-500" />
                    {rainChance}%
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