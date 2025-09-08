import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import supabaseService from '../services/supabaseService';

export const useStorefronts = () => {
  const { user } = useAuth();
  const [storefronts, setStorefronts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      loadStorefronts();
    }
  }, [user]);

  const loadStorefronts = async () => {
    try {
      setLoading(true);
      setError(null);
      const userStorefronts = await supabaseService.getUserStorefronts(user.id);
      setStorefronts(userStorefronts);
    } catch (err) {
      console.error('Error loading storefronts:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createStorefront = async (storefrontData) => {
    try {
      const newStorefront = await supabaseService.createStorefront({
        ...storefrontData,
        userId: user.id,
      });
      setStorefronts(prev => [...prev, newStorefront]);
      return newStorefront;
    } catch (err) {
      console.error('Error creating storefront:', err);
      throw err;
    }
  };

  const updateStorefront = async (storefrontId, updates) => {
    try {
      const updatedStorefront = await supabaseService.updateStorefront(storefrontId, updates);
      setStorefronts(prev => 
        prev.map(sf => sf.id === storefrontId ? updatedStorefront : sf)
      );
      return updatedStorefront;
    } catch (err) {
      console.error('Error updating storefront:', err);
      throw err;
    }
  };

  const deleteStorefront = async (storefrontId) => {
    try {
      await supabaseService.deleteStorefront(storefrontId);
      setStorefronts(prev => prev.filter(sf => sf.id !== storefrontId));
    } catch (err) {
      console.error('Error deleting storefront:', err);
      throw err;
    }
  };

  const getStorefrontAnalytics = async (storefrontId, timeRange = '7d') => {
    try {
      return await supabaseService.getStorefrontAnalytics(storefrontId, timeRange);
    } catch (err) {
      console.error('Error getting storefront analytics:', err);
      throw err;
    }
  };

  return {
    storefronts,
    loading,
    error,
    loadStorefronts,
    createStorefront,
    updateStorefront,
    deleteStorefront,
    getStorefrontAnalytics,
  };
};

export default useStorefronts;
