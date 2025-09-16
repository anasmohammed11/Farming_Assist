import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card } from "@/components/ui/card";

interface WeatherData {
  id: number;
  farmId: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  uvIndex: number;
  condition: string;
  forecast: {
    day: string;
    condition: string;
    high: number;
    low: number;
  }[];
  timestamp: string;
}

const WeatherIcon = ({ condition }: { condition: string }) => {
  switch (condition.toLowerCase()) {
    case 'sunny':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
        </svg>
      );
    case 'cloudy':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-secondary" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
        </svg>
      );
    case 'rainy':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-accent" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
        </svg>
      );
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-secondary" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
        </svg>
      );
  }
};

const WeatherDashboard = ({ farmId }: { farmId: number }) => {
  const [forecastView, setForecastView] = useState<'daily' | 'weekly'>('daily');

  const { data: weatherData, isLoading, error } = useQuery({
    queryKey: [`/api/weather/${farmId}`],
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  if (isLoading) {
    return (
      <div className="mb-8">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Loading weather data...</h2>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 h-40 flex items-center justify-center">
          <div className="animate-pulse flex space-x-4">
            <div className="rounded-full bg-neutral-200 h-12 w-12"></div>
            <div className="flex-1 space-y-4 py-1">
              <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-neutral-200 rounded"></div>
                <div className="h-4 bg-neutral-200 rounded w-5/6"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !weatherData) {
    return (
      <div className="mb-8">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Current Weather</h2>
        <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
          <div className="text-center text-red-500">
            Failed to load weather data. Please try again later.
          </div>
        </div>
      </div>
    );
  }

  const weather: WeatherData = weatherData as WeatherData;
  
  return (
    <div className="mb-8">
      <h2 className="text-lg font-medium text-neutral-800 mb-4">Current Weather</h2>
      
      <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <div className="md:w-2/5 flex items-center justify-center md:justify-start mb-6 md:mb-0">
            <div className="text-center md:text-left flex flex-col items-center md:items-start">
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-secondary" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
                </svg>
                <div className="ml-4">
                  <div className="text-5xl font-mono font-semibold text-neutral-800">{weather.temperature}°C</div>
                  <div className="text-neutral-500 text-sm">Feels like {weather.feelsLike}°C</div>
                </div>
              </div>
              <div className="mt-3 font-medium text-neutral-700 text-lg">{weather.condition}</div>
              <div className="text-neutral-500 text-sm">Tamil Nadu, India</div>
            </div>
          </div>
          
          <div className="md:w-3/5 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
              <div className="text-secondary mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-neutral-600">Humidity</div>
              <div className="text-xl font-mono font-medium text-neutral-800">{weather.humidity}%</div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
              <div className="text-secondary mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-neutral-600">Pressure</div>
              <div className="text-xl font-mono font-medium text-neutral-800">{weather.pressure} hPa</div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
              <div className="text-secondary mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-neutral-600">Wind</div>
              <div className="text-xl font-mono font-medium text-neutral-800">{weather.windSpeed} km/h</div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
              <div className="text-secondary mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </div>
              <div className="text-sm text-neutral-600">UV Index</div>
              <div className="text-xl font-mono font-medium text-neutral-800">{weather.uvIndex}</div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 pt-6 border-t border-neutral-100">
          <div className="flex justify-between mb-4">
            <h3 className="text-sm font-medium text-neutral-700">7-Day Forecast</h3>
            <div className="flex space-x-2">
              <button 
                className={`px-3 py-1 rounded-md text-sm ${forecastView === 'daily' ? 'bg-primary text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                onClick={() => setForecastView('daily')}
              >
                Daily
              </button>
              <button 
                className={`px-3 py-1 rounded-md text-sm ${forecastView === 'weekly' ? 'bg-primary text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                onClick={() => setForecastView('weekly')}
              >
                Weekly
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {weather.forecast.map((day, index) => (
              <div key={index} className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
                <div className="text-xs font-medium text-neutral-600">{day.day}</div>
                <div className="my-2">
                  <WeatherIcon condition={day.condition} />
                </div>
                <div className="text-sm font-mono">{day.high}°/{day.low}°</div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default WeatherDashboard;
