import React, { useState } from 'react';
import { X, Loader2, Twitter, Brain, CheckCircle } from 'lucide-react';

const ProductDiscovery = ({ onClose, onComplete }) => {
  const [step, setStep] = useState('analyzing'); // analyzing, discovered, creating
  const [discoveredProducts, setDiscoveredProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [storefrontName, setStorefrontName] = useState('');

  // Simulate the AI discovery process
  React.useEffect(() => {
    if (step === 'analyzing') {
      const timer = setTimeout(() => {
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
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleProductToggle = (productId) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCreateStorefront = () => {
    setStep('creating');
    
    // Simulate storefront creation
    setTimeout(() => {
      const newStorefront = {
        id: Date.now().toString(),
        name: storefrontName || 'My New Store',
        url: (storefrontName || 'my-new-store').toLowerCase().replace(/\s+/g, '-'),
        products: selectedProducts.length,
        views: 0,
        sales: 0,
        lastUpdated: new Date().toISOString()
      };
      
      onComplete(newStorefront);
    }, 2000);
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
              <p className="text-text-secondary">
                We're setting up your products and generating your store page
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDiscovery;