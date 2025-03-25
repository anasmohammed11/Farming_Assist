import { Link, useLocation } from "wouter";
import { useState } from "react";

interface SidebarProps {
  user: {
    id: number;
    username: string;
    displayName: string;
    farmName?: string;
    language: string;
    location?: string;
  } | null;
  isMobile: boolean;
  isOpen: boolean;
  toggleSidebar: () => void;
}

const Sidebar = ({ user, isMobile, isOpen, toggleSidebar }: SidebarProps) => {
  const [location] = useLocation();
  const [language, setLanguage] = useState(user?.language || "english");

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    // In a real app, this would update the user's language preference in the backend
  };

  const navItems = [
    {
      path: "/",
      label: "Dashboard",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
        </svg>
      )
    },
    {
      path: "/weather",
      label: "Weather",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
        </svg>
      )
    },
    {
      path: "/crop-advisor",
      label: "Crop Advisor",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
        </svg>
      )
    },
    {
      path: "/reports",
      label: "Reports",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5 4a3 3 0 00-3 3v6a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H5zm-1 9v-1h5v2H5a1 1 0 01-1-1zm7 1h4a1 1 0 001-1v-1h-5v2zm0-4h5V8h-5v2zM9 8H4v2h5V8z" clipRule="evenodd" />
        </svg>
      )
    },
    {
      path: "/settings",
      label: "Settings",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
        </svg>
      )
    }
  ];

  // Hide sidebar on mobile if not open
  if (isMobile && !isOpen) {
    return null;
  }

  return (
    <aside className={`bg-white border-r border-neutral-100 ${isMobile ? 'absolute z-20 h-full w-64' : 'md:w-64 w-full md:h-full h-auto'} shadow-sm z-10`}>
      <div className="p-4 border-b border-neutral-100 flex items-center justify-between md:justify-start">
        <div className="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.5 17a4.5 4.5 0 01-1.44-8.765 4.5 4.5 0 018.302-3.046 3.5 3.5 0 014.504 4.272A4 4 0 0115 17H5.5zm3.75-2.75a.75.75 0 001.5 0V9.66l1.95 2.1a.75.75 0 101.1-1.02l-3.25-3.5a.75.75 0 00-1.1 0l-3.25 3.5a.75.75 0 101.1 1.02l1.95-2.1v4.59z" clipRule="evenodd" />
          </svg>
          <h1 className="ml-2 text-xl font-bold text-neutral-800">SmartFarm</h1>
        </div>
        {isMobile && (
          <button 
            onClick={toggleSidebar} 
            className="text-neutral-500 hover:text-neutral-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <nav className="p-4">
        <div className="space-y-1">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              onClick={() => isMobile && toggleSidebar()}
            >
              <a className={`flex items-center px-3 py-2 rounded-md ${location === item.path ? 'bg-primary text-white' : 'text-neutral-700 hover:bg-neutral-100'}`}>
                {item.icon}
                {item.label}
              </a>
            </Link>
          ))}
        </div>
      </nav>

      <div className="p-4 pt-0">
        <div className="mt-8">
          <div className="bg-neutral-50 rounded-lg p-3 border border-neutral-100">
            <div className="flex items-center">
              <div className="bg-primary-light rounded-full p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-neutral-700">Need help?</h3>
                <p className="text-xs text-neutral-500">Ask our AI Assistant</p>
              </div>
            </div>
          </div>
        </div>

        {user && (
          <div className="border-t border-neutral-100 mt-8 pt-4">
            <div className="flex items-center">
              <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center border-2 border-primary">
                {user.displayName.charAt(0)}
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-neutral-700">{user.displayName}</p>
                <p className="text-xs text-neutral-500">{user.farmName}</p>
              </div>
              <div className="dropdown">
                <button className="text-neutral-400 hover:text-neutral-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 flex">
          <button 
            className={`flex items-center justify-center w-1/2 rounded-md p-2 text-xs ${language === 'english' ? 'bg-primary text-white' : 'text-neutral-700 hover:bg-neutral-100'}`}
            onClick={() => handleLanguageChange('english')}
          >
            <span className="mr-1">🇬🇧</span> English
          </button>
          <button 
            className={`flex items-center justify-center w-1/2 rounded-md p-2 text-xs ${language === 'tamil' ? 'bg-primary text-white' : 'text-neutral-700 hover:bg-neutral-100'}`}
            onClick={() => handleLanguageChange('tamil')}
          >
            <span className="mr-1">🇮🇳</span> தமிழ்
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
