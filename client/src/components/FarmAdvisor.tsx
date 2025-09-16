import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Recommendation {
  id: number;
  farmId: number;
  type: 'crop' | 'irrigation' | 'weather_alert';
  content: string;
  source: string;
  isRead: boolean;
  timestamp: string;
}

const FarmAdvisor = ({ farmId }: { farmId: number }) => {
  const { toast } = useToast();
  
  const { 
    data: recommendations, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: [`/api/recommendations/${farmId}`]
  });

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

  if (isLoading) {
    return (
      <div className="mb-8">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Loading recommendations...</h2>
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

  const cropRec = getCropRecommendations();
  const irrigationRec = getIrrigationRecommendations();
  const weatherAlert = getWeatherAlerts();

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 md:col-span-2">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-lg font-medium text-neutral-800">AI-Powered Farming Recommendations</h2>
        <span className="text-xs bg-primary-light/20 text-primary-dark px-2 py-1 rounded-full font-medium">
          Updated {new Date().toLocaleDateString()}
        </span>
      </div>
      
      <div className="space-y-4">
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
      
      <Button className="mt-4 w-full" onClick={generateRecommendations}>
        {Array.isArray(recommendations) && recommendations.length > 0 ? "Update Recommendations" : "Generate Recommendations"}
      </Button>
    </Card>
  );
};

export default FarmAdvisor;
