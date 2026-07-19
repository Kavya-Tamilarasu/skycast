import { useState, useEffect, useRef, useCallback, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRightLeft,
  Sparkles,
  Search,
  X,
  History,
  Trash2,
  Heart,
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  Sun,
  Sunrise,
  Sunset,
  CloudRain,
  Shield,
  Leaf,
  Info,
  Calendar,
  Compass,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { getCurrentWeather, getForecast, getAirQuality, getCitySuggestions } from '../services/weatherApi';
import PremiumHeroIcon from './PremiumHeroIcon';
import { formatDayName, formatLocalTime, getLocalTime } from '../utils/formatDate';

interface CompareCitiesProps {
  tempUnit: 'C' | 'F';
  favorites: string[];
  onSelectMainCity: (city: string) => void;
}

interface CityData {
  current: any;
  forecast: any;
  aqi: any;
  uvIndex: number;
}

interface SavedComparison {
  id: string;
  cityA: string;
  cityB: string;
}

export default function CompareCities({ tempUnit, favorites, onSelectMainCity }: CompareCitiesProps) {
  // Cities State
  const [cityAQuery, setCityAQuery] = useState('Paris');
  const [cityBQuery, setCityBQuery] = useState('New York');

  const [activeCityA, setActiveCityA] = useState('Paris');
  const [activeCityB, setActiveCityB] = useState('New York');

  const [dataA, setDataA] = useState<CityData | null>(null);
  const [dataB, setDataB] = useState<CityData | null>(null);

  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);

  const [errorA, setErrorA] = useState<string | null>(null);
  const [errorB, setErrorB] = useState<string | null>(null);

  // Suggestions state
  const [suggestionsA, setSuggestionsA] = useState<any[]>([]);
  const [suggestionsB, setSuggestionsB] = useState<any[]>([]);
  const [showSuggestionsA, setShowSuggestionsA] = useState(false);
  const [showSuggestionsB, setShowSuggestionsB] = useState(false);

  const dropdownRefA = useRef<HTMLDivElement>(null);
  const dropdownRefB = useRef<HTMLDivElement>(null);

  // Saved Comparisons from LocalStorage
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>([]);

  // Load Saved Comparisons
  useEffect(() => {
    const saved = localStorage.getItem('skycast_saved_comparisons');
    if (saved) {
      try {
        setSavedComparisons(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Seed initial comparisons
      const initial: SavedComparison[] = [
        { id: '1', cityA: 'Paris', cityB: 'New York' },
        { id: '2', cityA: 'Tokyo', cityB: 'Sydney' },
        { id: '3', cityA: 'London', cityB: 'Cairo' },
      ];
      localStorage.setItem('skycast_saved_comparisons', JSON.stringify(initial));
      setSavedComparisons(initial);
    }
  }, []);

  // Fetch Suggestions A
  useEffect(() => {
    const fetchA = async () => {
      const q = cityAQuery.trim();
      if (q.length < 2) {
        setSuggestionsA([]);
        return;
      }
      try {
        const list = await getCitySuggestions(q);
        setSuggestionsA(list);
      } catch (e) {
        console.error(e);
      }
    };
    const timer = setTimeout(fetchA, 300);
    return () => clearTimeout(timer);
  }, [cityAQuery]);

  // Fetch Suggestions B
  useEffect(() => {
    const fetchB = async () => {
      const q = cityBQuery.trim();
      if (q.length < 2) {
        setSuggestionsB([]);
        return;
      }
      try {
        const list = await getCitySuggestions(q);
        setSuggestionsB(list);
      } catch (e) {
        console.error(e);
      }
    };
    const timer = setTimeout(fetchB, 300);
    return () => clearTimeout(timer);
  }, [cityBQuery]);

  // Outside click handlers to dismiss search dropdowns
  useEffect(() => {
    function clickOutside(e: MouseEvent) {
      if (dropdownRefA.current && !dropdownRefA.current.contains(e.target as Node)) {
        setShowSuggestionsA(false);
      }
      if (dropdownRefB.current && !dropdownRefB.current.contains(e.target as Node)) {
        setShowSuggestionsB(false);
      }
    }
    document.addEventListener('mousedown', clickOutside);
    return () => document.removeEventListener('mousedown', clickOutside);
  }, []);

  // Calculate UV Index on-the-fly (consistent with App.tsx)
  const calculateUvIndex = (current: any) => {
    if (!current) return 0;
    const currentDt = current.dt || 0;
    const sunrise = current.sys?.sunrise || 0;
    const sunset = current.sys?.sunset || 0;
    if (!currentDt || currentDt < sunrise || currentDt > sunset) return 0;
    const noon = (sunrise + sunset) / 2;
    const timeFromNoon = Math.abs(currentDt - noon);
    const halfDay = (sunset - sunrise) / 2;
    const timeFactor = Math.max(0, Math.cos((timeFromNoon / halfDay) * (Math.PI / 2)));
    const latFactor = Math.max(1, 12 - (Math.abs(current.coord?.lat || 0) / 8));
    const cloudFactor = 1 - ((current.clouds?.all || 0) / 100) * 0.75;
    return parseFloat((latFactor * timeFactor * cloudFactor).toFixed(1));
  };

  // Main Fetch Core for City A
  const fetchCityA = useCallback(async (cityName: string) => {
    setLoadingA(true);
    setErrorA(null);
    try {
      const current = await getCurrentWeather(cityName);
      const forecast = await getForecast(cityName);
      const aqi = await getAirQuality(current.coord.lat, current.coord.lon);
      const uvIndex = calculateUvIndex(current);

      setDataA({ current, forecast, aqi, uvIndex });
      setActiveCityA(current.name);
      setCityAQuery(current.name);
    } catch (err: any) {
      setErrorA(err.response?.data?.message || 'City not found or server offline.');
    } finally {
      setLoadingA(false);
    }
  }, []);

  // Main Fetch Core for City B
  const fetchCityB = useCallback(async (cityName: string) => {
    setLoadingB(true);
    setErrorB(null);
    try {
      const current = await getCurrentWeather(cityName);
      const forecast = await getForecast(cityName);
      const aqi = await getAirQuality(current.coord.lat, current.coord.lon);
      const uvIndex = calculateUvIndex(current);

      setDataB({ current, forecast, aqi, uvIndex });
      setActiveCityB(current.name);
      setCityBQuery(current.name);
    } catch (err: any) {
      setErrorB(err.response?.data?.message || 'City not found or server offline.');
    } finally {
      setLoadingB(false);
    }
  }, []);

  // Initial Fetches
  useEffect(() => {
    fetchCityA(activeCityA);
  }, [fetchCityA, activeCityA]);

  useEffect(() => {
    fetchCityB(activeCityB);
  }, [fetchCityB, activeCityB]);

  // Swap function
  const handleSwap = () => {
    // Swap queries
    setCityAQuery(activeCityB);
    setCityBQuery(activeCityA);

    // Swap active names
    const tempName = activeCityA;
    setActiveCityA(activeCityB);
    setActiveCityB(tempName);

    // Swap datasets
    const tempDataset = dataA;
    setDataA(dataB);
    setDataB(tempDataset);

    // Swap errors
    const tempErr = errorA;
    setErrorA(errorB);
    setErrorB(tempErr);
  };

  // Save Current Pair comparison
  const handleSaveComparison = () => {
    if (!dataA || !dataB) return;
    const exists = savedComparisons.some(
      (item) =>
        (item.cityA.toLowerCase() === activeCityA.toLowerCase() &&
          item.cityB.toLowerCase() === activeCityB.toLowerCase()) ||
        (item.cityA.toLowerCase() === activeCityB.toLowerCase() &&
          item.cityB.toLowerCase() === activeCityA.toLowerCase())
    );

    if (exists) return;

    const newPair: SavedComparison = {
      id: Date.now().toString(),
      cityA: activeCityA,
      cityB: activeCityB,
    };

    const nextList = [newPair, ...savedComparisons].slice(0, 8); // Max 8 comparisons saved
    setSavedComparisons(nextList);
    localStorage.setItem('skycast_saved_comparisons', JSON.stringify(nextList));
  };

  // Remove saved comparison
  const handleRemoveComparison = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    const nextList = savedComparisons.filter((item) => item.id !== id);
    setSavedComparisons(nextList);
    localStorage.setItem('skycast_saved_comparisons', JSON.stringify(nextList));
  };

  // Restore saved comparison
  const handleRestoreComparison = (pair: SavedComparison) => {
    setCityAQuery(pair.cityA);
    setCityBQuery(pair.cityB);
    setActiveCityA(pair.cityA);
    setActiveCityB(pair.cityB);
  };

  // 5-Day forecast extraction (grouped)
  const extract5Days = (forecastObj: any) => {
    if (!forecastObj) return [];
    const { list, city } = forecastObj;
    const timezone = city?.timezone || 0;
    const groups: { [key: string]: any[] } = {};

    list.forEach((item: any) => {
      const localDate = getLocalTime(item.dt, timezone);
      const dateKey = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${String(localDate.getDate()).padStart(2, '0')}`;
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(item);
    });

    const daily: any[] = [];
    const sortedKeys = Object.keys(groups).sort();
    const selectedKeys = sortedKeys.slice(0, 5);

    selectedKeys.forEach((key) => {
      const items = groups[key];
      let bestItem = items[0];
      let minDiff = Infinity;
      items.forEach((item) => {
        const localDate = getLocalTime(item.dt, timezone);
        const hours = localDate.getHours();
        const diff = Math.abs(hours - 12);
        if (diff < minDiff) {
          minDiff = diff;
          bestItem = item;
        }
      });

      let overallMin = Infinity;
      let overallMax = -Infinity;
      let maxPop = 0;

      items.forEach((item) => {
        if (item.main.temp_min < overallMin) overallMin = item.main.temp_min;
        if (item.main.temp_max > overallMax) overallMax = item.main.temp_max;
        if (item.pop > maxPop) maxPop = item.pop;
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
  };

  const forecastA = extract5Days(dataA?.forecast);
  const forecastB = extract5Days(dataB?.forecast);

  // Conversion for temperatures
  const getDisplayTemp = (c: number) => {
    return tempUnit === 'F' ? Math.round(c * 9 / 5 + 32) : Math.round(c);
  };

  // Highlighter system: checks which city has warmer, cooler, windier, cleaner conditions
  const highlights = (() => {
    if (!dataA || !dataB) return null;

    const tempA = dataA.current.main.temp;
    const tempB = dataB.current.main.temp;
    const windA = dataA.current.wind.speed;
    const windB = dataB.current.wind.speed;
    const humidityA = dataA.current.main.humidity;
    const humidityB = dataB.current.main.humidity;
    const aqiA = dataA.aqi?.list?.[0]?.main?.aqi || 1;
    const aqiB = dataB.aqi?.list?.[0]?.main?.aqi || 1;

    let warmer = '';
    let cooler = '';
    let windier = '';
    let cleaner = '';

    if (tempA > tempB) {
      warmer = activeCityA;
      cooler = activeCityB;
    } else if (tempB > tempA) {
      warmer = activeCityB;
      cooler = activeCityA;
    }

    if (windA > windB) {
      windier = activeCityA;
    } else if (windB > windA) {
      windier = activeCityB;
    }

    // AQI: 1 is Good, 5 is Very Poor. Lower AQI is cleaner.
    if (aqiA < aqiB) {
      cleaner = activeCityA;
    } else if (aqiB < aqiA) {
      cleaner = activeCityB;
    }

    return { warmer, cooler, windier, cleaner };
  })();

  const aqiLabel = (aqi: number) => {
    const map: { [key: number]: string } = {
      1: 'Good',
      2: 'Fair',
      3: 'Moderate',
      4: 'Poor',
      5: 'Very Poor',
    };
    return map[aqi] || 'Good';
  };

  return (
    <div className="space-y-8" id="skycast-comparison-view">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-sky-500" />
            Meteorological Comparative Arena
          </h3>
          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-1">
            Analyze and inspect dynamic atmospheric discrepancies side by side
          </p>
        </div>

        {/* Action Belt */}
        <div className="flex items-center gap-2">
          {dataA && dataB && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSaveComparison}
              className="px-4 py-2 bg-gradient-to-tr from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-sky-500/10 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>Save Pair</span>
            </motion.button>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSwap}
            disabled={loadingA || loadingB}
            className="p-2.5 bg-slate-200/60 hover:bg-slate-200 border border-slate-300/30 text-slate-700 rounded-xl flex items-center justify-center cursor-pointer transition disabled:opacity-50"
            title="Swap locations"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Saved Comparisons Drawer */}
      {savedComparisons.length > 0 && (
        <div className="glass-card p-4 rounded-2xl border border-slate-200/40">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Quick Saved Pairs
          </p>
          <div className="flex flex-wrap gap-2">
            {savedComparisons.map((item) => {
              const isMatch =
                (item.cityA.toLowerCase() === activeCityA.toLowerCase() &&
                  item.cityB.toLowerCase() === activeCityB.toLowerCase()) ||
                (item.cityA.toLowerCase() === activeCityB.toLowerCase() &&
                  item.cityB.toLowerCase() === activeCityA.toLowerCase());

              return (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => handleRestoreComparison(item)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer select-none ${
                    isMatch
                      ? 'bg-sky-500/25 border-sky-400/40 text-slate-900 shadow-sm'
                      : 'bg-white/40 border-slate-200/50 hover:border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-white/55'
                  }`}
                >
                  <span>{item.cityA}</span>
                  <span className="text-slate-400 font-normal">vs</span>
                  <span>{item.cityB}</span>
                  <button
                    onClick={(e) => handleRemoveComparison(item.id, e)}
                    className="p-0.5 hover:bg-rose-500/15 hover:text-rose-600 rounded-md ml-1 text-slate-400 transition"
                    title="Remove pair"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Autocomplete inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        {/* City A Input */}
        <div className="relative" ref={dropdownRefA}>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-sky-500 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={cityAQuery}
              onChange={(e) => {
                setCityAQuery(e.target.value);
                setShowSuggestionsA(true);
              }}
              onFocus={() => setShowSuggestionsA(true)}
              placeholder="Search City A..."
              className="w-full pl-10 pr-10 py-3 glass-card rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/40 transition-all text-slate-800"
            />
            {cityAQuery && (
              <button
                onClick={() => setCityAQuery('')}
                className="absolute right-3.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* City A Suggestions */}
          <AnimatePresence>
            {showSuggestionsA && suggestionsA.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute top-14 left-0 right-0 glass-card bg-white rounded-2xl shadow-xl z-50 p-2 overflow-hidden"
              >
                {suggestionsA.map((item, idx) => (
                  <button
                    key={`${item.lat}-${item.lon}-${idx}`}
                    onClick={() => {
                      setCityAQuery(item.name);
                      setActiveCityA(item.name);
                      setShowSuggestionsA(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 rounded-xl transition flex items-center justify-between text-xs font-bold text-slate-800"
                  >
                    <span>{item.name} {item.state ? `, ${item.state}` : ''}</span>
                    <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border">
                      {item.country}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* City B Input */}
        <div className="relative" ref={dropdownRefB}>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-sky-500 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={cityBQuery}
              onChange={(e) => {
                setCityBQuery(e.target.value);
                setShowSuggestionsB(true);
              }}
              onFocus={() => setShowSuggestionsB(true)}
              placeholder="Search City B..."
              className="w-full pl-10 pr-10 py-3 glass-card rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/40 transition-all text-slate-800"
            />
            {cityBQuery && (
              <button
                onClick={() => setCityBQuery('')}
                className="absolute right-3.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* City B Suggestions */}
          <AnimatePresence>
            {showSuggestionsB && suggestionsB.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute top-14 left-0 right-0 glass-card bg-white rounded-2xl shadow-xl z-50 p-2 overflow-hidden"
              >
                {suggestionsB.map((item, idx) => (
                  <button
                    key={`${item.lat}-${item.lon}-${idx}`}
                    onClick={() => {
                      setCityBQuery(item.name);
                      setActiveCityB(item.name);
                      setShowSuggestionsB(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 rounded-xl transition flex items-center justify-between text-xs font-bold text-slate-800"
                  >
                    <span>{item.name} {item.state ? `, ${item.state}` : ''}</span>
                    <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border">
                      {item.country}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Highlighter Insights Banner (if both cities loaded) */}
      {dataA && dataB && highlights && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center"
        >
          {/* Warmer Condition Highlight */}
          <div className="glass-card p-3 rounded-2xl border border-amber-500/10 flex flex-col justify-center items-center bg-amber-500/5">
            <span className="text-[10px] uppercase font-extrabold text-amber-600 tracking-wider">Warmer Location 🔥</span>
            <span className="text-sm font-extrabold text-slate-900 mt-1">
              {highlights.warmer || 'Tied'}
            </span>
          </div>

          {/* Cooler Condition Highlight */}
          <div className="glass-card p-3 rounded-2xl border border-sky-500/10 flex flex-col justify-center items-center bg-sky-500/5">
            <span className="text-[10px] uppercase font-extrabold text-sky-600 tracking-wider">Cooler Location ❄️</span>
            <span className="text-sm font-extrabold text-slate-900 mt-1">
              {highlights.cooler || 'Tied'}
            </span>
          </div>

          {/* Windier Condition Highlight */}
          <div className="glass-card p-3 rounded-2xl border border-teal-500/10 flex flex-col justify-center items-center bg-teal-500/5">
            <span className="text-[10px] uppercase font-extrabold text-teal-600 tracking-wider">Windier Location 💨</span>
            <span className="text-sm font-extrabold text-slate-900 mt-1">
              {highlights.windier || 'Tied'}
            </span>
          </div>

          {/* Cleaner Air Condition Highlight */}
          <div className="glass-card p-3 rounded-2xl border border-emerald-500/10 flex flex-col justify-center items-center bg-emerald-500/5">
            <span className="text-[10px] uppercase font-extrabold text-emerald-600 tracking-wider">Cleaner Air 🍃</span>
            <span className="text-sm font-extrabold text-slate-900 mt-1">
              {highlights.cleaner || 'Tied'}
            </span>
          </div>
        </motion.div>
      )}

      {/* Side by Side Comparative Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: City A */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-black px-2.5 py-1 bg-sky-500/10 text-sky-600 rounded-full border border-sky-400/20">A</span>
            <h4 className="text-base font-extrabold text-slate-950 uppercase tracking-tight">{activeCityA} Observatory</h4>
          </div>

          {loadingA ? (
            <div className="h-96 flex flex-col items-center justify-center glass-card rounded-3xl">
              <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-bold text-slate-500 mt-4">Gathering City A Telemetry...</p>
            </div>
          ) : errorA ? (
            <div className="p-8 text-center glass-card bg-red-500/5 border-red-500/20 rounded-3xl">
              <Info className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-900">{errorA}</p>
              <button
                onClick={() => fetchCityA(activeCityA)}
                className="mt-4 text-xs font-bold text-sky-500 hover:underline cursor-pointer"
              >
                Retry Fetch
              </button>
            </div>
          ) : dataA ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Primary Card */}
              <div className="glass-card p-6 rounded-3xl relative overflow-hidden flex items-center justify-between">
                <div className="absolute top-[-10%] right-[-10%] w-32 h-32 bg-sky-400/10 blur-[40px] rounded-full pointer-events-none" />
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-mono">
                    {dataA.current.coord.lat.toFixed(3)}&deg;N, {dataA.current.coord.lon.toFixed(3)}&deg;E
                  </span>
                  <h5 className="text-2xl font-black text-slate-900">
                    {getDisplayTemp(dataA.current.main.temp)}&deg;{tempUnit}
                  </h5>
                  <p className="text-xs font-bold capitalize text-slate-500">
                    {dataA.current.weather[0]?.description || 'Clear'}
                  </p>
                </div>
                <div className="w-20 h-20 flex items-center justify-center shrink-0">
                  <PremiumHeroIcon condition={dataA.current.weather[0]?.main || 'Clear'} size={44} />
                </div>
              </div>

              {/* Core Indices Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Feels Like */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Feels Like</span>
                    <Thermometer className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">
                      {getDisplayTemp(dataA.current.main.feels_like)}&deg;{tempUnit}
                    </p>
                  </div>
                </div>

                {/* Humidity */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Humidity</span>
                    <Droplets className="w-4 h-4 text-sky-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataA.current.main.humidity}%</p>
                  </div>
                </div>

                {/* Wind speed */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Wind Velocity</span>
                    <Wind className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataA.current.wind.speed.toFixed(1)} m/s</p>
                  </div>
                </div>

                {/* Baro pressure */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Pressure</span>
                    <Gauge className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataA.current.main.pressure} hPa</p>
                  </div>
                </div>

                {/* Air Quality Index */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Air Quality</span>
                    <Leaf className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">
                      AQI {dataA.aqi?.list?.[0]?.main?.aqi || 1}
                    </p>
                    <span className="text-[9px] font-bold text-slate-400 uppercase mt-1 block">
                      {aqiLabel(dataA.aqi?.list?.[0]?.main?.aqi || 1)}
                    </span>
                  </div>
                </div>

                {/* UV Index */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">UV Index</span>
                    <Shield className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataA.uvIndex} / 11</p>
                  </div>
                </div>

                {/* Sunrise */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Sunrise</span>
                    <Sunrise className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-sm font-black text-slate-900 font-mono">
                      {formatLocalTime(dataA.current.sys.sunrise, dataA.current.timezone)}
                    </p>
                  </div>
                </div>

                {/* Sunset */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Sunset</span>
                    <Sunset className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-sm font-black text-slate-900 font-mono">
                      {formatLocalTime(dataA.current.sys.sunset, dataA.current.timezone)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rain Probability Metric */}
              <div className="glass-card p-5 rounded-2xl border border-slate-200/40">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-[10px] uppercase tracking-widest font-extrabold flex items-center gap-1.5">
                    <CloudRain className="w-4 h-4 text-blue-500" /> Rain Probability
                  </span>
                  <span className="text-sm font-black text-slate-900">
                    {dataA.forecast?.list?.[0]?.pop ? Math.round(dataA.forecast.list[0].pop * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${dataA.forecast?.list?.[0]?.pop ? Math.round(dataA.forecast.list[0].pop * 100) : 0}%` }}
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 text-xs font-bold">
              No Data Configured
            </div>
          )}
        </div>

        {/* Right Column: City B */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-black px-2.5 py-1 bg-sky-500/10 text-sky-600 rounded-full border border-sky-400/20">B</span>
            <h4 className="text-base font-extrabold text-slate-950 uppercase tracking-tight">{activeCityB} Observatory</h4>
          </div>

          {loadingB ? (
            <div className="h-96 flex flex-col items-center justify-center glass-card rounded-3xl">
              <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-bold text-slate-500 mt-4">Gathering City B Telemetry...</p>
            </div>
          ) : errorB ? (
            <div className="p-8 text-center glass-card bg-red-500/5 border-red-500/20 rounded-3xl">
              <Info className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-900">{errorB}</p>
              <button
                onClick={() => fetchCityB(activeCityB)}
                className="mt-4 text-xs font-bold text-sky-500 hover:underline cursor-pointer"
              >
                Retry Fetch
              </button>
            </div>
          ) : dataB ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Primary Card */}
              <div className="glass-card p-6 rounded-3xl relative overflow-hidden flex items-center justify-between">
                <div className="absolute top-[-10%] right-[-10%] w-32 h-32 bg-sky-400/10 blur-[40px] rounded-full pointer-events-none" />
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-mono">
                    {dataB.current.coord.lat.toFixed(3)}&deg;N, {dataB.current.coord.lon.toFixed(3)}&deg;E
                  </span>
                  <h5 className="text-2xl font-black text-slate-900">
                    {getDisplayTemp(dataB.current.main.temp)}&deg;{tempUnit}
                  </h5>
                  <p className="text-xs font-bold capitalize text-slate-500">
                    {dataB.current.weather[0]?.description || 'Clear'}
                  </p>
                </div>
                <div className="w-20 h-20 flex items-center justify-center shrink-0">
                  <PremiumHeroIcon condition={dataB.current.weather[0]?.main || 'Clear'} size={44} />
                </div>
              </div>

              {/* Core Indices Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Feels Like */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Feels Like</span>
                    <Thermometer className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">
                      {getDisplayTemp(dataB.current.main.feels_like)}&deg;{tempUnit}
                    </p>
                  </div>
                </div>

                {/* Humidity */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Humidity</span>
                    <Droplets className="w-4 h-4 text-sky-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataB.current.main.humidity}%</p>
                  </div>
                </div>

                {/* Wind speed */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Wind Velocity</span>
                    <Wind className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataB.current.wind.speed.toFixed(1)} m/s</p>
                  </div>
                </div>

                {/* Baro pressure */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Pressure</span>
                    <Gauge className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataB.current.main.pressure} hPa</p>
                  </div>
                </div>

                {/* Air Quality Index */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Air Quality</span>
                    <Leaf className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">
                      AQI {dataB.aqi?.list?.[0]?.main?.aqi || 1}
                    </p>
                    <span className="text-[9px] font-bold text-slate-400 uppercase mt-1 block">
                      {aqiLabel(dataB.aqi?.list?.[0]?.main?.aqi || 1)}
                    </span>
                  </div>
                </div>

                {/* UV Index */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">UV Index</span>
                    <Shield className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-lg font-black text-slate-900">{dataB.uvIndex} / 11</p>
                  </div>
                </div>

                {/* Sunrise */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Sunrise</span>
                    <Sunrise className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-sm font-black text-slate-900 font-mono">
                      {formatLocalTime(dataB.current.sys.sunrise, dataB.current.timezone)}
                    </p>
                  </div>
                </div>

                {/* Sunset */}
                <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border border-slate-200/40">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold">Sunset</span>
                    <Sunset className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="mt-4 text-left">
                    <p className="text-sm font-black text-slate-900 font-mono">
                      {formatLocalTime(dataB.current.sys.sunset, dataB.current.timezone)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rain Probability Metric */}
              <div className="glass-card p-5 rounded-2xl border border-slate-200/40">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-[10px] uppercase tracking-widest font-extrabold flex items-center gap-1.5">
                    <CloudRain className="w-4 h-4 text-blue-500" /> Rain Probability
                  </span>
                  <span className="text-sm font-black text-slate-900">
                    {dataB.forecast?.list?.[0]?.pop ? Math.round(dataB.forecast.list[0].pop * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${dataB.forecast?.list?.[0]?.pop ? Math.round(dataB.forecast.list[0].pop * 100) : 0}%` }}
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 text-xs font-bold">
              No Data Configured
            </div>
          )}
        </div>
      </div>

      {/* 5-Day Forecast Comparison List Row */}
      {dataA?.forecast && dataB?.forecast && forecastA.length > 0 && forecastB.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/40 space-y-6"
        >
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-sky-500" />
            <h4 className="text-base font-black text-slate-900">5-Day Side-by-Side Forecast comparison</h4>
          </div>

          <div className="divide-y divide-slate-100 space-y-4">
            {forecastA.map((dayAItem, index) => {
              const dayBItem = forecastB[index];
              if (!dayBItem) return null;

              const localDateA = dayAItem.dt;
              const timezoneA = dataA.forecast.city?.timezone || 0;
              const dayName = formatDayName(localDateA, timezoneA);

              // Daily high temps
              const highA = getDisplayTemp(dayAItem.main.temp_max);
              const highB = getDisplayTemp(dayBItem.main.temp_max);

              // Daily low temps
              const lowA = getDisplayTemp(dayAItem.main.temp_min);
              const lowB = getDisplayTemp(dayBItem.main.temp_min);

              // Rain probability
              const popA = Math.round((dayAItem.pop || 0) * 100);
              const popB = Math.round((dayBItem.pop || 0) * 100);

              return (
                <div key={dayAItem.dt} className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-bold">
                  {/* Day Header Column */}
                  <div className="sm:w-1/5 text-left shrink-0">
                    <p className="text-sm font-black text-slate-900 leading-none">{dayName}</p>
                    <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                      {new Date((dayAItem.dt + timezoneA) * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}
                    </p>
                  </div>

                  {/* City A Forecast card */}
                  <div className="flex-1 p-3 bg-white/40 border border-slate-200/40 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                        <PremiumHeroIcon condition={dayAItem.weather[0]?.main || 'Clear'} size={24} />
                      </div>
                      <div className="text-left">
                        <p className="text-[11px] text-slate-800 capitalize leading-tight">
                          {dayAItem.weather[0]?.description || 'clear'}
                        </p>
                        {popA > 0 && (
                          <p className="text-[10px] text-blue-500 font-bold mt-0.5">🌧️ {popA}% pop</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-slate-900">{highA}&deg;{tempUnit}</p>
                      <p className="text-[10px] text-slate-500 font-semibold">{lowA}&deg;{tempUnit} L</p>
                    </div>
                  </div>

                  {/* Vs separator */}
                  <div className="px-2 font-black text-[10px] text-slate-400 uppercase tracking-widest text-center self-center shrink-0">
                    VS
                  </div>

                  {/* City B Forecast card */}
                  <div className="flex-1 p-3 bg-white/40 border border-slate-200/40 rounded-2xl flex items-center justify-between font-bold">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                        <PremiumHeroIcon condition={dayBItem.weather[0]?.main || 'Clear'} size={24} />
                      </div>
                      <div className="text-left">
                        <p className="text-[11px] text-slate-800 capitalize leading-tight">
                          {dayBItem.weather[0]?.description || 'clear'}
                        </p>
                        {popB > 0 && (
                          <p className="text-[10px] text-blue-500 font-bold mt-0.5">🌧️ {popB}% pop</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-slate-900">{highB}&deg;{tempUnit}</p>
                      <p className="text-[10px] text-slate-500 font-semibold">{lowB}&deg;{tempUnit} L</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Helper notice */}
      <div className="p-4 bg-sky-500/5 border border-sky-400/25 rounded-2xl text-[11px] text-slate-600 leading-relaxed flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sky-500 mt-0.5 shrink-0" />
        <p>
          Each city observatory utilizes local timezone formatting dynamically to show precise Sunrise, Sunset, and celestial cycles relative to the local residents. Click <strong>Analyze</strong> above to examine individual telemetry trends on the primary dashboard.
        </p>
      </div>

    </div>
  );
}
