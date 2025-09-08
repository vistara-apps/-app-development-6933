import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ShoppingCart, Heart, Share2, Star } from 'lucide-react';
import { usePaymentContext } from '../hooks/usePaymentContext';
import ProductCard from '../components/ProductCard';

const Storefront = () => {
  const { id } = useParams();
  const [storefront, setStorefront] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const { createSession } = usePaymentContext();

  useEffect(() => {
    // Simulate loading storefront data
    setStorefront({
      id,
      name: 'Tech Reviews Store',
      description: 'Curated tech products and services from your trusted reviewer',
      owner: 'TechReviewer2024',
      followers: '125K',
      rating: 4.9,
      reviews: 342
    });

    setProducts([
      {
        id: '1',
        title: 'Wireless Charging Stand',
        description: 'Premium wireless charging stand for smartphones and earbuds. Features fast charging technology.',
        price: 49.99,
        image: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=300&h=300&fit=crop',
        category: 'Electronics',
        rating: 4.8,
        reviews: 124
      },
      {
        id: '2',
        title: 'Productivity Planner',
        description: 'Daily productivity planner with time-blocking templates and goal tracking.',
        price: 24.99,
        image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=300&fit=crop',
        category: 'Productivity',
        rating: 4.7,
        reviews: 89
      },
      {
        id: '3',
        title: 'Blue Light Glasses',
        description: 'Stylish blue light blocking glasses to reduce eye strain from screens.',
        price: 39.99,
        image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=300&h=300&fit=crop',
        category: 'Health',
        rating: 4.6,
        reviews: 67
      },
      {
        id: '4',
        title: 'Tech Setup Consultation',
        description: '1-hour personalized consultation to optimize your home office tech setup.',
        price: 99.99,
        image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300&h=300&fit=crop',
        category: 'Services',
        rating: 5.0,
        reviews: 45
      }
    ]);
  }, [id]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    try {
      await createSession();
      setCart([]);
      setShowCheckout(false);
      alert('Payment successful! Thank you for your purchase.');
    } catch (error) {
      alert('Payment failed. Please try again.');
    }
  };

  if (!storefront) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Storefront Header */}
      <div className="bg-surface border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">{storefront.name}</h1>
              <p className="text-text-secondary mb-4">{storefront.description}</p>
              <div className="flex items-center space-x-6 text-sm text-text-secondary">
                <span>By @{storefront.owner}</span>
                <span>{storefront.followers} followers</span>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span>{storefront.rating}</span>
                  <span>({storefront.reviews} reviews)</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button className="p-3 text-text-secondary hover:text-primary transition-colors rounded-lg border border-gray-200">
                <Heart className="w-5 h-5" />
              </button>
              <button className="p-3 text-text-secondary hover:text-primary transition-colors rounded-lg border border-gray-200">
                <Share2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowCheckout(true)}
                className="btn-primary flex items-center space-x-2"
                disabled={cart.length === 0}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Cart ({cart.length})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-surface rounded-lg shadow-modal w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-text-primary">Checkout</h2>
              <button
                onClick={() => setShowCheckout(false)}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors rounded-md"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-text-primary">{item.title}</h3>
                      <p className="text-text-secondary text-sm">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-text-primary">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span>${getTotalPrice().toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full btn-primary"
              >
                Pay with Crypto
              </button>

              <p className="text-xs text-text-secondary text-center mt-4">
                Secure payment powered by Base network
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Storefront;