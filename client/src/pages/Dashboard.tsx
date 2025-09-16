import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import WeatherDashboard from "@/components/WeatherDashboard";
import FarmAdvisor from "@/components/FarmAdvisor";
import SoilHealth from "@/components/SoilHealth";
import PerformanceChart from "@/components/PerformanceChart";
import RecentActivity from "@/components/RecentActivity";

const Dashboard = () => {
  const [farmId, setFarmId] = useState<number>(1); // Default farm ID

  const { data: farms, isLoading: farmsLoading } = useQuery({
    queryKey: ['/api/farms'],
  });

  useEffect(() => {
    if (farms && Array.isArray(farms) && farms.length > 0) {
      setFarmId(farms[0].id);
    }
  }, [farms]);

  if (farmsLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
          <div className="h-4 bg-neutral-200 rounded w-2/5"></div>
          <div className="h-64 bg-neutral-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">Farm Dashboard</h1>
          <p className="text-sm text-neutral-500">Welcome back, here's your farm's current status</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="bg-white border border-neutral-200 rounded-md p-2 text-neutral-500 hover:text-neutral-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </button>
          <button className="bg-white border border-neutral-200 rounded-md p-2 text-neutral-500 hover:text-neutral-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Weather Overview Component */}
      <WeatherDashboard farmId={farmId} />

      {/* Farm Advisor and Soil Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <FarmAdvisor farmId={farmId} />
        <SoilHealth farmId={farmId} />
      </div>

      {/* Performance Chart */}
      <PerformanceChart />

      {/* Recent Activity */}
      <RecentActivity farmId={farmId} />
    </div>
  );
};

export default Dashboard;
