import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabaseService.js';
import supabaseService from '../services/supabaseService.js';
import xApiService from '../services/xApi.js';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [xConnected, setXConnected] = useState(false);

  useEffect(() => {
    // Check for existing session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        await loadUserProfile(session.user.id);
        await checkXConnection();
      }
      setLoading(false);
    };

    getSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          await loadUserProfile(session.user.id);
          await checkXConnection();
        } else {
          setUser(null);
          setUserProfile(null);
          setXConnected(false);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId) => {
    try {
      const profile = await supabaseService.getUserProfile(userId);
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading user profile:', error);
      // Create profile if it doesn't exist
      if (error.code === 'PGRST116') {
        try {
          const newProfile = await supabaseService.createUserProfile({
            id: userId,
            email: user?.email,
          });
          setUserProfile(newProfile);
        } catch (createError) {
          console.error('Error creating user profile:', createError);
        }
      }
    }
  };

  const checkXConnection = async () => {
    try {
      const { connected } = await xApiService.checkConnection();
      setXConnected(connected);
    } catch (error) {
      console.error('Error checking X connection:', error);
      setXConnected(false);
    }
  };

  const signInWithEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  const signUpWithEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    setXConnected(false);
    return { error };
  };

  const connectToX = async () => {
    try {
      // Initiate real X OAuth flow
      xApiService.initiateOAuth();
      return { success: true };
    } catch (error) {
      console.error('Error connecting to X:', error);
      return { success: false, error };
    }
  };

  const handleXCallback = async (code, state) => {
    try {
      const result = await xApiService.handleOAuthCallback(code, state);
      if (result.success) {
        setXConnected(true);
        // Update user profile with X data
        if (userProfile && result.profile) {
          await supabaseService.updateUserProfile(user.id, {
            x_handle: result.profile.username,
            x_user_id: result.profile.id,
          });
          await loadUserProfile(user.id);
        }
      }
      return result;
    } catch (error) {
      console.error('Error handling X callback:', error);
      return { success: false, error };
    }
  };

  const disconnectX = async () => {
    try {
      await xApiService.disconnect();
      setXConnected(false);
      // Update user profile
      if (userProfile) {
        await supabaseService.updateUserProfile(user.id, {
          x_handle: null,
          x_user_id: null,
        });
        await loadUserProfile(user.id);
      }
      return { success: true };
    } catch (error) {
      console.error('Error disconnecting X:', error);
      return { success: false, error };
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    xConnected,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    connectToX,
    handleXCallback,
    disconnectX,
    loadUserProfile,
    supabase,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
