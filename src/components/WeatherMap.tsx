import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Map, Layers, HelpCircle, Plus, Minus, Pin } from 'lucide-react';
import { isDemoMode } from '../services/weatherApi';

// Fix Leaflet's default icon path issue in React environments
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom animated pulsing radar marker
const pulseIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center w-8 h-8">
      <div class="absolute w-8 h-8 bg-sky-500 rounded-full animate-ping opacity-60"></div>
      <div class="absolute w-4 h-4 bg-sky-500 rounded-full opacity-40"></div>
      <div class="relative w-3.5 h-3.5 bg-sky-600 rounded-full border-2 border-white shadow-md"></div>
    </div>
  `,
  className: 'custom-animated-radar-marker',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

interface WeatherMapProps {
  lat: number;
  lon: number;
  cityName: string;
  temp: number;
  condition: string;
}

// Component to dynamically update map center and zoom when coordinates change
function ChangeMapView({ coords }: { coords: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(coords, 9);
  }, [coords, map]);
  return null;
}

// Custom Premium Floating Glassmorphic Zoom Controls
function CustomZoomControls() {
  const map = useMap();
  return (
    <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-[1000]">
      <button
        onClick={() => map.setZoom(map.getZoom() + 1)}
        className="w-8 h-8 rounded-xl bg-white/95 text-slate-800 hover:text-sky-500 hover:bg-white hover:scale-105 active:scale-95 flex items-center justify-center border border-slate-200/60 shadow-lg transition-all"
        title="Zoom In"
      >
        <Plus className="w-3.5 h-3.5 stroke-[3]" />
      </button>
      <button
        onClick={() => map.setZoom(map.getZoom() - 1)}
        className="w-8 h-8 rounded-xl bg-white/95 text-slate-800 hover:text-sky-500 hover:bg-white hover:scale-105 active:scale-95 flex items-center justify-center border border-slate-200/60 shadow-lg transition-all"
        title="Zoom Out"
      >
        <Minus className="w-3.5 h-3.5 stroke-[3]" />
      </button>
    </div>
  );
}

export default function WeatherMap({ lat, lon, cityName, temp, condition }: WeatherMapProps) {
  const [activeLayer, setActiveLayer] = useState<string>('precipitation_new');

  const layersList = [
    { id: 'precipitation_new', name: 'Precipitation', color: 'text-blue-400' },
    { id: 'clouds_new', name: 'Cloud Coverage', color: 'text-sky-300' },
    { id: 'temp_new', name: 'Temperature', color: 'text-rose-400' },
    { id: 'wind_new', name: 'Wind Velocity', color: 'text-emerald-400' },
    { id: 'pressure_new', name: 'Pressure', color: 'text-purple-400' },
  ];

  const API_KEY = (import.meta as any).env?.VITE_OPENWEATHER_API_KEY || '';

  // Get weather tile overlay URL
  const getTileUrl = () => {
    if (isDemoMode) return '';
    return `https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${API_KEY}`;
  };

  const center: [number, number] = [lat, lon];

  return (
    <div
      className="glass-card p-6 sm:p-8 rounded-3xl shadow-2xl h-[480px] flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:shadow-sky-500/5 hover:border-slate-300/65"
      id="skycast-weather-map-card"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/20 text-sky-600 flex items-center justify-center shadow-md">
            <Map className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-slate-900">Geographic Radar</h3>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">
              Interactive Satellite & Radar Overlay
            </p>
          </div>
        </div>

        {/* Weather Layer Switcher */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Layers className="w-4 h-4 text-slate-400 hidden xs:inline" />
          <div className="flex bg-slate-200/50 border border-slate-200/60 p-1 rounded-xl text-xs font-semibold gap-1">
            {layersList.map((layer) => (
              <button
                key={layer.id}
                onClick={() => setActiveLayer(layer.id)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeLayer === layer.id
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                    : 'text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                <span className={activeLayer === layer.id ? 'text-white' : layer.color}>
                  {layer.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-grow w-full rounded-2xl overflow-hidden border border-slate-200/50 relative z-0 h-64 shadow-inner">
        <MapContainer
          center={center}
          zoom={9}
          scrollWheelZoom={false}
          zoomControl={false} // Hide default Leaflet controls to allow custom styled buttons
          className="w-full h-full"
        >
          {/* Base Map Street Tile Layer */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* OpenWeather Weather Tile Overlay */}
          {!isDemoMode && getTileUrl() && (
            <TileLayer
              url={getTileUrl()}
              attribution='&copy; <a href="https://openweathermap.org">OpenWeather</a>'
              opacity={0.65}
            />
          )}

          <ChangeMapView coords={center} />
          <CustomZoomControls />

          <Marker position={center} icon={pulseIcon}>
            <Popup>
              <div className="p-1 text-slate-900 leading-tight min-w-[140px] font-sans">
                <p className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                  {cityName}
                </p>
                <p className="text-xs font-bold mt-1.5 text-slate-700">
                  Temperature: <span className="text-sky-600 font-extrabold">{temp}°C</span>
                </p>
                <p className="text-[11px] font-medium capitalize text-slate-500 mt-0.5">Sky: {condition}</p>
                <p className="text-[10px] font-bold text-slate-400 mt-2 font-mono bg-slate-100 p-1 rounded-md text-center flex items-center justify-center gap-1">
                  <Pin className="w-2.5 h-2.5 text-slate-400" />
                  <span>{lat.toFixed(3)}°N, {lon.toFixed(3)}°E</span>
                </p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>

        {/* Demo Mode Weather Layer overlay warning */}
        {isDemoMode && (
          <div className="absolute top-3 left-3 right-3 bg-amber-500/90 backdrop-blur-md text-amber-950 p-2.5 rounded-xl border border-amber-400/30 text-[10px] font-bold uppercase tracking-wider text-center flex items-center justify-center gap-1.5 shadow-md pointer-events-none z-50 animate-pulse">
            <HelpCircle className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
            <span>Mock Geographic Simulation. Set VITE_OPENWEATHER_API_KEY for dynamic weather maps.</span>
          </div>
        )}
      </div>
    </div>
  );
}
