import { Switch, Route } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Sidebar from "@/components/Sidebar";
import Chatbot from "@/components/Chatbot";
import Dashboard from "@/pages/Dashboard";
import Weather from "@/pages/Weather";
import CropAdvisor from "@/pages/CropAdvisor";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import { apiRequest } from "./lib/queryClient";
import { useIsMobile } from "./hooks/use-mobile";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/weather" component={Weather} />
      <Route path="/crop-advisor" component={CropAdvisor} />
      <Route path="/reports" component={Reports} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

interface User {
  id: number;
  username: string;
  displayName: string;
  farmName?: string;
  language: string;
  location?: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await apiRequest("GET", "/api/user");
        const userData = await response.json();
        setUser(userData);
      } catch (error) {
        console.error("Failed to fetch user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-neutral-50">
        <div className="text-primary text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen flex flex-col md:flex-row overflow-hidden">
        <Sidebar 
          user={user} 
          isMobile={isMobile}
          isOpen={mobileSidebarOpen} 
          toggleSidebar={toggleMobileSidebar} 
        />
        
        <main className="flex-1 overflow-y-auto bg-neutral-50">
          {isMobile && (
            <div className="p-4 bg-white border-b border-neutral-100 md:hidden">
              <button 
                onClick={toggleMobileSidebar}
                className="text-neutral-500 hover:text-neutral-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
              </button>
            </div>
          )}
          <Router />
        </main>
        
        <Chatbot user={user} />
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
