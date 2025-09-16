import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

// Sample data for the charts
const yieldData = [
  { month: 'Jan', yield: 1200 },
  { month: 'Feb', yield: 1500 },
  { month: 'Mar', yield: 1800 },
  { month: 'Apr', yield: 2000 },
  { month: 'May', yield: 1700 },
  { month: 'Jun', yield: 1400 },
  { month: 'Jul', yield: 1300 },
  { month: 'Aug', yield: 1900 },
  { month: 'Sep', yield: 2100 },
  { month: 'Oct', yield: 2450 },
  { month: 'Nov', yield: 2300 },
  { month: 'Dec', yield: 1900 },
];

const irrigationData = [
  { month: 'Jan', amount: 45 },
  { month: 'Feb', amount: 50 },
  { month: 'Mar', amount: 65 },
  { month: 'Apr', amount: 80 },
  { month: 'May', amount: 90 },
  { month: 'Jun', amount: 70 },
  { month: 'Jul', amount: 60 },
  { month: 'Aug', amount: 65 },
  { month: 'Sep', amount: 55 },
  { month: 'Oct', amount: 50 },
  { month: 'Nov', amount: 45 },
  { month: 'Dec', amount: 40 },
];

const cropDistribution = [
  { name: 'Tomatoes', value: 35 },
  { name: 'Chilies', value: 25 },
  { name: 'Okra', value: 20 },
  { name: 'Rice', value: 15 },
  { name: 'Others', value: 5 },
];

const COLORS = ['#2E7D32', '#1976D2', '#FF8F00', '#E65100', '#616E7C'];

const Reports = () => {
  const [farmId, setFarmId] = useState<number>(1); // Default farm ID
  const [reportPeriod, setReportPeriod] = useState<"monthly" | "quarterly" | "yearly">("monthly");

  const { data: farms, isLoading: farmsLoading } = useQuery({
    queryKey: ['/api/farms'],
  });

  const { data: activityLogs, isLoading: logsLoading } = useQuery({
    queryKey: [`/api/activity-logs/${farmId}?limit=100`]
  });

  useEffect(() => {
    if (farms && Array.isArray(farms) && farms.length > 0) {
      setFarmId(farms[0].id);
    }
  }, [farms]);

  const downloadPDF = () => {
    // In a real implementation, this would generate and download a PDF
    alert("This would download a PDF report in a real implementation");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Farm Reports & Analytics</h1>
        <Button onClick={downloadPDF}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
          Download PDF Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Total Yield</CardTitle>
            <CardDescription>Annual crop production</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">21,550 kg</div>
            <div className="text-sm text-green-600 flex items-center mt-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
              </svg>
              +12.5% from previous year
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Revenue</CardTitle>
            <CardDescription>Total farm income</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹785,000</div>
            <div className="text-sm text-green-600 flex items-center mt-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
              </svg>
              +8.3% from previous year
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Water Usage</CardTitle>
            <CardDescription>Annual water consumption</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12,450 kL</div>
            <div className="text-sm text-red-600 flex items-center mt-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12 13a1 1 0 100 2h5a1 1 0 001-1V9a1 1 0 10-2 0v2.586l-4.293-4.293a1 1 0 00-1.414 0L8 9.586 3.707 5.293a1 1 0 00-1.414 1.414l5 5a1 1 0 001.414 0L11 9.414 14.586 13H12z" clipRule="evenodd" />
              </svg>
              -4.2% from previous year
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="yield" className="mb-6">
        <TabsList className="mb-4">
          <TabsTrigger value="yield">Crop Yield</TabsTrigger>
          <TabsTrigger value="irrigation">Irrigation</TabsTrigger>
          <TabsTrigger value="crops">Crop Distribution</TabsTrigger>
        </TabsList>
        
        <TabsContent value="yield">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Crop Yield Analytics</CardTitle>
                <div className="flex space-x-2">
                  <Button 
                    variant={reportPeriod === "monthly" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setReportPeriod("monthly")}
                  >
                    Monthly
                  </Button>
                  <Button 
                    variant={reportPeriod === "quarterly" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setReportPeriod("quarterly")}
                  >
                    Quarterly
                  </Button>
                  <Button 
                    variant={reportPeriod === "yearly" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => setReportPeriod("yearly")}
                  >
                    Yearly
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={yieldData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="yield" name="Crop Yield (kg)" fill="#2E7D32" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="irrigation">
          <Card>
            <CardHeader>
              <CardTitle>Irrigation Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={irrigationData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="amount" 
                      name="Water Usage (kL)" 
                      stroke="#1976D2" 
                      activeDot={{ r: 8 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="crops">
          <Card>
            <CardHeader>
              <CardTitle>Crop Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={cropDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {cropDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
          <CardDescription>Recent farming activities and system events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="min-w-full divide-y divide-neutral-200">
              <thead className="bg-neutral-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Type</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Description</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Date & Time</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-neutral-200">
                {logsLoading ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-sm text-center text-neutral-500">Loading activity logs...</td>
                  </tr>
                ) : activityLogs && Array.isArray(activityLogs) && activityLogs.length > 0 ? (
                  activityLogs.map((log: any) => (
                    <tr key={log.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          log.type === 'irrigation' 
                            ? 'bg-primary-light/20 text-primary' 
                            : log.type === 'weather_alert' 
                              ? 'bg-secondary-light/20 text-secondary' 
                              : 'bg-accent-light/20 text-accent'
                        }`}>
                          {log.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-700">{log.description}</td>
                      <td className="px-6 py-4 text-sm text-neutral-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-sm text-center text-neutral-500">No activity logs found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
