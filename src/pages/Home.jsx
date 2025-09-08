import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Zap, ShoppingCart, TrendingUp, Shield, ArrowRight, Star, Twitter } from 'lucide-react';
import AuthModal from '../components/AuthModal';

const Home = () => {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'AI-Powered Discovery',
      description: 'Automatically identify sellable products from your top-performing X posts and comments.'
    },
    {
      icon: <ShoppingCart className="w-6 h-6" />,
      title: 'One-Click Storefronts',
      description: 'Generate beautiful, mobile-responsive online stores in seconds, not hours.'
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Integrated Payments',
      description: 'Accept both fiat and crypto payments seamlessly with Stripe and Base network.'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Performance Analytics',
      description: 'Track your storefront performance and see which posts drive the most sales.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Content Creator',
      content: 'XStore Weaver helped me turn my viral tweets into a $5K monthly income stream. The AI product discovery is incredible!',
      rating: 5
    },
    {
      name: 'Marcus Rodriguez',
      role: 'Tech Influencer',
      content: 'I went from posting to selling in under 10 minutes. This platform makes monetization effortless.',
      rating: 5
    },
    {
      name: 'Emily Foster',
      role: 'Lifestyle Blogger',
      content: 'The analytics dashboard shows exactly which of my posts convert to sales. Game-changer for creators.',
      rating: 5
    }
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-24 sm:pb-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-text-primary leading-tight mb-6">
              Weave your{' '}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                X influence
              </span>{' '}
              into shoppable storefronts
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 leading-relaxed">
              Transform your most-liked tweets into AI-generated product listings. 
              Create beautiful storefronts instantly and start monetizing your social influence today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {user ? (
                <Link to="/dashboard" className="btn-primary inline-flex items-center space-x-2">
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <span>Start Building</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button className="btn-secondary inline-flex items-center space-x-2">
                <Twitter className="w-4 h-4" />
                <span>View Demo</span>
              </button>
            </div>
          </div>
        </div>

        {/* Background Elements */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-gradient-to-br from-accent/20 to-primary/20 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">
              Everything you need to monetize your influence
            </h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Our AI-powered platform handles the heavy lifting so you can focus on creating great content
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center hover:shadow-lg transition-shadow duration-250">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center text-white mx-auto mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-text-primary mb-3">
                  {feature.title}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 sm:py-20 bg-surface">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">
              From viral tweet to online store in minutes
            </h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Our streamlined process makes it incredibly easy to turn your social influence into revenue
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: '01',
                title: 'Connect Your X Account',
                description: 'Securely link your X account and let our AI analyze your top-performing content.'
              },
              {
                step: '02',
                title: 'AI Discovers Products',
                description: 'Our advanced AI identifies potential products and services from your posts and generates listings.'
              },
              {
                step: '03',
                title: 'Launch Your Store',
                description: 'Review, customize, and publish your storefront. Start accepting payments immediately.'
              }
            ].map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-6">
                  {step.step}
                </div>
                <h3 className="text-xl font-semibold text-text-primary mb-3">
                  {step.title}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">
              Creators are already earning
            </h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Join thousands of creators who have transformed their social presence into profitable businesses
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-text-secondary mb-6 leading-relaxed">
                  "{testimonial.content}"
                </p>
                <div>
                  <div className="font-semibold text-text-primary">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-text-secondary">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-primary to-accent">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to monetize your influence?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join the creators who are already earning from their social content
          </p>
          {user ? (
            <Link to="/dashboard" className="inline-flex items-center space-x-2 bg-white text-primary px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
              <span>Go to Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="inline-flex items-center space-x-2 bg-white text-primary px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </section>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </div>
  );
};

export default Home;