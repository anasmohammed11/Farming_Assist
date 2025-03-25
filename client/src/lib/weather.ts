import { apiRequest } from "./queryClient";

interface WeatherForecast {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    pressure_msl: number;
    wind_speed_10m: number;
    weather_code: number;
    uv_index: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
  };
}

/**
 * Fetches weather forecast from Open-Meteo API via backend
 * @param location Location in format "latitude,longitude"
 * @returns Weather forecast data or null if error
 */
export async function fetchWeatherForecast(location: string): Promise<WeatherForecast | null> {
  try {
    const response = await apiRequest("GET", `/api/weather/fetch/${location}`);
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching weather forecast:", error);
    return null;
  }
}

/**
 * Converts a weather code to a human-readable condition
 * @param weatherCode Open-Meteo weather code
 * @returns Human-readable weather condition
 */
export function weatherCodeToCondition(weatherCode: number): string {
  switch (weatherCode) {
    case 0:
      return "Clear sky";
    case 1:
    case 2:
    case 3:
      return "Partly cloudy";
    case 45:
    case 48:
      return "Fog";
    case 51:
    case 53:
    case 55:
      return "Drizzle";
    case 61:
    case 63:
    case 65:
      return "Rain";
    case 66:
    case 67:
      return "Freezing rain";
    case 71:
    case 73:
    case 75:
      return "Snow";
    case 77:
      return "Snow grains";
    case 80:
    case 81:
    case 82:
      return "Rain showers";
    case 85:
    case 86:
      return "Snow showers";
    case 95:
      return "Thunderstorm";
    case 96:
    case 99:
      return "Thunderstorm with hail";
    default:
      return "Unknown";
  }
}

/**
 * Determine if the current weather conditions are suitable for a specific crop
 * @param crop The crop name
 * @param temperature Current temperature in Celsius
 * @param humidity Current humidity percentage
 * @returns Object with suitability assessment
 */
export function assessCropSuitability(
  crop: string, 
  temperature: number, 
  humidity: number
): { suitable: boolean; reason: string } {
  switch (crop.toLowerCase()) {
    case 'tomatoes':
      if (temperature >= 21 && temperature <= 24 && humidity >= 60 && humidity <= 80) {
        return { suitable: true, reason: "Current conditions are ideal for tomatoes." };
      } else if (temperature < 21) {
        return { suitable: false, reason: "Temperature is too low for optimal tomato growth." };
      } else if (temperature > 24) {
        return { suitable: false, reason: "Temperature is too high for optimal tomato growth." };
      } else {
        return { suitable: false, reason: "Humidity levels are not ideal for tomatoes." };
      }
    
    case 'chilies':
    case 'chillies':
    case 'chili':
      if (temperature >= 24 && temperature <= 32 && humidity >= 50 && humidity <= 70) {
        return { suitable: true, reason: "Current conditions are ideal for chilies." };
      } else {
        return { suitable: false, reason: "Current temperature or humidity is not optimal for chilies." };
      }
    
    case 'okra':
      if (temperature >= 24 && temperature <= 32 && humidity >= 60 && humidity <= 80) {
        return { suitable: true, reason: "Current conditions are ideal for okra." };
      } else {
        return { suitable: false, reason: "Current temperature or humidity is not optimal for okra." };
      }
    
    case 'rice':
      if (temperature >= 20 && temperature <= 30 && humidity >= 70) {
        return { suitable: true, reason: "Current conditions are ideal for rice." };
      } else {
        return { suitable: false, reason: "Rice prefers higher humidity and moderate temperatures." };
      }
    
    default:
      return { suitable: false, reason: "Unknown crop or insufficient data for assessment." };
  }
}
