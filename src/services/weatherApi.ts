import axios from 'axios';

// Get API Key from environment variables
const API_KEY = (import.meta as any).env?.VITE_OPENWEATHER_API_KEY || '';

// If no key is configured, indicate it so UI can display status appropriately
export const isDemoMode = !API_KEY || API_KEY.trim() === '' || API_KEY === 'MY_GEMINI_API_KEY' || API_KEY.startsWith('YOUR_');

const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

// Helper for deterministic hashing to generate consistent, realistic data based on city name
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

interface CityMockConfig {
  lat: number;
  lon: number;
  country: string;
  tempBase: number;
  condition: string;
}

function getCityConfig(city: string): CityMockConfig {
  const norm = city.trim().toLowerCase();
  if (norm.includes('paris')) {
    return { lat: 48.8566, lon: 2.3522, country: 'FR', tempBase: 18, condition: 'Clouds' };
  }
  if (norm.includes('new york') || norm.includes('newyork')) {
    return { lat: 40.7128, lon: -74.0060, country: 'US', tempBase: 22, condition: 'Clear' };
  }
  if (norm.includes('tokyo')) {
    return { lat: 35.6762, lon: 139.6503, country: 'JP', tempBase: 24, condition: 'Clear' };
  }
  if (norm.includes('london')) {
    return { lat: 51.5074, lon: -0.1278, country: 'GB', tempBase: 15, condition: 'Rain' };
  }
  if (norm.includes('sydney')) {
    return { lat: -33.8688, lon: 151.2093, country: 'AU', tempBase: 19, condition: 'Clear' };
  }
  if (norm.includes('cairo')) {
    return { lat: 30.0444, lon: 31.2357, country: 'EG', tempBase: 34, condition: 'Clear' };
  }
  
  // Deterministic fallback for any other city search
  const hashVal = hashCode(norm);
  const lat = parseFloat(((hashVal % 130) - 60).toFixed(4)); // -60 to 70
  const lon = parseFloat(((hashVal % 360) - 180).toFixed(4)); // -180 to 180
  const tempBase = 5 + (hashVal % 30); // 5 to 35
  const conditions = ['Clear', 'Clouds', 'Rain', 'Snow', 'Drizzle', 'Thunderstorm', 'Mist'];
  const condition = conditions[hashVal % conditions.length];
  
  const countries = ['US', 'FR', 'GB', 'JP', 'IN', 'DE', 'BR', 'CA', 'AU', 'CN', 'ZA', 'MX'];
  const country = countries[hashVal % countries.length];
  
  return { lat, lon, country, tempBase, condition };
}

/**
 * Fetch Current Weather Data.
 */
export async function getCurrentWeather(city: string) {
  if (isDemoMode) {
    const config = getCityConfig(city);
    const currentUtcTime = Math.floor(Date.now() / 1000);
    
    let description = 'clear sky';
    let icon = '01d';
    let weatherId = 800;
    
    if (config.condition === 'Clouds') {
      description = 'broken clouds';
      icon = '04d';
      weatherId = 803;
    } else if (config.condition === 'Rain') {
      description = 'moderate rain';
      icon = '10d';
      weatherId = 501;
    } else if (config.condition === 'Snow') {
      description = 'light snow';
      icon = '13d';
      weatherId = 600;
    } else if (config.condition === 'Drizzle') {
      description = 'shower drizzle';
      icon = '09d';
      weatherId = 301;
    } else if (config.condition === 'Thunderstorm') {
      description = 'thunderstorm with rain';
      icon = '11d';
      weatherId = 201;
    } else if (config.condition === 'Mist') {
      description = 'misty haze';
      icon = '50d';
      weatherId = 701;
    }

    return {
      coord: { lat: config.lat, lon: config.lon },
      weather: [
        {
          id: weatherId,
          main: config.condition,
          description: description,
          icon: icon
        }
      ],
      base: "stations",
      main: {
        temp: config.tempBase,
        feels_like: parseFloat((config.tempBase + (config.tempBase > 20 ? 1.5 : -1.5)).toFixed(1)),
        temp_min: parseFloat((config.tempBase - 3).toFixed(1)),
        temp_max: parseFloat((config.tempBase + 3).toFixed(1)),
        pressure: 1012,
        humidity: 60 + (hashCode(city) % 25),
      },
      visibility: 10000,
      wind: {
        speed: parseFloat((2 + (hashCode(city) % 12) * 0.7).toFixed(1)),
        deg: hashCode(city) % 360
      },
      clouds: {
        all: config.condition === 'Clear' ? 5 : config.condition === 'Clouds' ? 75 : 90
      },
      dt: currentUtcTime,
      sys: {
        type: 1,
        id: 5610,
        country: config.country,
        sunrise: currentUtcTime - 25000,
        sunset: currentUtcTime + 25000
      },
      timezone: 3600,
      id: 2988507,
      name: city.charAt(0).toUpperCase() + city.slice(1).toLowerCase(),
      cod: 200
    };
  }

  const response = await axios.get(`${BASE_URL}/weather`, {
    params: {
      q: city,
      appid: API_KEY,
      units: 'metric',
    },
  });
  return response.data;
}

/**
 * Fetch 5-Day / 3-Hour Forecast.
 */
export async function getForecast(city: string) {
  if (isDemoMode) {
    const config = getCityConfig(city);
    const currentUtcTime = Math.floor(Date.now() / 1000);
    const list = [];
    
    for (let i = 0; i < 40; i++) {
      const forecastTime = currentUtcTime + i * 3 * 3600;
      const hour = new Date(forecastTime * 1000).getHours();
      const cycleFactor = Math.sin(((hour - 6) / 24) * 2 * Math.PI);
      const temp = parseFloat((config.tempBase + cycleFactor * 5 + (hashCode(city + i) % 3 - 1)).toFixed(1));
      
      let forecastCondition = config.condition;
      let description = 'clear sky';
      let icon = '01d';
      let weatherId = 800;
      
      const hourIndex = i % 8;
      if (hourIndex === 2 || hourIndex === 5) {
        forecastCondition = 'Clouds';
        description = 'scattered clouds';
        icon = '03d';
        weatherId = 802;
      } else if (hourIndex === 4 && (config.condition === 'Rain' || config.condition === 'Thunderstorm' || config.condition === 'Drizzle')) {
        forecastCondition = 'Rain';
        description = 'light rain';
        icon = '10d';
        weatherId = 500;
      }
      
      list.push({
        dt: forecastTime,
        main: {
          temp,
          feels_like: parseFloat((temp + (temp > 20 ? 1 : -1)).toFixed(1)),
          temp_min: parseFloat((temp - 1.5).toFixed(1)),
          temp_max: parseFloat((temp + 1.5).toFixed(1)),
          pressure: 1013,
          humidity: 60 + (hashCode(city + i) % 20),
        },
        weather: [
          {
            id: weatherId,
            main: forecastCondition,
            description: description,
            icon: icon
          }
        ],
        clouds: {
          all: forecastCondition === 'Clear' ? 10 : 60
        },
        wind: {
          speed: parseFloat((3 + (hashCode(city + i) % 8) * 0.5).toFixed(1)),
          deg: hashCode(city + i) % 360
        },
        visibility: 10000,
        pop: forecastCondition === 'Rain' || forecastCondition === 'Thunderstorm' ? 0.8 : forecastCondition === 'Clouds' ? 0.15 : 0.0,
        dt_txt: new Date(forecastTime * 1000).toISOString().replace('T', ' ').substring(0, 19)
      });
    }

    return {
      cod: "200",
      message: 0,
      cnt: 40,
      list: list,
      city: {
        id: 2988507,
        name: city.charAt(0).toUpperCase() + city.slice(1).toLowerCase(),
        coord: { lat: config.lat, lon: config.lon },
        country: config.country,
        population: 2000000,
        timezone: 3600,
        sunrise: currentUtcTime - 25000,
        sunset: currentUtcTime + 25000
      }
    };
  }

  const response = await axios.get(`${BASE_URL}/forecast`, {
    params: {
      q: city,
      appid: API_KEY,
      units: 'metric',
    },
  });
  return response.data;
}

/**
 * Fetch Air Quality index and components.
 */
export async function getAirQuality(lat: number, lon: number) {
  if (isDemoMode) {
    const hashVal = hashCode(lat.toFixed(2) + lon.toFixed(2));
    const aqi = (hashVal % 5) + 1; // 1 to 5
    
    const components = {
      co: 200 + (hashVal % 400),
      no: 0.1 + ((hashVal % 30) * 0.1),
      no2: 5 + (hashVal % 35),
      o3: 20 + (hashVal % 80),
      so2: 1 + (hashVal % 15),
      pm2_5: 5 + (hashVal % 40),
      pm10: 10 + (hashVal % 60),
      nh3: 0.5 + ((hashVal % 10) * 0.1)
    };
    
    return {
      coord: { lat, lon },
      list: [
        {
          main: { aqi },
          components: components,
          dt: Math.floor(Date.now() / 1000)
        }
      ]
    };
  }

  const response = await axios.get(`${BASE_URL}/air_pollution`, {
    params: {
      lat,
      lon,
      appid: API_KEY,
    },
  });
  return response.data;
}

/**
 * Search city suggestions using OpenWeather Geocoding API
 */
export async function getCitySuggestions(query: string) {
  const trimmed = query.trim().toLowerCase();
  if (trimmed.length < 2) return [];

  if (isDemoMode) {
    const defaults = ['Paris', 'New York', 'Tokyo', 'London', 'Sydney', 'Cairo', 'Berlin', 'Rome', 'Madrid', 'Toronto'];
    const filtered = defaults.filter(city => city.toLowerCase().includes(trimmed));
    
    if (!filtered.some(city => city.toLowerCase() === trimmed)) {
      filtered.push(query.charAt(0).toUpperCase() + query.slice(1).toLowerCase());
    }
    
    return filtered.slice(0, 5).map(city => {
      const config = getCityConfig(city);
      return {
        name: city,
        lat: config.lat,
        lon: config.lon,
        country: config.country,
        state: ''
      };
    });
  }

  try {
    const response = await axios.get(`${GEO_URL}/direct`, {
      params: {
        q: query,
        limit: 5,
        appid: API_KEY,
      },
    });
    return response.data.map((item: any) => ({
      name: item.name,
      lat: item.lat,
      lon: item.lon,
      country: item.country,
      state: item.state,
    }));
  } catch (error) {
    console.error('Suggestions fetch failed', error);
    return [];
  }
}

