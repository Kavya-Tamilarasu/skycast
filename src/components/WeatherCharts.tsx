import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  AreaChart as ChartIcon,
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  CloudRain,
  Activity
} from 'lucide-react';
import { formatHour } from '../utils/formatDate';

interface WeatherChartsProps {
  data: any;
  tempUnit: 'C' | 'F';
}

type MetricType = 'temp' | 'feels_like' | 'humidity' | 'wind' | 'pressure' | 'pop';

export default function WeatherCharts({ data, tempUnit }: WeatherChartsProps) {
  const { list, city } = data;
  const timezone = city?.timezone || 0;
  
  // Choose the next 8 intervals (24 hours in 3-hour intervals)
  const chartIntervals = list.slice(0, 8);

  const [activeTab, setActiveTab] = useState<MetricType>('temp');

  // Map 5-day/3-hour forecast list items to precise trend chart coordinates
  const chartData = chartIntervals.map((item: any) => {
    const rawTemp = item.main.temp;
    const rawFeels = item.main.feels_like;
    const tempVal = tempUnit === 'F' ? Math.round(rawTemp * 9 / 5 + 32) : Math.round(rawTemp);
    const feelsVal = tempUnit === 'F' ? Math.round(rawFeels * 9 / 5 + 32) : Math.round(rawFeels);
    
    // OpenWeather provides pop (probability of precipitation) from 0 to 1
    const popPct = Math.round((item.pop || 0) * 100);

    return {
      time: formatHour(item.dt, timezone),
      temp: tempVal,
      feels_like: feelsVal,
      humidity: item.main.humidity,
      wind: Math.round(item.wind.speed * 3.6), // Convert m/s to km/h
      pressure: item.main.pressure,
      pop: popPct,
      desc: item.weather[0]?.description || 'clear',
    };
  });

  const getActiveConfig = () => {
    switch (activeTab) {
      case 'temp':
        return {
          key: 'temp',
          label: `Temperature`,
          unit: `°${tempUnit}`,
          color: '#38bdf8', // Light sky blue
          fill: 'url(#tempGrad)',
        };
      case 'feels_like':
        return {
          key: 'feels_like',
          label: `Feels Like`,
          unit: `°${tempUnit}`,
          color: '#f59e0b', // Amber/orange
          fill: 'url(#feelsGrad)',
        };
      case 'humidity':
        return {
          key: 'humidity',
          label: 'Humidity',
          unit: '%',
          color: '#60a5fa', // Soft blue
          fill: 'url(#humidityGrad)',
        };
      case 'wind':
        return {
          key: 'wind',
          label: 'Wind Speed',
          unit: ' km/h',
          color: '#10b981', // Emerald green
          fill: 'url(#windGrad)',
        };
      case 'pressure':
        return {
          key: 'pressure',
          label: 'Barometric Pressure',
          unit: ' hPa',
          color: '#f43f5e', // Rose pink
          fill: 'url(#pressureGrad)',
        };
      case 'pop':
        return {
          key: 'pop',
          label: 'Rain Probability',
          unit: '%',
          color: '#3b82f6', // Rich royal blue
          fill: 'url(#popGrad)',
        };
    }
  };

  const config = getActiveConfig();

  // Custom high-contrast glassy tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-slate-900/90 backdrop-blur-md border border-white/15 p-4 rounded-2xl shadow-2xl text-white text-xs leading-relaxed">
          <p className="text-slate-400 font-bold mb-1.5">{dataPoint.time}</p>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: config.color }} />
            <span className="font-semibold">
              {config.label}: <strong className="text-sm font-extrabold text-white">{payload[0].value}{config.unit}</strong>
            </span>
          </div>
          <p className="text-[10px] text-slate-300 font-medium capitalize mt-1.5 flex items-center gap-1">
            <span>Sky:</span>
            <span className="text-sky-400 font-bold">{dataPoint.desc}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className="glass-card p-6 sm:p-8 rounded-3xl shadow-2xl h-[480px] flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:shadow-sky-500/5 hover:border-slate-300/65"
      id="skycast-trends-chart"
    >
      {/* Background radial effects */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-sky-400/5 blur-[60px] rounded-full pointer-events-none" />

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-2 z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/20 text-sky-600 flex items-center justify-center shadow-md">
            <ChartIcon className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-slate-900">Atmospheric Trends</h3>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">
              Next 24-Hour Predictive Meteorological Arc
            </p>
          </div>
        </div>

        {/* Tab Controls (Horizontally scrollable on small containers) */}
        <div className="flex bg-slate-200/50 border border-slate-200/60 p-1 rounded-xl text-xs font-bold gap-1 overflow-x-auto scrollbar-none max-w-full">
          {/* Temperature */}
          <button
            onClick={() => setActiveTab('temp')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'temp'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>Temp</span>
          </button>

          {/* Feels Like */}
          <button
            onClick={() => setActiveTab('feels_like')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'feels_like'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Feels Like</span>
          </button>

          {/* Humidity */}
          <button
            onClick={() => setActiveTab('humidity')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'humidity'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-blue-400" />
            <span>Humid</span>
          </button>

          {/* Wind Speed */}
          <button
            onClick={() => setActiveTab('wind')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'wind'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Wind className="w-3.5 h-3.5 text-emerald-400" />
            <span>Wind</span>
          </button>

          {/* Pressure */}
          <button
            onClick={() => setActiveTab('pressure')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'pressure'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Gauge className="w-3.5 h-3.5 text-rose-400" />
            <span>Baro</span>
          </button>

          {/* Precipitation probability */}
          <button
            onClick={() => setActiveTab('pop')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'pop'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5 text-blue-500" />
            <span>Rain %</span>
          </button>
        </div>
      </div>

      {/* SVG-based AreaChart Canvas */}
      <div className="flex-grow w-full h-64 mt-4 relative z-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 12, right: 10, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="feelsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="humidityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="pressureGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="popGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.08)" vertical={false} />

            <XAxis
              dataKey="time"
              stroke="currentColor"
              className="text-slate-400 text-[10px] font-bold"
              tickLine={false}
              axisLine={false}
              dy={10}
            />

            <YAxis
              stroke="currentColor"
              className="text-slate-400 text-[10px] font-bold"
              tickLine={false}
              axisLine={false}
              dx={-5}
              domain={['auto', 'auto']}
            />

            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(148,163,184,0.15)', strokeWidth: 1.5 }} />

            <Area
              type="monotone"
              dataKey={config.key}
              stroke={config.color}
              strokeWidth={3}
              fill={config.fill}
              activeDot={{ r: 6, strokeWidth: 0, fill: config.color }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
