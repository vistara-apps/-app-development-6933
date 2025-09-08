import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { TrendingUp, DollarSign, Eye, ShoppingCart, Calendar } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState('7d');
  const [metrics, setMetrics] = useState({
    totalRevenue: 3450,
    totalViews: 18200,
    totalSales: 127,
    conversionRate: 2.8,
    revenueChange: 12.5,
    viewsChange: 8.3,
    salesChange: 15.2,
    conversionChange: -2.1
  });

  const [salesData, setSalesData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Sales',
        data: [120, 190, 300, 500, 200, 300, 450],
        borderColor: 'hsl(170, 60%, 45%)',
        backgroundColor: 'hsla(170, 60%, 45%, 0.1)',
        tension: 0.4,
      }
    ]
  });

  const [trafficData, setTrafficData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Views',
        data: [1200, 1900, 3000, 5000, 2000, 3000, 4500],
        backgroundColor: 'hsl(220, 85%, 35%)',
      }
    ]
  });

  const [topProducts, setTopProducts] = useState([
    { name: 'Wireless Charging Stand', sales: 45, revenue: 2249.55 },
    { name: 'Tech Setup Consultation', sales: 22, revenue: 2199.78 },
    { name: 'Blue Light Glasses', sales: 38, revenue: 1519.62 },
    { name: 'Productivity Planner', sales: 52, revenue: 1299.48 }
  ]);

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
      },
      y: {
        grid: {
          color: 'hsl(220, 10%, 90%)',
        },
      },
    },
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-4">Please sign in to view analytics</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">Analytics</h1>
            <p className="text-text-secondary">Track your storefront performance and insights</p>
          </div>
          <div className="flex items-center space-x-2 mt-4 sm:mt-0">
            <Calendar className="w-4 h-4 text-text-secondary" />
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="input text-sm"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Total Revenue</p>
                <p className="text-2xl font-bold text-text-primary">${metrics.totalRevenue}</p>
                <p className={`text-sm ${metrics.revenueChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.revenueChange >= 0 ? '+' : ''}{metrics.revenueChange}% vs last period
                </p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Total Views</p>
                <p className="text-2xl font-bold text-text-primary">{metrics.totalViews.toLocaleString()}</p>
                <p className={`text-sm ${metrics.viewsChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.viewsChange >= 0 ? '+' : ''}{metrics.viewsChange}% vs last period
                </p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Total Sales</p>
                <p className="text-2xl font-bold text-text-primary">{metrics.totalSales}</p>
                <p className={`text-sm ${metrics.salesChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.salesChange >= 0 ? '+' : ''}{metrics.salesChange}% vs last period
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Conversion Rate</p>
                <p className="text-2xl font-bold text-text-primary">{metrics.conversionRate}%</p>
                <p className={`text-sm ${metrics.conversionChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.conversionChange >= 0 ? '+' : ''}{metrics.conversionChange}% vs last period
                </p>
              </div>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold text-text-primary mb-6">Sales Over Time</h3>
            <Line data={salesData} options={chartOptions} />
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-text-primary mb-6">Traffic Overview</h3>
            <Bar data={trafficData} options={chartOptions} />
          </div>
        </div>

        {/* Top Products */}
        <div className="card">
          <h3 className="text-lg font-semibold text-text-primary mb-6">Top Performing Products</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left text-text-secondary font-medium py-3">Product</th>
                  <th className="text-right text-text-secondary font-medium py-3">Sales</th>
                  <th className="text-right text-text-secondary font-medium py-3">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4">
                      <div className="font-medium text-text-primary">{product.name}</div>
                    </td>
                    <td className="text-right py-4 text-text-primary">{product.sales}</td>
                    <td className="text-right py-4 font-semibold text-text-primary">
                      ${product.revenue.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;