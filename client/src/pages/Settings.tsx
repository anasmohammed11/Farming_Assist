import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const Settings = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);

  // User settings
  const [displayName, setDisplayName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [location, setLocation] = useState("");
  const [language, setLanguage] = useState("english");

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [cropRecommendations, setCropRecommendations] = useState(true);
  const [irrigationAlerts, setIrrigationAlerts] = useState(true);

  // System settings
  const [temperatureUnit, setTemperatureUnit] = useState("celsius");
  const [dataRefreshRate, setDataRefreshRate] = useState("10");
  const [theme, setTheme] = useState("light");

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['/api/user'],
  });

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setFarmName(user.farmName || "");
      setLocation(user.location || "");
      setLanguage(user.language || "english");
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setLoading(true);
    
    try {
      // In a real implementation, this would update the user profile
      // await apiRequest("PUT", "/api/user", {
      //   displayName,
      //   farmName,
      //   location,
      //   language
      // });
      
      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      });
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({
        title: "Failed to update profile",
        description: "An error occurred while updating your profile.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setLoading(true);
    
    try {
      // In a real implementation, this would update notification settings
      toast({
        title: "Notification settings updated",
        description: "Your notification preferences have been saved.",
      });
    } catch (error) {
      console.error("Error saving notification settings:", error);
      toast({
        title: "Failed to update settings",
        description: "An error occurred while updating your notification settings.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSystemSettings = async () => {
    setLoading(true);
    
    try {
      // In a real implementation, this would update system settings
      toast({
        title: "System settings updated",
        description: "Your system preferences have been saved.",
      });
    } catch (error) {
      console.error("Error saving system settings:", error);
      toast({
        title: "Failed to update settings",
        description: "An error occurred while updating your system settings.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-neutral-800 mb-6">Settings</h1>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
          <div className="h-64 bg-neutral-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-neutral-800 mb-6">Settings</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="help">Help & Support</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>User Profile</CardTitle>
              <CardDescription>
                Manage your personal information and farm details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input 
                  id="displayName" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)} 
                  placeholder="Your name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="farmName">Farm Name</Label>
                <Input 
                  id="farmName" 
                  value={farmName} 
                  onChange={(e) => setFarmName(e.target.value)} 
                  placeholder="Your farm name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input 
                  id="location" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  placeholder="City, State, Country"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="language">Preferred Language</Label>
                <Select
                  value={language}
                  onValueChange={setLanguage}
                >
                  <SelectTrigger id="language">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="tamil">Tamil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter>
              <Button disabled={loading} onClick={handleSaveProfile}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Manage how you receive alerts and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium text-neutral-700">Notification Channels</h3>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="emailNotifications">Email Notifications</Label>
                    <p className="text-sm text-neutral-500">Receive updates via email</p>
                  </div>
                  <Switch
                    id="emailNotifications"
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="smsNotifications">SMS Notifications</Label>
                    <p className="text-sm text-neutral-500">Receive updates via text message</p>
                  </div>
                  <Switch
                    id="smsNotifications"
                    checked={smsNotifications}
                    onCheckedChange={setSmsNotifications}
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-medium text-neutral-700">Alert Types</h3>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="weatherAlerts">Weather Alerts</Label>
                    <p className="text-sm text-neutral-500">Notifications about extreme weather conditions</p>
                  </div>
                  <Switch
                    id="weatherAlerts"
                    checked={weatherAlerts}
                    onCheckedChange={setWeatherAlerts}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="cropRecommendations">Crop Recommendations</Label>
                    <p className="text-sm text-neutral-500">AI-generated crop advice and suggestions</p>
                  </div>
                  <Switch
                    id="cropRecommendations"
                    checked={cropRecommendations}
                    onCheckedChange={setCropRecommendations}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="irrigationAlerts">Irrigation Alerts</Label>
                    <p className="text-sm text-neutral-500">Notifications about watering schedules</p>
                  </div>
                  <Switch
                    id="irrigationAlerts"
                    checked={irrigationAlerts}
                    onCheckedChange={setIrrigationAlerts}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button disabled={loading} onClick={handleSaveNotifications}>
                {loading ? "Saving..." : "Save Preferences"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
              <CardDescription>
                Configure application behavior and display preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="temperatureUnit">Temperature Unit</Label>
                <Select
                  value={temperatureUnit}
                  onValueChange={setTemperatureUnit}
                >
                  <SelectTrigger id="temperatureUnit">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="celsius">Celsius (°C)</SelectItem>
                    <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="dataRefreshRate">Data Refresh Rate (minutes)</Label>
                <Select
                  value={dataRefreshRate}
                  onValueChange={setDataRefreshRate}
                >
                  <SelectTrigger id="dataRefreshRate">
                    <SelectValue placeholder="Select refresh rate" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 minutes</SelectItem>
                    <SelectItem value="10">10 minutes</SelectItem>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="theme">Application Theme</Label>
                <Select
                  value={theme}
                  onValueChange={setTheme}
                >
                  <SelectTrigger id="theme">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System Default</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter>
              <Button disabled={loading} onClick={handleSaveSystemSettings}>
                {loading ? "Saving..." : "Save Settings"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="help">
          <Card>
            <CardHeader>
              <CardTitle>Help & Support</CardTitle>
              <CardDescription>
                Find answers to common questions and get assistance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium text-neutral-700">Frequently Asked Questions</h3>
                
                <div className="space-y-2">
                  <div className="font-medium text-neutral-800">How are crop recommendations generated?</div>
                  <p className="text-sm text-neutral-600">
                    Our AI analyzes your farm's soil data, current weather conditions, historical patterns, and crop characteristics to provide personalized recommendations for optimal yield.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <div className="font-medium text-neutral-800">How accurate is the weather forecast?</div>
                  <p className="text-sm text-neutral-600">
                    We use data from Open-Meteo, which provides high-resolution weather forecasts with accuracy typically within 1-2°C for temperature and reasonable precision for precipitation.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <div className="font-medium text-neutral-800">Can I use this system for multiple farms?</div>
                  <p className="text-sm text-neutral-600">
                    Yes, you can add multiple farms with different locations and characteristics. Each farm will receive its own dedicated recommendations and analytics.
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-medium text-neutral-700">Contact Support</h3>
                
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <div className="flex items-center mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                    <span className="text-neutral-700">support@smartfarm.com</span>
                  </div>
                  
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                    </svg>
                    <span className="text-neutral-700">+91 98765 43210</span>
                  </div>
                </div>
                
                <Button className="w-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                  </svg>
                  Chat with Support
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
