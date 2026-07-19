import { useState, useEffect, useCallback } from 'react';
import {
  getCurrentWeather,
  getForecast,
  getAirQuality,
} from '../services/weatherApi';

export interface WeatherState {
  currentWeather: any;
  forecast: any;
  airQuality: any;
  loading: boolean;
  error: string | null;
  favorites: string[];
  searchHistory: string[];
}

export function useWeather() {
  const [currentWeather, setCurrentWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [airQuality, setAirQuality] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load state from localStorage on init
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('skycast_favorites');
    return saved ? JSON.parse(saved) : ['Paris', 'New York', 'Tokyo'];
  });

  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('skycast_history');
    return saved ? JSON.parse(saved) : ['Paris', 'New York', 'Tokyo', 'London'];
  });

  const [tempUnit, setTempUnit] = useState<'C' | 'F'>(() => {
    const saved = localStorage.getItem('skycast_temp_unit');
    return (saved === 'F' ? 'F' : 'C');
  });

  // Persist state updates to localStorage
  useEffect(() => {
    localStorage.setItem('skycast_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('skycast_history', JSON.stringify(searchHistory));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem('skycast_temp_unit', tempUnit);
  }, [tempUnit]);

  const toggleTempUnit = useCallback(() => {
    setTempUnit(prev => (prev === 'C' ? 'F' : 'C'));
  }, []);

  /**
   * Helper to fetch all weather sub-resources for a location coordinate or city name.
   */
  const fetchWeatherDetails = useCallback(async (weatherRes: any) => {
    try {
      const { lat, lon } = weatherRes.coord;
      const cityName = weatherRes.name;

      // Fetch forecast and air pollution in parallel
      const [forecastRes, airQualityRes] = await Promise.all([
        getForecast(cityName),
        getAirQuality(lat, lon),
      ]);

      setCurrentWeather(weatherRes);
      setForecast(forecastRes);
      setAirQuality(airQualityRes);
      setError(null);

      // Add to search history list (limit to last 10 items, no duplicates)
      setSearchHistory(prev => {
        const filtered = prev.filter(item => item.toLowerCase() !== cityName.toLowerCase());
        const updated = [cityName, ...filtered].slice(0, 10);
        return updated;
      });
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch full weather details for ' + weatherRes.name);
    }
  }, []);

  /**
   * Primary action to search weather by city name
   */
  const searchByCityName = useCallback(async (cityName: string) => {
    if (!cityName || cityName.trim() === '') return;
    setLoading(true);
    setError(null);
    try {
      const weatherRes = await getCurrentWeather(cityName);
      await fetchWeatherDetails(weatherRes);
    } catch (err: any) {
      console.error(err);
      const message = err.response?.data?.message || 'City not found. Please try another city.';
      setError(message.charAt(0).toUpperCase() + message.slice(1));
    } finally {
      setLoading(false);
    }
  }, [fetchWeatherDetails]);

  // Initial load default city (Paris)
  useEffect(() => {
    const lastCity = searchHistory[0] || 'Paris';
    searchByCityName(lastCity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleFavorite = useCallback((cityName: string) => {
    setFavorites(prev => {
      const isFav = prev.some(item => item.toLowerCase() === cityName.toLowerCase());
      if (isFav) {
        return prev.filter(item => item.toLowerCase() !== cityName.toLowerCase());
      } else {
        if (prev.length >= 10) {
          return prev; // Maximum 10 cities constraint
        }
        return [...prev, cityName];
      }
    });
  }, []);

  const removeFavorite = useCallback((cityName: string) => {
    setFavorites(prev => prev.filter(item => item.toLowerCase() !== cityName.toLowerCase()));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
  }, []);

  const removeSearchHistoryItem = useCallback((cityName: string) => {
    setSearchHistory(prev => prev.filter(item => item.toLowerCase() !== cityName.toLowerCase()));
  }, []);

  return {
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
  };
}
