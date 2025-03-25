import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

interface LandInputFormProps {
  farmId: number;
}

export default function LandInputForm({ farmId }: LandInputFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  // Land parameters
  const [soilType, setSoilType] = useState<string>("clay");
  const [moistureLevel, setMoistureLevel] = useState<number>(50);
  const [phLevel, setPhLevel] = useState<number>(7);
  const [cropType, setCropType] = useState<string>("");
  const [landSize, setLandSize] = useState<string>("");
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Update soil health data
      await apiRequest("POST", "/api/soil-health", {
        farmId,
        moistureLevel,
        phLevel,
        nutrientContent: 60, // Default value, can be adjusted later
      });
      
      // Update farm details
      await apiRequest("PATCH", `/api/farms/${farmId}`, {
        soilType,
        size: landSize,
        crops: cropType ? [cropType] : undefined
      });
      
      // Generate new recommendations based on updated data
      const result = await apiRequest("POST", "/api/generate-recommendations", {
        farmId,
        manualInput: true,
        soilType,
        moistureLevel,
        phLevel,
        cropType,
        landSize
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/soil-health'] });
      queryClient.invalidateQueries({ queryKey: ['/api/farms'] });
      queryClient.invalidateQueries({ queryKey: ['/api/recommendations'] });
      
      toast({
        title: "Land data submitted",
        description: "Your farm information has been updated and new recommendations are being generated.",
      });
    } catch (error) {
      console.error("Error submitting land data:", error);
      toast({
        title: "Error submitting data",
        description: "There was a problem updating your farm information.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Manual Land Input</CardTitle>
        <CardDescription>
          Provide details about your land to get tailored crop recommendations
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="soilType">Soil Type</Label>
            <Select value={soilType} onValueChange={setSoilType}>
              <SelectTrigger id="soilType">
                <SelectValue placeholder="Select soil type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="clay">Clay Soil</SelectItem>
                <SelectItem value="sandy">Sandy Soil</SelectItem>
                <SelectItem value="loamy">Loamy Soil</SelectItem>
                <SelectItem value="silty">Silty Soil</SelectItem>
                <SelectItem value="peaty">Peaty Soil</SelectItem>
                <SelectItem value="chalky">Chalky Soil</SelectItem>
                <SelectItem value="red">Red Soil</SelectItem>
                <SelectItem value="black">Black Soil</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="moistureLevel">Moisture Level</Label>
              <span className="text-sm text-neutral-500">{moistureLevel}%</span>
            </div>
            <Slider
              id="moistureLevel"
              max={100}
              step={1}
              value={[moistureLevel]}
              onValueChange={(values) => setMoistureLevel(values[0])}
            />
            <div className="flex justify-between text-xs text-neutral-500">
              <span>Dry</span>
              <span>Moist</span>
              <span>Wet</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="phLevel">pH Level</Label>
              <span className="text-sm text-neutral-500">{phLevel.toFixed(1)}</span>
            </div>
            <Slider
              id="phLevel"
              min={3.5}
              max={10.5}
              step={0.1}
              value={[phLevel]}
              onValueChange={(values) => setPhLevel(values[0])}
            />
            <div className="flex justify-between text-xs text-neutral-500">
              <span>Acidic (3.5)</span>
              <span>Neutral (7.0)</span>
              <span>Alkaline (10.5)</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="cropType">Current/Desired Crop (optional)</Label>
            <Input 
              id="cropType" 
              value={cropType} 
              onChange={(e) => setCropType(e.target.value)} 
              placeholder="e.g., Rice, Wheat, Cotton"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="landSize">Land Size (optional)</Label>
            <Input 
              id="landSize" 
              value={landSize} 
              onChange={(e) => setLandSize(e.target.value)} 
              placeholder="e.g., 5 acres, 2 hectares"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit and Generate Recommendations"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}