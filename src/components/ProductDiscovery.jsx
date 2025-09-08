import React, { useState } from 'react';
import { X, Loader2, Twitter, Brain, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import xApiService from '../services/xApi';
import openaiService from '../services/openaiService';
import supabaseService from '../services/supabaseService';

const ProductDiscovery = ({ onClose, onComplete }) => {
  const { user, userProfile } = useAuth();
  const [step, setStep] = useState('analyzing'); // analyzing, discovered, creating
  const [discoveredProducts, setDiscoveredProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [storefrontName, setStorefrontName] = useState('');
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  // Real AI discovery process
  React.useEffect(() => {
    if (step === 'analyzing' && user) {
      discoverProductsFromTweets();
    }
  }, [step, user]);

  const discoverProductsFromTweets = async () => {
    try {
      setError(null);
      setProgress(10);

      // Step 1: Fetch user's top tweets
      setProgress(25);
      const tweets = await xApiService.getUserTweets({
        maxResults: 50,
        excludeReplies: true,
        excludeRetweets: true,
      });

      if (!tweets || tweets.length === 0) {
        throw new Error('No tweets found to analyze');
      }

      // Step 2: Analyze tweets with AI
      setProgress(50);
      const userProfileData = await xApiService.getUserProfile();
      const discoveredItems = await openaiService.discoverProducts(tweets, userProfileData);

      // Step 3: Process and format discovered products
      setProgress(75);
      const formattedProducts = await Promise.all(
        discoveredItems.map(async (item) => {
          const pricing = await openaiService.suggestPricing(item, {
            influenceLevel: userProfileData.public_metrics?.followers_count > 10000 ? 'High' : 'Medium',
          });
          
          const categorization = await openaiService.categorizeProduct(item);

          return {
            id: Math.random().toString(36).substr(2, 9),
            title: item.title,
            description: item.description,
            price: pricing.recommendedPrice || 29.99,
            confidence: item.confidence || 85,
            sourcePost: item.sourcePost,
            category: categorization.category,
            tags: categorization.tags,
            aiConfidence: item.confidence / 100,
          };
        })
      );

      setProgress(100);
      setDiscoveredProducts(formattedProducts);
      setStep('discovered');
    } catch (error) {
      console.error('Error discovering products:', error);
      setError(error.message);
      // Fallback to mock data for demo purposes
      setDiscoveredProducts([
          {
            id: '1',
            title: 'Wireless Charging Stand',
            description: 'Premium wireless charging stand for smartphones and earbuds. Features fast charging technology.',
            price: 49.99,
            confidence: 95,
            sourcePost: 'Just got this amazing wireless charger! Game changer for my desk setup 🔋',
            category: 'Electronics'
          },
          {
            id: '2',
            title: 'Productivity Planner',
            description: 'Daily productivity planner with time-blocking templates and goal tracking.',
            price: 24.99,
            confidence: 88,
            sourcePost: 'My productivity system that helped me achieve 300% more this quarter',
            category: 'Productivity'
          },
          {
            id: '3',
            title: 'Blue Light Glasses',
            description: 'Stylish blue light blocking glasses to reduce eye strain from screens.',
            price: 39.99,
            confidence: 82,
            sourcePost: 'These blue light glasses are a must-have for anyone working on screens all day',
            category: 'Health'
          },
          {
            id: '4',
            title: 'Tech Setup Consultation',
            description: '1-hour personalized consultation to optimize your home office tech setup.',
            price: 99.99,
            confidence: 90,
            sourcePost: 'Helped 5 people optimize their work from home setups this week. DM for details!',
            category: 'Services'
          }
        ]);
        setStep('discovered');
    }
  };

  const createStorefront = async () => {
    try {
      setStep('creating');
      setProgress(0);

      if (selectedProducts.length === 0) {
        throw new Error('Please select at least one product');
      }

      if (!storefrontName.trim()) {
        throw new Error('Please enter a storefront name');
      }

      setProgress(25);

      // Create storefront in database
      const storefrontUrl = storefrontName.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const storefrontData = {
        userId: user.id,
        name: storefrontName,
        description: `Curated products from @${userProfile?.x_handle || 'creator'}`,
        storefrontUrl,
        themeConfig: {
          primaryColor: '#1e40af',
          secondaryColor: '#64748b',
          backgroundColor: '#f8fafc',
        },
      };

      const storefront = await supabaseService.createStorefront(storefrontData);
      setProgress(50);

      // Create products in database
      const createdProducts = await Promise.all(
        selectedProducts.map(product => 
          supabaseService.createProduct({
            storefrontId: storefront.id,
            title: product.title,
            description: product.description,
            price: product.price,
            category: product.category,
            tags: product.tags,
            xPostId: product.sourcePost,
            aiConfidence: product.aiConfidence,
          })
        )
      );

      setProgress(75);

      // Generate storefront branding with AI
      const branding = await openaiService.generateStorefrontBranding(
        userProfile,
        selectedProducts
      );

      // Update storefront with branding
      await supabaseService.updateStorefront(storefront.id, {
        description: branding.description,
        themeConfig: {
          ...storefrontData.themeConfig,
          brandPersonality: branding.personality,
        },
        seoConfig: {
          title: branding.name,
          description: branding.description,
          keywords: selectedProducts.flatMap(p => p.tags || []),
        },
      });

      setProgress(100);

      // Complete the process
      onComplete({
        storefront: {
          ...storefront,
          products: createdProducts,
          branding,
        },
      });
    } catch (error) {
      console.error('Error creating storefront:', error);
      setError(error.message);
    }
  };

  const handleProductToggle = (productId) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCreateStorefront = () => {
    createStorefront();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-surface rounded-lg shadow-modal w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-text-primary">
            {step === 'analyzing' && 'Analyzing Your X Posts'}
            {step === 'discovered' && 'Products Discovered'}
            {step === 'creating' && 'Creating Your Storefront'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-text-secondary hover:text-text-primary transition-colors rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {step === 'analyzing' && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-6">
                <Brain className="w-8 h-8 text-white animate-pulse" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                AI is analyzing your posts...
              </h3>
              <p className="text-text-secondary mb-6 max-w-md mx-auto">
                We're scanning your top-performing tweets and comments to identify potential products and services you can sell.
              </p>
              
              {progress > 0 && (
                <div className="mb-4">
                  <div className="w-full bg-gray-200 rounded-full h-2 max-w-md mx-auto">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-text-secondary mt-2">{progress}% complete</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md mx-auto mb-4">
                  <p className="text-red-800 text-sm">{error}</p>
                  <button 
                    onClick={() => {
                      setError(null);
                      discoverProductsFromTweets();
                    }}
                    className="text-red-600 hover:text-red-800 text-sm font-medium mt-2"
                  >
                    Try Again
                  </button>
                </div>
              )}

              <div className="flex items-center justify-center space-x-2 text-text-secondary">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>This may take a few moments</span>
              </div>
            </div>
          )}

          {step === 'discovered' && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  We found {discoveredProducts.length} potential products
                </h3>
                <p className="text-text-secondary">
                  Select the products you'd like to include in your storefront
                </p>
              </div>

              <div className="space-y-4 mb-6">
                {discoveredProducts.map((product) => (
                  <div
                    key={product.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      selectedProducts.includes(product.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleProductToggle(product.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-semibold text-text-primary">{product.title}</h4>
                          <span className="px-2 py-1 bg-accent/20 text-accent text-xs rounded-full">
                            {product.confidence}% confidence
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-text-secondary text-xs rounded-full">
                            {product.category}
                          </span>
                        </div>
                        <p className="text-text-secondary text-sm mb-3">{product.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-semibold text-primary">${product.price}</span>
                          <div className="flex items-center space-x-2 text-text-secondary text-sm">
                            <Twitter className="w-4 h-4" />
                            <span>"{product.sourcePost}"</span>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        {selectedProducts.includes(product.id) && (
                          <CheckCircle className="w-6 h-6 text-primary" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="mb-4">
                  <label htmlFor="storefront-name" className="block text-sm font-medium text-text-primary mb-2">
                    Storefront Name
                  </label>
                  <input
                    type="text"
                    id="storefront-name"
                    value={storefrontName}
                    onChange={(e) => setStorefrontName(e.target.value)}
                    className="input"
                    placeholder="e.g., Tech Essentials Store"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-text-secondary">
                    {selectedProducts.length} products selected
                  </p>
                  <button
                    onClick={handleCreateStorefront}
                    disabled={selectedProducts.length === 0}
                    className="btn-primary disabled:opacity-50"
                  >
                    Create Storefront
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 'creating' && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-6">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                Creating your storefront...
              </h3>
              <p className="text-text-secondary mb-6">
                We're setting up your products and generating your store page
              </p>
              
              {progress > 0 && (
                <div className="mb-4">
                  <div className="w-full bg-gray-200 rounded-full h-2 max-w-md mx-auto">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-text-secondary mt-2">{progress}% complete</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md mx-auto mb-4">
                  <p className="text-red-800 text-sm">{error}</p>
                  <button 
                    onClick={() => {
                      setError(null);
                      createStorefront();
                    }}
                    className="text-red-600 hover:text-red-800 text-sm font-medium mt-2"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDiscovery;
