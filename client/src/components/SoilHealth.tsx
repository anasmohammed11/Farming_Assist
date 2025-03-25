import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SoilHealthData {
  id: number;
  farmId: number;
  moistureLevel: number;
  nutrientContent: number;
  phLevel: number;
  timestamp: string;
}

const SoilHealth = ({ farmId }: { farmId: number }) => {
  const { data: soilHealth, isLoading, error } = useQuery({
    queryKey: [`/api/soil-health/${farmId}`]
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Loading soil data...</h2>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
          <div className="h-4 bg-neutral-200 rounded"></div>
          <div className="h-4 bg-neutral-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (error || !soilHealth) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Soil Health Metrics</h2>
        <div className="text-center text-red-500 py-4">
          Failed to load soil health data. Please try again later.
        </div>
      </div>
    );
  }

  const soil: SoilHealthData = soilHealth;

  // Calculate pH text representation (pH is stored as 62 for 6.2)
  const phValue = soil.phLevel / 10;
  let phStatus = "Neutral";
  
  if (phValue < 6.0) phStatus = "Acidic";
  else if (phValue < 6.5) phStatus = "Slightly Acidic";
  else if (phValue > 7.5) phStatus = "Alkaline";
  else if (phValue > 7.0) phStatus = "Slightly Alkaline";

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
      <h2 className="text-lg font-medium text-neutral-800 mb-4">Soil Health Metrics</h2>
      
      <div className="space-y-3">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-neutral-700">Moisture Level</span>
            <span className="text-sm text-neutral-500">{soil.moistureLevel}%</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div 
              className="bg-secondary h-2 rounded-full" 
              style={{ width: `${soil.moistureLevel}%` }}
            ></div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-neutral-700">Nutrient Content</span>
            <span className="text-sm text-neutral-500">{soil.nutrientContent}%</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div 
              className="bg-accent h-2 rounded-full" 
              style={{ width: `${soil.nutrientContent}%` }}
            ></div>
          </div>
        </div>
        
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-neutral-700">pH Level</span>
            <span className="text-sm text-neutral-500">{phValue} ({phStatus})</span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full" 
              style={{ width: `${(phValue / 14) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-neutral-100">
        <h3 className="text-md font-medium text-neutral-700 mb-3">Recommendations</h3>
        <ul className="space-y-2">
          {soil.moistureLevel < 40 ? (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-error mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">Moisture level is low, increase irrigation</span>
            </li>
          ) : soil.moistureLevel > 80 ? (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">Moisture level is high, reduce irrigation</span>
            </li>
          ) : (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">Moisture level is adequate, maintain current irrigation</span>
            </li>
          )}
          
          {soil.nutrientContent < 50 ? (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">Apply organic compost to improve nutrient content</span>
            </li>
          ) : (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">Nutrient content is good for most crops</span>
            </li>
          )}
          
          {phValue < 5.5 ? (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-error mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">Soil is too acidic, apply lime to raise pH</span>
            </li>
          ) : phValue > 7.5 ? (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">Soil is too alkaline, apply sulfur to lower pH</span>
            </li>
          ) : (
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success mr-2 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm text-neutral-600">pH level is perfect for most vegetable crops</span>
            </li>
          )}
        </ul>
      </div>
      
      <Button variant="outline" className="mt-4 w-full">View Detailed Analysis</Button>
    </Card>
  );
};

export default SoilHealth;
