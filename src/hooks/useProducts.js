import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import supabaseService from '../services/supabaseService';

export const useProducts = (storefrontId) => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (storefrontId) {
      loadProducts();
    }
  }, [storefrontId]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const storefrontProducts = await supabaseService.getStorefrontProducts(storefrontId);
      setProducts(storefrontProducts);
    } catch (err) {
      console.error('Error loading products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (productData) => {
    try {
      const newProduct = await supabaseService.createProduct({
        ...productData,
        storefrontId,
      });
      setProducts(prev => [...prev, newProduct]);
      return newProduct;
    } catch (err) {
      console.error('Error creating product:', err);
      throw err;
    }
  };

  const updateProduct = async (productId, updates) => {
    try {
      const updatedProduct = await supabaseService.updateProduct(productId, updates);
      setProducts(prev => 
        prev.map(p => p.id === productId ? updatedProduct : p)
      );
      return updatedProduct;
    } catch (err) {
      console.error('Error updating product:', err);
      throw err;
    }
  };

  const deleteProduct = async (productId) => {
    try {
      await supabaseService.deleteProduct(productId);
      setProducts(prev => prev.filter(p => p.id !== productId));
    } catch (err) {
      console.error('Error deleting product:', err);
      throw err;
    }
  };

  const getProductAnalytics = async (productId, timeRange = '7d') => {
    try {
      return await supabaseService.getProductAnalytics(productId, timeRange);
    } catch (err) {
      console.error('Error getting product analytics:', err);
      throw err;
    }
  };

  return {
    products,
    loading,
    error,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductAnalytics,
  };
};

export default useProducts;
