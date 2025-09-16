import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import LandInputForm from "@/components/LandInputForm";

interface Recommendation {
  id: number;
  farmId: number;
  type: 'crop' | 'irrigation' | 'weather_alert';
  content: string;
  source: string;
  isRead: boolean;
  timestamp: string;
}

interface CropData {
  name: string;
  growthPeriod: string;
  waterNeeds: string;
  soilRequirements: string;
  optimalTemperature: string;
  description: string;
}

const cropDatabase: Record<string, CropData> = {
  "tomatoes": {
    name: "Tomatoes",
    growthPeriod: "60-100 days",
    waterNeeds: "Regular, consistent",
    soilRequirements: "Well-draining, pH 5.8-7.0",
    optimalTemperature: "21-24°C (70-75°F)",
    description: "Tomatoes thrive in warm weather and need at least 6 hours of daily sunlight. They are susceptible to various fungal diseases in high humidity."
  },
  "chilies": {
    name: "Chilies",
    growthPeriod: "60-120 days",
    waterNeeds: "Moderate",
    soilRequirements: "Loamy, pH 6.0-6.8",
    optimalTemperature: "24-32°C (75-90°F)",
    description: "Chilies prefer hot weather and well-draining soil. They can tolerate some drought once established and produce more capsaicin in slightly stressful conditions."
  },
  "okra": {
    name: "Okra",
    growthPeriod: "50-65 days",
    waterNeeds: "Moderate to high",
    soilRequirements: "Rich, well-draining, pH 6.0-7.0",
    optimalTemperature: "24-32°C (75-90°F)",
    description: "Okra thrives in hot weather and is drought-tolerant once established. It's a good crop for regions with hot summers and moderate rainfall."
  },
  "rice": {
    name: "Rice",
    growthPeriod: "105-150 days",
    waterNeeds: "High (flooded fields)",
    soilRequirements: "Clay or clay loam, pH 5.0-6.5",
    optimalTemperature: "20-30°C (68-86°F)",
    description: "Rice is a staple crop in Tamil Nadu, typically grown in flooded paddy fields. It requires consistent water supply throughout most of its growing period."
  },
  "sugarcane": {
    name: "Sugarcane",
    growthPeriod: "10-12 months",
    waterNeeds: "High",
    soilRequirements: "Loamy, well-draining, pH 6.0-7.5",
    optimalTemperature: "27-30°C (80-86°F)",
    description: "Sugarcane is a long-duration crop requiring warm temperatures and adequate moisture. It's sensitive to waterlogging and frost."
  }
};

const CropAdvisor = () => {
  const { toast } = useToast();
  const [farmId, setFarmId] = useState<number>(1); // Default farm ID
  const [selectedCrop, setSelectedCrop] = useState<string>("tomatoes");
  const [activeTab, setActiveTab] = useState("recommendations");

  const { data: farms, isLoading: farmsLoading } = useQuery({
    queryKey: ['/api/farms'],
  });

  const { 
    data: recommendations, 
    isLoading: recommendationsLoading,
    error: recommendationsError 
  } = useQuery({
    queryKey: [`/api/recommendations/${farmId}`]
  });

  const { 
    data: weather, 
    isLoading: weatherLoading 
  } = useQuery({
    queryKey: [`/api/weather/${farmId}`]
  });

  const { 
    data: soilHealth, 
    isLoading: soilLoading 
  } = useQuery({
    queryKey: [`/api/soil-health/${farmId}`]
  });

  useEffect(() => {
    if (farms && Array.isArray(farms) && farms.length > 0) {
      setFarmId(farms[0].id);
    }
  }, [farms]);

  const generateRecommendations = async () => {
    try {
      toast({
        title: "Generating recommendations...",
        description: "Please wait while we analyze your farm data",
      });

      await apiRequest("POST", `/api/generate-recommendations/${farmId}`);
      
      // Invalidate the recommendations query to refresh the data
      queryClient.invalidateQueries({ queryKey: [`/api/recommendations/${farmId}`] });
      
      toast({
        title: "Recommendations generated",
        description: "New AI recommendations are now available",
      });
    } catch (error) {
      console.error('Error generating recommendations:', error);
      toast({
        title: "Failed to generate recommendations",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  };

  const getCropRecommendations = () => {
    if (!recommendations || !Array.isArray(recommendations)) return null;
    return recommendations.filter((rec: Recommendation) => rec.type === 'crop')[0];
  };

  const getIrrigationRecommendations = () => {
    if (!recommendations || !Array.isArray(recommendations)) return null;
    return recommendations.filter((rec: Recommendation) => rec.type === 'irrigation')[0];
  };

  const getWeatherAlerts = () => {
    if (!recommendations || !Array.isArray(recommendations)) return null;
    return recommendations.filter((rec: Recommendation) => rec.type === 'weather_alert')[0];
  };

  const isLoading = farmsLoading || recommendationsLoading || weatherLoading || soilLoading;

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-neutral-800 mb-6">Crop Advisor</h1>
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-neutral-200 rounded w-1/4"></div>
          <div className="h-64 bg-neutral-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  const cropRec = getCropRecommendations();
  const irrigationRec = getIrrigationRecommendations();
  const weatherAlert = getWeatherAlerts();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-neutral-800 mb-6">Crop Advisor</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
          <TabsTrigger value="land-input">Land Input</TabsTrigger>
          <TabsTrigger value="crops">Crop Database</TabsTrigger>
          <TabsTrigger value="planner">Seasonal Planner</TabsTrigger>
        </TabsList>
        
        <TabsContent value="recommendations">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>AI-Powered Crop Recommendations</CardTitle>
                <CardDescription>
                  Personalized recommendations based on your current weather and soil conditions
                </CardDescription>
                <div className="mt-2">
                  <Button onClick={generateRecommendations}>
                    Generate New Recommendations
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {cropRec && (
                    <div className="p-4 bg-primary-light/10 rounded-lg border border-primary-light/30">
                      <div className="flex items-start">
                        <div className="p-2 bg-primary rounded-md text-white mt-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M11 28a1 1 0 01-.8-.4 1 1 0 01-.2-1l2-7-6-6a1 1 0 01.6-1.8h7l2-6.8a1.3 1.3 0 012.4 0l2 7h7a1 1 0 01.6 1.8l-6 6 2 7c.2.6-.4 1.4-1 1.2l-6-3-6 3a1 1 0 01-.6 0z" />
                          </svg>
                        </div>
                        <div className="ml-4 flex-1">
                          <h3 className="text-md font-medium text-neutral-800">Crop Recommendation</h3>
                          <p className="mt-1 text-sm text-neutral-600">{cropRec.content}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {irrigationRec && (
                    <div className="p-4 bg-secondary-light/10 rounded-lg border border-secondary-light/30">
                      <div className="flex items-start">
                        <div className="p-2 bg-secondary rounded-md text-white mt-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13 7H7v6h6V7z" />
                            <path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1V9H2a1 1 0 010-2h1V5a2 2 0 012-2h2V2zM5 5h10v10H5V5z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-4 flex-1">
                          <h3 className="text-md font-medium text-neutral-800">Irrigation Schedule</h3>
                          <p className="mt-1 text-sm text-neutral-600">{irrigationRec.content}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {weatherAlert && (
                    <div className="p-4 bg-accent-light/10 rounded-lg border border-accent-light/30">
                      <div className="flex items-start">
                        <div className="p-2 bg-accent rounded-md text-white mt-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-4 flex-1">
                          <h3 className="text-md font-medium text-neutral-800">Weather Alert</h3>
                          <p className="mt-1 text-sm text-neutral-600">{weatherAlert.content}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {!cropRec && !irrigationRec && !weatherAlert && (
                    <div className="text-center py-8">
                      <p className="text-neutral-600 mb-4">No recommendations available. Generate new ones?</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="land-input">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <LandInputForm farmId={farmId} />
            </div>
            <div className="md:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Why Input Land Data?</CardTitle>
                  <CardDescription>
                    How manual input improves recommendations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium text-neutral-700 mb-2">Better Crop Recommendations</h3>
                      <p className="text-sm text-neutral-600">
                        By providing detailed information about your soil type, moisture levels, and pH, our AI can suggest crops that are specifically suited to your land conditions.
                      </p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-neutral-700 mb-2">Personalized Irrigation Schedule</h3>
                      <p className="text-sm text-neutral-600">
                        Different soil types retain water differently. Manual input helps create watering schedules optimized for your specific land conditions.
                      </p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-neutral-700 mb-2">Targeted Solutions</h3>
                      <p className="text-sm text-neutral-600">
                        If your land has particular challenges like high acidity or poor drainage, the AI can suggest appropriate amendments and management practices.
                      </p>
                    </div>
                    
                    <div className="p-3 bg-info/10 rounded-lg text-info border border-info/30 text-sm">
                      <div className="flex items-start">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>
                          After submitting your land information, view the AI Recommendations tab to see your new personalized recommendations.
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="crops">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle>Crop Selection</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.keys(cropDatabase).map((cropKey) => (
                    <div 
                      key={cropKey}
                      className={`p-3 rounded-md cursor-pointer ${selectedCrop === cropKey ? 'bg-primary text-white' : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-800'}`}
                      onClick={() => setSelectedCrop(cropKey)}
                    >
                      {cropDatabase[cropKey].name}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card className="md:col-span-3">
              <CardHeader>
                <CardTitle>{cropDatabase[selectedCrop].name}</CardTitle>
                <CardDescription>
                  Growing information and requirements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-neutral-700 mb-2">Description</h3>
                    <p className="text-neutral-600 mb-4">{cropDatabase[selectedCrop].description}</p>
                    
                    <h3 className="font-medium text-neutral-700 mb-2">Growth Period</h3>
                    <p className="text-neutral-600 mb-4">{cropDatabase[selectedCrop].growthPeriod}</p>
                    
                    <h3 className="font-medium text-neutral-700 mb-2">Optimal Temperature</h3>
                    <p className="text-neutral-600">{cropDatabase[selectedCrop].optimalTemperature}</p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-neutral-700 mb-2">Water Requirements</h3>
                    <p className="text-neutral-600 mb-4">{cropDatabase[selectedCrop].waterNeeds}</p>
                    
                    <h3 className="font-medium text-neutral-700 mb-2">Soil Requirements</h3>
                    <p className="text-neutral-600 mb-4">{cropDatabase[selectedCrop].soilRequirements}</p>
                    
                    <h3 className="font-medium text-neutral-700 mb-2">Current Suitability</h3>
                    <div className={`mt-2 p-3 rounded-lg ${
                      (weather as any)?.temperature && 
                      (
                        (selectedCrop === 'tomatoes' && (weather as any).temperature >= 21 && (weather as any).temperature <= 24) ||
                        (selectedCrop === 'chilies' && (weather as any).temperature >= 24 && (weather as any).temperature <= 32) ||
                        (selectedCrop === 'okra' && (weather as any).temperature >= 24 && (weather as any).temperature <= 32) ||
                        (selectedCrop === 'rice' && (weather as any).temperature >= 20 && (weather as any).temperature <= 30) ||
                        (selectedCrop === 'sugarcane' && (weather as any).temperature >= 27 && (weather as any).temperature <= 30)
                      ) 
                      ? 'bg-success/20 text-success' 
                      : 'bg-warning/20 text-warning'
                    }`}>
                      {(weather as any)?.temperature && 
                      (
                        (selectedCrop === 'tomatoes' && (weather as any).temperature >= 21 && (weather as any).temperature <= 24) ||
                        (selectedCrop === 'chilies' && (weather as any).temperature >= 24 && (weather as any).temperature <= 32) ||
                        (selectedCrop === 'okra' && (weather as any).temperature >= 24 && (weather as any).temperature <= 32) ||
                        (selectedCrop === 'rice' && (weather as any).temperature >= 20 && (weather as any).temperature <= 30) ||
                        (selectedCrop === 'sugarcane' && (weather as any).temperature >= 27 && (weather as any).temperature <= 30)
                      ) 
                      ? 'Current weather conditions are optimal for this crop.' 
                      : 'Current weather conditions are not ideal for this crop.'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="planner">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Seasonal Crop Calendar</CardTitle>
                <CardDescription>
                  Recommended planting times for Tamil Nadu region
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
                    <h3 className="font-medium text-neutral-700 mb-1">January - March (Dry Season)</h3>
                    <p className="text-sm text-neutral-600">Recommended crops: Tomatoes, Chilies, Beans, Eggplant</p>
                  </div>
                  
                  <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
                    <h3 className="font-medium text-neutral-700 mb-1">April - June (Summer)</h3>
                    <p className="text-sm text-neutral-600">Recommended crops: Okra, Amaranth, Cluster Beans, Heat-resistant varieties</p>
                  </div>
                  
                  <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
                    <h3 className="font-medium text-neutral-700 mb-1">July - September (Monsoon)</h3>
                    <p className="text-sm text-neutral-600">Recommended crops: Rice, Millets, Maize, Pulses</p>
                  </div>
                  
                  <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
                    <h3 className="font-medium text-neutral-700 mb-1">October - December (Northeast Monsoon)</h3>
                    <p className="text-sm text-neutral-600">Recommended crops: Rice, Vegetables, Pulses, Oilseeds</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Crop Rotation Benefits</CardTitle>
                <CardDescription>
                  Improve soil health and reduce pest problems
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-neutral-700 mb-2">Why Rotate Crops?</h3>
                    <ul className="list-disc pl-5 text-sm text-neutral-600 space-y-1">
                      <li>Prevents soil nutrient depletion</li>
                      <li>Reduces buildup of crop-specific pests and diseases</li>
                      <li>Improves soil structure and health</li>
                      <li>Helps control weeds</li>
                      <li>Reduces dependency on synthetic fertilizers</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-neutral-700 mb-2">Recommended Rotation Sequence</h3>
                    <ol className="list-decimal pl-5 text-sm text-neutral-600 space-y-1">
                      <li><strong>Legumes</strong> (beans, peas) - add nitrogen to soil</li>
                      <li><strong>Heavy Feeders</strong> (tomatoes, chilies, okra) - use the nitrogen</li>
                      <li><strong>Light Feeders</strong> (root vegetables, herbs) - require less nutrients</li>
                      <li><strong>Green Manure</strong> (cover crops) - rebuild soil structure</li>
                    </ol>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CropAdvisor;
