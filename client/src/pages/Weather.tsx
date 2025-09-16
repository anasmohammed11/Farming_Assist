import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import { fetchWeatherForecast } from "@/lib/weather";
import { useToast } from "@/hooks/use-toast";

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

const Weather = () => {
  const { toast } = useToast();
  const [farmId, setFarmId] = useState<number>(1); // Default farm ID
  const [viewType, setViewType] = useState<'temperature' | 'precipitation'>('temperature');
  const [location, setLocation] = useState<string>("11.1271,78.6569"); // Default Tamil Nadu coordinates

  const { data: farms, isLoading: farmsLoading } = useQuery({
    queryKey: ['/api/farms'],
  });

  const { data: weatherData, isLoading: weatherLoading, error: weatherError } = useQuery({
    queryKey: [`/api/weather/${farmId}`],
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  const { data: forecastData, isLoading: forecastLoading, error: forecastError } = useQuery({
    queryKey: [`/api/weather/fetch/${location}`],
    queryFn: () => fetchWeatherForecast(location),
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  useEffect(() => {
    if (farms && Array.isArray(farms) && farms.length > 0) {
      setFarmId(farms[0].id);
    }
  }, [farms]);

  useEffect(() => {
    if (forecastError) {
      toast({
        title: "Error fetching forecast",
        description: "Could not fetch the latest weather forecast",
        variant: "destructive",
      });
    }
  }, [forecastError, toast]);

  const formatChartData = () => {
    if (!forecastData || !forecastData.daily) {
      return [];
    }

    const days = forecastData.daily.time;
    const tempMax = forecastData.daily.temperature_2m_max;
    const tempMin = forecastData.daily.temperature_2m_min;

    return days.map((day: string, index: number) => ({
      date: new Date(day).toLocaleDateString('en-US', { weekday: 'short' }),
      max: tempMax[index],
      min: tempMin[index],
    }));
  };

  if (farmsLoading || weatherLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-neutral-800 mb-6">Weather Dashboard</h1>
        <div className="animate-pulse space-y-6">
          <div className="h-64 bg-neutral-200 rounded-xl"></div>
          <div className="h-64 bg-neutral-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  const weather: WeatherData = weatherData as WeatherData;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-neutral-800 mb-6">Weather Dashboard</h1>

      {/* Current Weather Card */}
      <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 mb-8">
        <div className="flex flex-col md:flex-row">
          <div className="md:w-2/5 flex items-center justify-center md:justify-start mb-6 md:mb-0">
            <div className="text-center md:text-left flex flex-col items-center md:items-start">
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-secondary" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
                </svg>
                <div className="ml-4">
                  <div className="text-5xl font-mono font-semibold text-neutral-800">{weather?.temperature ?? 'N/A'}°C</div>
                  <div className="text-neutral-500 text-sm">Feels like {weather?.feelsLike ?? 'N/A'}°C</div>
                </div>
              </div>
              <div className="mt-3 font-medium text-neutral-700 text-lg">{weather?.condition ?? 'Unknown'}</div>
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
              <div className="text-xl font-mono font-medium text-neutral-800">{weather?.humidity ?? 'N/A'}%</div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
              <div className="text-secondary mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-neutral-600">Pressure</div>
              <div className="text-xl font-mono font-medium text-neutral-800">{weather?.pressure ?? 'N/A'} hPa</div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
              <div className="text-secondary mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-neutral-600">Wind</div>
              <div className="text-xl font-mono font-medium text-neutral-800">{weather?.windSpeed ?? 'N/A'} km/h</div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-3 flex flex-col items-center">
              <div className="text-secondary mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </div>
              <div className="text-sm text-neutral-600">UV Index</div>
              <div className="text-xl font-mono font-medium text-neutral-800">{weather?.uvIndex ?? 'N/A'}</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Weather Forecast Chart */}
      <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-medium text-neutral-800">7-Day Weather Forecast</h2>
          <div className="flex space-x-2">
            <Button 
              variant={viewType === 'temperature' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setViewType('temperature')}
            >
              Temperature
            </Button>
            <Button 
              variant={viewType === 'precipitation' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setViewType('precipitation')}
            >
              Precipitation
            </Button>
          </div>
        </div>
        
        <div className="h-72 w-full">
          {forecastLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : forecastError ? (
            <div className="h-full flex items-center justify-center text-error">
              Failed to load forecast data
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {viewType === 'temperature' ? (
                <AreaChart
                  data={formatChartData()}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="max" 
                    name="Max Temperature (°C)" 
                    stroke="#FF8F00" 
                    fill="#FFC107" 
                    fillOpacity={0.3} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="min" 
                    name="Min Temperature (°C)" 
                    stroke="#1976D2" 
                    fill="#42A5F5" 
                    fillOpacity={0.3} 
                  />
                </AreaChart>
              ) : (
                <BarChart
                  data={weather?.forecast || []}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar 
                    dataKey="high" 
                    name="High (°C)" 
                    fill="#FF8F00" 
                  />
                  <Bar 
                    dataKey="low" 
                    name="Low (°C)" 
                    fill="#1976D2" 
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* Weather Impact on Crops */}
      <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Weather Impact on Crops</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-neutral-50 rounded-lg p-4">
            <h3 className="font-medium text-neutral-700 mb-2">Temperature</h3>
            <p className="text-sm text-neutral-600">Current temperatures are {weather?.temperature && weather.temperature > 30 ? 'high' : 'moderate'} for most crops. {weather?.temperature && weather.temperature > 35 ? 'Consider providing shade for sensitive plants.' : weather?.temperature && weather.temperature < 15 ? 'Protect frost-sensitive crops overnight.' : 'Conditions are favorable for growth.'}</p>
          </div>
          
          <div className="bg-neutral-50 rounded-lg p-4">
            <h3 className="font-medium text-neutral-700 mb-2">Humidity & Rainfall</h3>
            <p className="text-sm text-neutral-600">{weather?.humidity && weather.humidity > 70 ? 'High humidity levels may increase disease risk. Monitor for fungal issues.' : 'Current humidity levels are acceptable for most crops.'} Check irrigation needs based on upcoming rainfall.</p>
          </div>
          
          <div className="bg-neutral-50 rounded-lg p-4">
            <h3 className="font-medium text-neutral-700 mb-2">Wind Conditions</h3>
            <p className="text-sm text-neutral-600">Wind speeds are {weather?.windSpeed && weather.windSpeed > 20 ? 'higher than optimal. Consider windbreaks for tall crops.' : 'within normal range for farming operations.'} Plan spraying activities accordingly.</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Weather;
