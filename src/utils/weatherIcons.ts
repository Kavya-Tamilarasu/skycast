import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  Wind,
  LucideIcon,
} from 'lucide-react';

/**
 * Returns the appropriate Lucide icon component based on OpenWeather condition ID and icon suffix.
 */
export function getLucideIcon(weatherId: number | undefined, iconCode: string | undefined): LucideIcon {
  if (!weatherId) return Cloud;

  // Thunderstorm
  if (weatherId >= 200 && weatherId < 300) {
    return CloudLightning;
  }
  
  // Drizzle
  if (weatherId >= 300 && weatherId < 400) {
    return CloudDrizzle;
  }
  
  // Rain
  if (weatherId >= 500 && weatherId < 600) {
    return CloudRain;
  }
  
  // Snow
  if (weatherId >= 600 && weatherId < 700) {
    return CloudSnow;
  }
  
  // Atmosphere (Mist, Smoke, Haze, Dust, Fog, Sand, Ash, Squall, Tornado)
  if (weatherId >= 700 && weatherId < 800) {
    return Wind;
  }
  
  // Clear Sky
  if (weatherId === 800) {
    // Check if day or night icon
    if (iconCode && iconCode.endsWith('n')) {
      return Moon;
    }
    return Sun;
  }
  
  // Clouds
  if (weatherId > 800 && weatherId < 900) {
    return Cloud;
  }

  return Cloud;
}
