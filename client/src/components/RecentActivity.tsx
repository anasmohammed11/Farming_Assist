import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ActivityLog {
  id: number;
  farmId: number;
  type: string;
  description: string;
  timestamp: string;
}

const ActivityTypeIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'irrigation':
      return (
        <div className="h-10 w-10 rounded-full flex items-center justify-center bg-primary-light/20 text-primary">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        </div>
      );
    case 'weather_alert':
      return (
        <div className="h-10 w-10 rounded-full flex items-center justify-center bg-secondary-light/20 text-secondary">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
      );
    case 'recommendation':
      return (
        <div className="h-10 w-10 rounded-full flex items-center justify-center bg-accent-light/20 text-accent">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V8z" clipRule="evenodd" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="h-10 w-10 rounded-full flex items-center justify-center bg-neutral-200 text-neutral-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 14a6 6 0 110-12 6 6 0 010 12z" clipRule="evenodd" />
          </svg>
        </div>
      );
  }
};

const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);
  
  if (diffMins < 60) {
    return diffMins <= 1 ? 'just now' : `${diffMins} minutes ago`;
  } else if (diffHours < 24) {
    return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
  } else if (diffDays < 2) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
};

const RecentActivity = ({ farmId }: { farmId: number }) => {
  const { data: activityLogs, isLoading, error } = useQuery({
    queryKey: [`/api/activity-logs/${farmId}?limit=5`]
  });

  if (isLoading) {
    return (
      <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-neutral-800">Recent Activity</h2>
        </div>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-start">
              <div className="h-10 w-10 rounded-full bg-neutral-200"></div>
              <div className="ml-3 flex-1">
                <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error || !activityLogs || !Array.isArray(activityLogs) || activityLogs.length === 0) {
    return (
      <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-neutral-800">Recent Activity</h2>
        </div>
        <div className="text-center py-8 text-neutral-500">
          No recent activity to display.
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-neutral-800">Recent Activity</h2>
        <Button variant="link" size="sm">View All</Button>
      </div>
      
      <div className="space-y-4">
        {Array.isArray(activityLogs) && activityLogs.map((activity: ActivityLog) => (
          <div key={activity.id} className="flex items-start">
            <ActivityTypeIcon type={activity.type} />
            <div className="ml-3 flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-medium text-neutral-800">
                    {activity.type === 'irrigation' 
                      ? 'Irrigation System' 
                      : activity.type === 'weather_alert' 
                        ? 'Weather Alert'
                        : 'New Recommendation'}
                  </h3>
                  <p className="text-xs text-neutral-500">{activity.description}</p>
                </div>
                <span className="text-xs text-neutral-500">{formatTimestamp(activity.timestamp)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default RecentActivity;
