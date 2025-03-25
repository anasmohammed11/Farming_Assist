import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

// Sample data for the chart
const monthlyData = [
  { month: 'Jan', yield: 1200, rainfall: 48 },
  { month: 'Feb', yield: 1500, rainfall: 52 },
  { month: 'Mar', yield: 1800, rainfall: 65 },
  { month: 'Apr', yield: 2000, rainfall: 70 },
  { month: 'May', yield: 1700, rainfall: 62 },
  { month: 'Jun', yield: 1400, rainfall: 50 },
  { month: 'Jul', yield: 1300, rainfall: 45 },
  { month: 'Aug', yield: 1900, rainfall: 55 },
  { month: 'Sep', yield: 2100, rainfall: 58 },
  { month: 'Oct', yield: 2450, rainfall: 60 },
  { month: 'Nov', yield: 2300, rainfall: 53 },
  { month: 'Dec', yield: 1900, rainfall: 49 },
];

const quarterlyData = [
  { quarter: 'Q1', yield: 4500, rainfall: 165 },
  { quarter: 'Q2', yield: 5100, rainfall: 182 },
  { quarter: 'Q3', yield: 5300, rainfall: 158 },
  { quarter: 'Q4', yield: 6650, rainfall: 162 },
];

const yearlyData = [
  { year: '2018', yield: 16500, rainfall: 650 },
  { year: '2019', yield: 18200, rainfall: 670 },
  { year: '2020', yield: 17800, rainfall: 640 },
  { year: '2021', yield: 19500, rainfall: 660 },
  { year: '2022', yield: 21550, rainfall: 667 },
];

type ChartPeriod = 'monthly' | 'quarterly' | 'yearly';

const PerformanceChart = () => {
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('monthly');
  
  const getChartData = () => {
    switch(chartPeriod) {
      case 'quarterly':
        return {
          data: quarterlyData,
          xKey: 'quarter'
        };
      case 'yearly':
        return {
          data: yearlyData,
          xKey: 'year'
        };
      default:
        return {
          data: monthlyData,
          xKey: 'month'
        };
    }
  };
  
  const { data, xKey } = getChartData();
  
  return (
    <Card className="bg-white rounded-xl shadow-sm border border-neutral-100 p-6 mb-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-medium text-neutral-800">Crop Performance</h2>
        <div className="flex space-x-2">
          <Button 
            variant={chartPeriod === 'monthly' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setChartPeriod('monthly')}
          >
            Monthly
          </Button>
          <Button 
            variant={chartPeriod === 'quarterly' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setChartPeriod('quarterly')}
          >
            Quarterly
          </Button>
          <Button 
            variant={chartPeriod === 'yearly' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setChartPeriod('yearly')}
          >
            Yearly
          </Button>
        </div>
      </div>
      
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="yield"
              stroke="#2E7D32"
              activeDot={{ r: 8 }}
              name="Crop Yield (kg)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="rainfall"
              stroke="#1976D2"
              name="Rainfall (mm)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-neutral-100">
        <div className="p-4 bg-neutral-50 rounded-lg">
          <div className="flex items-center">
            <div className="p-2 bg-primary/20 rounded-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
              </svg>
            </div>
            <div className="ml-3">
              <div className="text-sm text-neutral-500">Total Yield</div>
              <div className="text-lg font-medium text-neutral-800">2,450 kg</div>
            </div>
          </div>
        </div>
        
        <div className="p-4 bg-neutral-50 rounded-lg">
          <div className="flex items-center">
            <div className="p-2 bg-secondary/20 rounded-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-secondary" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <div className="text-sm text-neutral-500">Revenue</div>
              <div className="text-lg font-medium text-neutral-800">₹78,500</div>
            </div>
          </div>
        </div>
        
        <div className="p-4 bg-neutral-50 rounded-lg">
          <div className="flex items-center">
            <div className="p-2 bg-accent/20 rounded-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-accent" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <div className="text-sm text-neutral-500">Efficiency</div>
              <div className="text-lg font-medium text-neutral-800">+12.5%</div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PerformanceChart;
