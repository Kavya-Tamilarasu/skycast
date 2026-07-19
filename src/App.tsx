import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useWeather } from './hooks/useWeather';
import Navbar from './components/Navbar';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import WeatherDetails from './components/WeatherDetails';
import Forecast from './components/Forecast';
import HourlyForecast from './components/HourlyForecast';
import AirQuality from './components/AirQuality';
import Favorites from './components/Favorites';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Error from './components/Error';

// New Advanced Meteorology Components
import WeatherMap from './components/WeatherMap';
import WeatherCharts from './components/WeatherCharts';
import SunCycle from './components/SunCycle';
import UVIndex from './components/UVIndex';
import AIAdvice from './components/AIAdvice';
import WeatherTimeline from './components/WeatherTimeline';
import CompareCities from './components/CompareCities';
import { LayoutDashboard, ArrowRightLeft } from 'lucide-react';

// Rain Animation Overlay
function RainOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(40)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-blue-400/25 w-0.5 h-6 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-20px`,
          }}
          animate={{
            y: ['0vh', '110vh'],
          }}
          transition={{
            duration: 0.9 + Math.random() * 0.8,
            repeat: Infinity,
            ease: 'linear',
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
}

// Snow Animation Overlay
function SnowOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-white/60 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-10px`,
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
          }}
          animate={{
            y: ['0vh', '110vh'],
            x: [0, Math.random() * 30 - 15, 0],
          }}
          transition={{
            y: {
              duration: 4 + Math.random() * 5,
              repeat: Infinity,
              ease: 'linear',
              delay: Math.random() * 4,
            },
            x: {
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
        />
      ))}
    </div>
  );
}

// Fluffy Drifting Clouds Overlay
function CloudOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40">
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-white/10 rounded-full blur-3xl"
          style={{
            width: `${250 + Math.random() * 200}px`,
            height: `${120 + Math.random() * 80}px`,
            left: `-350px`,
            top: `${15 + Math.random() * 35}%`,
          }}
          animate={{
            x: ['-10vw', '115vw'],
          }}
          transition={{
            duration: 50 + Math.random() * 30,
            repeat: Infinity,
            ease: 'linear',
            delay: Math.random() * -45,
          }}
        />
      ))}
    </div>
  );
}

// Lightning Overlay
function LightningOverlay() {
  return (
    <motion.div
      className="absolute inset-0 bg-white/15 pointer-events-none z-0"
      animate={{
        opacity: [0, 0.7, 0, 0, 0.3, 0, 0, 0, 0],
      }}
      transition={{
        duration: 5,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: Math.random() * 3,
      }}
    />
  );
}

// Fog Animation Overlay
function FogOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-20">
      {[...Array(4)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-slate-300/40 rounded-full blur-3xl"
          style={{
            width: `${300 + Math.random() * 200}px`,
            height: `${150 + Math.random() * 100}px`,
            left: `${-50 + Math.random() * 120}%`,
            top: `${20 + Math.random() * 60}%`,
          }}
          animate={{
            x: [-50, 50, -50],
            y: [-10, 10, -10],
          }}
          transition={{
            duration: 15 + Math.random() * 15,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// Stars Twinkling Overlay (for Night skies)
function StarsOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(40)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute bg-white rounded-full"
          style={{
            width: `${1 + Math.random() * 1.8}px`,
            height: `${1 + Math.random() * 1.8}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0.1, 0.8, 0.1],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 2 + Math.random() * 4,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: Math.random() * 3,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Determine high-quality background picture depending on city condition & local night state.
 */
function getBackgroundImage(condition: string, isNight: boolean): string {
  if (isNight) {
    return 'https://images.unsplash.com/photo-1507502707541-f369a3b18502?q=80&w=1920&auto=format&fit=crop';
  }
  const cond = condition.toLowerCase();
  if (cond.includes('thunderstorm')) {
    return 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?q=80&w=1920&auto=format&fit=crop';
  }
  if (cond.includes('rain') || cond.includes('drizzle')) {
    return 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?q=80&w=1920&auto=format&fit=crop';
  }
  if (cond.includes('snow')) {
    return 'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?q=80&w=1920&auto=format&fit=crop';
  }
  if (cond.includes('mist') || cond.includes('fog') || cond.includes('haze') || cond.includes('smoke')) {
    return 'https://images.unsplash.com/photo-1485236715598-c8879a098917?q=80&w=1920&auto=format&fit=crop';
  }
  if (cond.includes('clear')) {
    return 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?q=80&w=1920&auto=format&fit=crop';
  }
  // Clouds (default)
  return 'https://images.unsplash.com/photo-1501630831273-db89b044f17a?q=80&w=1920&auto=format&fit=crop';
}

export default function App() {
  const {
    currentWeather,
    forecast,
    airQuality,
    loading,
    error,
    favorites,
    setFavorites,
    searchHistory,
    tempUnit,
    toggleTempUnit,
    toggleFavorite,
    removeFavorite,
    clearSearchHistory,
    removeSearchHistoryItem,
    searchByCityName,
  } = useWeather();

  const [activeView, setActiveView] = useState<'dashboard' | 'compare'>('dashboard');

  const favoritesRef = useRef<HTMLDivElement>(null);

  // Scroll smoothly down to the saved favorites section
  const scrollToFavorites = () => {
    if (favoritesRef.current) {
      favoritesRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetToDefault = () => {
    searchByCityName('Paris');
  };

  // Determine atmospheric states
  const mainCondition = currentWeather?.weather[0]?.main || 'Clouds';
  const currentDt = currentWeather?.dt || 0;
  const sunrise = currentWeather?.sys?.sunrise || 0;
  const sunset = currentWeather?.sys?.sunset || 0;
  const timezoneOffset = currentWeather?.timezone || 0;
  
  // Local Night/Day calculation
  const isNight = currentDt > 0 && (currentDt < sunrise || currentDt > sunset);
  const activeBg = getBackgroundImage(mainCondition, isNight);

  const activeCityName = currentWeather?.name || '';
  const isBookmarked = favorites.some(
    (name) => name.toLowerCase() === activeCityName.toLowerCase()
  );

  // Estimate UV exposure on-the-fly for the AI Advisor
  const uvIndexVal = (() => {
    if (!currentDt || currentDt < sunrise || currentDt > sunset) return 0;
    const noon = (sunrise + sunset) / 2;
    const timeFromNoon = Math.abs(currentDt - noon);
    const halfDay = (sunset - sunrise) / 2;
    const timeFactor = Math.max(0, Math.cos((timeFromNoon / halfDay) * (Math.PI / 2)));
    const latFactor = Math.max(1, 12 - (Math.abs(currentWeather?.coord?.lat || 0) / 8));
    const cloudFactor = 1 - ((currentWeather?.clouds?.all || 0) / 100) * 0.75;
    return parseFloat((latFactor * timeFactor * cloudFactor).toFixed(1));
  })();

  return (
    <div
      className="min-h-screen relative flex flex-col transition-colors duration-500 overflow-x-hidden bg-slate-50 text-slate-900"
      id="skycast-application"
    >
      {/* Immersive Atmospheric Dynamic Canvas Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 ease-in-out scale-102 select-none z-0"
        style={{ backgroundImage: `url("${activeBg}")` }}
      />

      {/* Modern High-contrast Tint Overlays & Immersive UI Glowing Elements */}
      <div className="absolute inset-0 bg-slate-100/50 backdrop-blur-[12px] transition-all duration-500 z-0" />
      
      {/* Decorative Immersive UI Gradients & Glowing Blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-slate-400/10 mix-blend-normal"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-sky-400/15 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-indigo-600/15 blur-[100px] rounded-full"></div>
      </div>

      {/* Dynamic Weather Animations Overlay */}
      {!loading && !error && currentWeather && (
        <>
          {isNight && (mainCondition.toLowerCase().includes('clear') || mainCondition.toLowerCase().includes('cloud')) && (
            <StarsOverlay />
          )}
          {mainCondition.toLowerCase().includes('thunderstorm') && (
            <>
              <RainOverlay />
              <LightningOverlay />
            </>
          )}
          {(mainCondition.toLowerCase().includes('rain') ||
            mainCondition.toLowerCase().includes('drizzle')) && <RainOverlay />}
          {mainCondition.toLowerCase().includes('snow') && <SnowOverlay />}
          {mainCondition.toLowerCase().includes('cloud') && <CloudOverlay />}
          {(mainCondition.toLowerCase().includes('mist') ||
            mainCondition.toLowerCase().includes('fog') ||
            mainCondition.toLowerCase().includes('haze') ||
            mainCondition.toLowerCase().includes('smoke')) && <FogOverlay />}
        </>
      )}

      {/* Main Structural App Scaffolding */}
      <div className="relative flex flex-col min-h-screen z-10 w-full">
        {/* Navigation Controls */}
        <Navbar
          favoriteCount={favorites.length}
          onScrollToFavorites={scrollToFavorites}
          tempUnit={tempUnit}
          onToggleTempUnit={toggleTempUnit}
        />

        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Animated Header / Welcome Accent */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center md:text-left space-y-1 max-w-3xl mx-auto md:mx-0"
          >
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-none filter drop-shadow-md">
              SkyCast Meteorology Portal
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-normal filter drop-shadow-sm">
              Atmospheric telemetry, global micro-forecasting, and localized particulate indexes.
            </p>
          </motion.div>

          {/* Segmented View Switcher */}
          <div className="flex justify-center md:justify-start">
            <div className="flex bg-slate-200/50 p-1 rounded-2xl text-xs font-bold gap-1 border border-slate-200/40 shadow-sm backdrop-blur-md">
              <button
                onClick={() => setActiveView('dashboard')}
                className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                  activeView === 'dashboard'
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-950'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Single City Dashboard</span>
              </button>
              <button
                onClick={() => setActiveView('compare')}
                className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                  activeView === 'compare'
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-950'
                }`}
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>Compare Cities</span>
              </button>
            </div>
          </div>

          {/* Interactive Search Console */}
          {activeView === 'dashboard' && (
            <SearchBar
              onSearch={searchByCityName}
              searchHistory={searchHistory}
              onRemoveHistoryItem={removeSearchHistoryItem}
              onClearHistory={clearSearchHistory}
            />
          )}

          {/* Core Content Loading/Error Router with Framer Motion transitions */}
          <AnimatePresence mode="wait">
            {activeView === 'compare' ? (
              <motion.div
                key="comparison-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <CompareCities
                  tempUnit={tempUnit}
                  favorites={favorites}
                  onSelectMainCity={(city) => {
                    setActiveView('dashboard');
                    searchByCityName(city);
                  }}
                />
              </motion.div>
            ) : loading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Loader />
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Error
                  message={error}
                  onRetry={() => searchByCityName(currentWeather?.name || 'Paris')}
                  onResetToDefault={handleResetToDefault}
                />
              </motion.div>
            ) : (
              <motion.div
                key="dashboard-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-8"
              >
                {/* Responsive Bento Grid Dashboard */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* LEFT WING: Primary current stats card (take 5 columns on desktop) */}
                  <div className="lg:col-span-5 h-full">
                    {currentWeather && (
                      <WeatherCard
                        data={currentWeather}
                        isFavorite={isBookmarked}
                        onToggleFavorite={() => toggleFavorite(activeCityName)}
                        tempUnit={tempUnit}
                      />
                    )}
                  </div>

                  {/* RIGHT WING: In-depth telemetry metrics + air quality + hourly (7 columns) */}
                  <div className="lg:col-span-7 space-y-8">
                    {currentWeather && (
                      <WeatherDetails
                        data={currentWeather}
                        airQuality={airQuality}
                        uvIndex={uvIndexVal}
                        tempUnit={tempUnit}
                      />
                    )}
                    {airQuality && <AirQuality data={airQuality} />}
                  </div>

                </div>

                {/* Advanced Meteorology Indices: Sun, UV Index, Timeline & AI Advisory */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {currentWeather && (
                    <SunCycle
                      sunrise={sunrise}
                      sunset={sunset}
                      timezone={timezoneOffset}
                      currentDt={currentDt}
                    />
                  )}

                  {currentWeather && (
                    <UVIndex
                      lat={currentWeather.coord.lat}
                      clouds={currentWeather.clouds.all}
                      currentDt={currentDt}
                      sunrise={sunrise}
                      sunset={sunset}
                    />
                  )}

                  {currentWeather && (
                    <WeatherTimeline
                      sunrise={sunrise}
                      sunset={sunset}
                      timezone={timezoneOffset}
                      currentDt={currentDt}
                      forecast={forecast}
                      tempUnit={tempUnit}
                    />
                  )}

                  {currentWeather && (
                    <AIAdvice
                      city={activeCityName}
                      temp={currentWeather.main.temp}
                      description={currentWeather.weather[0]?.description || 'clear sky'}
                      humidity={currentWeather.main.humidity}
                      windSpeed={currentWeather.wind.speed}
                      airQuality={airQuality?.list?.[0]?.main?.aqi || 1}
                      uvIndex={uvIndexVal}
                    />
                  )}
                </div>

                {/* Meteorological Visualizations: Map and Radar Radar Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Interactive Map */}
                  <div className="lg:col-span-6 h-full">
                    {currentWeather && (
                      <WeatherMap
                        lat={currentWeather.coord.lat}
                        lon={currentWeather.coord.lon}
                        cityName={currentWeather.name}
                        temp={currentWeather.main.temp}
                        condition={currentWeather.weather[0]?.main || 'Clear'}
                      />
                    )}
                  </div>

                  {/* Trends Chart */}
                  <div className="lg:col-span-6 h-full">
                    {forecast && <WeatherCharts data={forecast} tempUnit={tempUnit} />}
                  </div>
                </div>

                {/* Sub-structures: Hourly & 5-Day Outlook */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Hourly sliding cards */}
                  <div className="lg:col-span-7">
                    {forecast && <HourlyForecast data={forecast} tempUnit={tempUnit} />}
                  </div>
                  
                  {/* 5-day structured list outlook */}
                  <div className="lg:col-span-5">
                    {forecast && <Forecast data={forecast} tempUnit={tempUnit} />}
                  </div>
                </div>

                {/* Bookmarked Quick Locations list */}
                <div ref={favoritesRef} className="pt-4 scroll-mt-24">
                  <Favorites
                    favorites={favorites}
                    activeCity={activeCityName}
                    onSelectCity={searchByCityName}
                    onRemoveFavorite={removeFavorite}
                    setFavorites={setFavorites}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer />
      </div>
    </div>
  );
}
