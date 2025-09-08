import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, User, LogOut, BarChart3 } from 'lucide-react';
import AuthModal from './AuthModal';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleSignOut = async () => {
    await signOut();
    setIsMenuOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-sm">X</span>
              </div>
              <span className="text-xl font-bold text-text-primary">XStore Weaver</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link 
                to="/" 
                className={`text-sm font-medium transition-colors ${
                  isActive('/') ? 'text-primary' : 'text-text-secondary hover:text-primary'
                }`}
              >
                Home
              </Link>
              {user && (
                <>
                  <Link 
                    to="/dashboard" 
                    className={`text-sm font-medium transition-colors ${
                      isActive('/dashboard') ? 'text-primary' : 'text-text-secondary hover:text-primary'
                    }`}
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/analytics" 
                    className={`text-sm font-medium transition-colors ${
                      isActive('/analytics') ? 'text-primary' : 'text-text-secondary hover:text-primary'
                    }`}
                  >
                    Analytics
                  </Link>
                </>
              )}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-4">
              <ConnectButton />
              {user ? (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-2 text-text-secondary hover:text-primary transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="btn-primary"
                >
                  Get Started
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-text-secondary hover:text-primary transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-surface border-t border-gray-200">
            <div className="px-4 py-4 space-y-4">
              <Link 
                to="/" 
                onClick={() => setIsMenuOpen(false)}
                className="block text-text-secondary hover:text-primary transition-colors"
              >
                Home
              </Link>
              {user && (
                <>
                  <Link 
                    to="/dashboard" 
                    onClick={() => setIsMenuOpen(false)}
                    className="block text-text-secondary hover:text-primary transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/analytics" 
                    onClick={() => setIsMenuOpen(false)}
                    className="block text-text-secondary hover:text-primary transition-colors"
                  >
                    Analytics
                  </Link>
                </>
              )}
              <div className="pt-4 border-t border-gray-200">
                <div className="mb-4">
                  <ConnectButton />
                </div>
                {user ? (
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left text-text-secondary hover:text-primary transition-colors"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setShowAuthModal(true);
                      setIsMenuOpen(false);
                    }}
                    className="w-full btn-primary"
                  >
                    Get Started
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </>
  );
};

export default Header;