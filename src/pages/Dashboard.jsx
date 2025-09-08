import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Twitter, Plus, ExternalLink, TrendingUp, ShoppingCart, DollarSign, Eye } from 'lucide-react';
import ProductDiscovery from '../components/ProductDiscovery';
import StorefrontCard from '../components/StorefrontCard';

const Dashboard = () => {
  const { user, xConnected, connectToX } = useAuth();
  const [storefronts, setStorefronts] = useState([]);
  const [showProductDiscovery, setShowProductDiscovery] = useState(false);
  const [stats, setStats] = useState({
    totalSales: 2450,
    totalViews: 12500,
    totalProducts: 18,
    conversionRate: 3.2
  });

  useEffect(() => {
    // Simulate loading storefronts
    setStorefronts([
      {
        id: '1',
        name: 'Tech Reviews Store',
        url: 'tech-reviews-store',
        products: 12,
        views: 8500,
        sales: 1200,
        lastUpdated: '2024-01-15'
      },
      {
        id: '2',
        name: 'Lifestyle Products',
        url: 'lifestyle-products',
        products: 6,
        views: 4000,
        sales: 1250,
        lastUpdated: '2024-01-14'
      }
    ]);
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-4">Please sign in to access your dashboard</h2>
          <Link to="/" className="btn-primary">Go Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Dashboard</h1>
          <p className="text-text-secondary">Manage your storefronts and track performance</p>
        </div>

        {/* X Connection Status */}
        {!xConnected && (
          <div className="card mb-8 border-l-4 border-l-accent">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Twitter className="w-8 h-8 text-primary" />
                <div>
                  <h3 className="text-lg font-semibold text-text-primary">Connect Your X Account</h3>
                  <p className="text-text-secondary">Connect your X account to start discovering products from your posts</p>
                </div>
              </div>
              <button
                onClick={connectToX}
                className="btn-primary flex items-center space-x-2"
              >
                <Twitter className="w-4 h-4" />
                <span>Connect X</span>
              </button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Total Sales</p>
                <p className="text-2xl font-bold text-text-primary">${stats.totalSales}</p>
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
                <p className="text-2xl font-bold text-text-primary">{stats.totalViews.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm font-medium">Products</p>
                <p className="text-2xl font-bold text-text-primary">{stats.totalProducts}</p>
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
                <p className="text-2xl font-bold text-text-primary">{stats.conversionRate}%</p>
              </div>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Storefronts Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-text-primary">Your Storefronts</h2>
            {xConnected && (
              <button
                onClick={() => setShowProductDiscovery(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create Storefront</span>
              </button>
            )}
          </div>

          {storefronts.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No storefronts yet</h3>
              <p className="text-text-secondary mb-6">
                {xConnected 
                  ? 'Create your first storefront by analyzing your X posts'
                  : 'Connect your X account to get started'
                }
              </p>
              {xConnected && (
                <button
                  onClick={() => setShowProductDiscovery(true)}
                  className="btn-primary"
                >
                  Create Your First Storefront
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {storefronts.map((storefront) => (
                <StorefrontCard key={storefront.id} storefront={storefront} />
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card mt-8">
          <h2 className="text-xl font-semibold text-text-primary mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {[
              { type: 'sale', message: 'New sale: MacBook Pro Stand - $89', time: '2 hours ago' },
              { type: 'view', message: 'Your Tech Reviews Store got 45 new views', time: '4 hours ago' },
              { type: 'product', message: 'AI discovered 3 new products from your latest posts', time: '1 day ago' },
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'sale' ? 'bg-green-500' :
                  activity.type === 'view' ? 'bg-blue-500' : 'bg-purple-500'
                }`}></div>
                <div className="flex-1">
                  <p className="text-text-primary">{activity.message}</p>
                  <p className="text-text-secondary text-sm">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Discovery Modal */}
      {showProductDiscovery && (
        <ProductDiscovery
          onClose={() => setShowProductDiscovery(false)}
          onComplete={(storefront) => {
            setStorefronts([...storefronts, storefront]);
            setShowProductDiscovery(false);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;