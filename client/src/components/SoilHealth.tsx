import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { getSoilAnalysis } from "@/lib/anthropic";
import { Loader2, CheckCircle, AlertCircle, AlertTriangle } from "lucide-react";

interface SoilHealthData {
  id: number;
  farmId: number;
  moistureLevel: number;
  nutrientContent: number;
  phLevel: number;
  timestamp: string;
}

interface SoilAnalysisResult {
  analysis: string;
  timestamp: string;
}

const SoilHealth = ({ farmId }: { farmId: number }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [analysis, setAnalysis] = useState<SoilAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: soilHealth, isLoading, error: queryError } = useQuery({
    queryKey: [`/api/soil-health/${farmId}`]
  });

  const handleAnalyzeClick = async () => {
    setIsDialogOpen(true);
    
    if (!analysis && !isAnalyzing) {
      try {
        setIsAnalyzing(true);
        setError(null);

        // Determine soil type based on parameters
        const phValue = soil.phLevel / 10;
        let soilType = "Clay Loam"; // Default soil type
        
        if (soil.moistureLevel > 75) {
          soilType = "Clay";
        } else if (soil.moistureLevel < 40) {
          soilType = "Sandy";
        } else if (soil.nutrientContent > 70) {
          soilType = "Rich Loam";
        }
        
        // Get advanced soil analysis with Claude AI
        const result = await getSoilAnalysis({
          soilType,
          moistureLevel: soil.moistureLevel,
          phLevel: phValue,
          nutrientContent: soil.nutrientContent
        }, farmId);
        
        setAnalysis(result);
      } catch (err) {
        console.error("Error analyzing soil:", err);
        setError("Failed to generate soil analysis. Please try again later.");
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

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

  if (queryError || !soilHealth) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
        <h2 className="text-lg font-medium text-neutral-800 mb-4">Soil Health Metrics</h2>
        <div className="text-center text-red-500 py-4">
          Failed to load soil health data. Please try again later.
        </div>
      </div>
    );
  }

  const soil: SoilHealthData = soilHealth as SoilHealthData;

  // Calculate pH text representation (pH is stored as 62 for 6.2)
  const phValue = soil.phLevel / 10;
  let phStatus = "Neutral";
  
  if (phValue < 6.0) phStatus = "Acidic";
  else if (phValue < 6.5) phStatus = "Slightly Acidic";
  else if (phValue > 7.5) phStatus = "Alkaline";
  else if (phValue > 7.0) phStatus = "Slightly Alkaline";

  return (
    <>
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
          <h3 className="text-md font-medium text-neutral-700 mb-3">Quick Recommendations</h3>
          <ul className="space-y-2">
            {soil.moistureLevel < 40 ? (
              <li className="flex items-start">
                <AlertCircle className="h-5 w-5 text-error mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">Moisture level is low, increase irrigation</span>
              </li>
            ) : soil.moistureLevel > 80 ? (
              <li className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-warning mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">Moisture level is high, reduce irrigation</span>
              </li>
            ) : (
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-success mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">Moisture level is adequate, maintain current irrigation</span>
              </li>
            )}
            
            {soil.nutrientContent < 50 ? (
              <li className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-warning mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">Apply organic compost to improve nutrient content</span>
              </li>
            ) : (
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-success mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">Nutrient content is good for most crops</span>
              </li>
            )}
            
            {phValue < 5.5 ? (
              <li className="flex items-start">
                <AlertCircle className="h-5 w-5 text-error mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">Soil is too acidic, apply lime to raise pH</span>
              </li>
            ) : phValue > 7.5 ? (
              <li className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-warning mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">Soil is too alkaline, apply sulfur to lower pH</span>
              </li>
            ) : (
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-success mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-600">pH level is perfect for most vegetable crops</span>
              </li>
            )}
          </ul>
        </div>
        
        <Button 
          variant="outline" 
          className="mt-4 w-full"
          onClick={handleAnalyzeClick}
        >
          Get Expert Claude AI Analysis
        </Button>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Advanced Soil Analysis (Claude AI)</DialogTitle>
          </DialogHeader>
          
          {isAnalyzing && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
              <p className="text-neutral-600">Analyzing soil health with Claude AI...</p>
              <p className="text-neutral-500 text-sm mt-2">This may take a moment</p>
            </div>
          )}
          
          {error && (
            <div className="bg-error/10 p-4 rounded-md text-error">
              <p className="font-medium">Analysis Error</p>
              <p className="text-sm mt-1">{error}</p>
              <p className="text-sm mt-2">Please try again or check if ANTHROPIC_API_KEY is configured properly.</p>
            </div>
          )}
          
          {analysis && !isAnalyzing && (
            <div className="mt-2 text-neutral-800">
              <div className="bg-neutral-50 p-4 rounded-md mb-4">
                <h3 className="font-medium text-neutral-700 mb-2">Soil Parameters</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-neutral-500">Moisture Level:</p>
                    <p className="font-medium">{soil.moistureLevel}%</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Nutrient Content:</p>
                    <p className="font-medium">{soil.nutrientContent}%</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">pH Level:</p>
                    <p className="font-medium">{phValue} ({phStatus})</p>
                  </div>
                  <div>
                    <p className="text-neutral-500">Analyzed On:</p>
                    <p className="font-medium">{new Date(analysis.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              </div>
              
              <div className="prose prose-neutral max-w-none">
                {analysis.analysis.split('\n').map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}
          
          <DialogFooter className="mt-4">
            <Button onClick={() => setIsDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SoilHealth;
