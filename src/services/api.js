// Base API configuration and utilities
import axios from 'axios';

// Create base API client
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5173/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('supabase.auth.token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('supabase.auth.token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const API_ENDPOINTS = {
  // User endpoints
  USER_PROFILE: '/user/profile',
  USER_STOREFRONTS: '/user/storefronts',
  
  // X API endpoints
  X_CONNECT: '/x/connect',
  X_POSTS: '/x/posts',
  X_PROFILE: '/x/profile',
  
  // Product discovery endpoints
  DISCOVER_PRODUCTS: '/products/discover',
  CREATE_PRODUCT: '/products/create',
  UPDATE_PRODUCT: '/products/update',
  DELETE_PRODUCT: '/products/delete',
  
  // Storefront endpoints
  CREATE_STOREFRONT: '/storefronts/create',
  UPDATE_STOREFRONT: '/storefronts/update',
  DELETE_STOREFRONT: '/storefronts/delete',
  DEPLOY_STOREFRONT: '/storefronts/deploy',
  
  // Payment endpoints
  CREATE_PAYMENT_INTENT: '/payments/create-intent',
  CONFIRM_PAYMENT: '/payments/confirm',
  CRYPTO_PAYMENT: '/payments/crypto',
  
  // Analytics endpoints
  ANALYTICS_OVERVIEW: '/analytics/overview',
  ANALYTICS_SALES: '/analytics/sales',
  ANALYTICS_TRAFFIC: '/analytics/traffic',
};

export default apiClient;
