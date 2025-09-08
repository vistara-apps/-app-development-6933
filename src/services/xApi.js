// X (Twitter) API integration service
import { apiClient, API_ENDPOINTS } from './api.js';

class XApiService {
  constructor() {
    this.clientId = import.meta.env.VITE_X_CLIENT_ID;
    this.redirectUri = import.meta.env.VITE_X_REDIRECT_URI;
  }

  /**
   * Initiate X OAuth flow
   */
  initiateOAuth() {
    const state = this.generateState();
    const codeChallenge = this.generateCodeChallenge();
    
    localStorage.setItem('x_oauth_state', state);
    localStorage.setItem('x_code_challenge', codeChallenge);

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: 'tweet.read users.read offline.access',
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    window.location.href = `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
  }

  /**
   * Handle OAuth callback
   */
  async handleOAuthCallback(code, state) {
    const storedState = localStorage.getItem('x_oauth_state');
    if (state !== storedState) {
      throw new Error('Invalid OAuth state');
    }

    try {
      const response = await apiClient.post(API_ENDPOINTS.X_CONNECT, {
        code,
        redirect_uri: this.redirectUri,
        code_verifier: localStorage.getItem('x_code_challenge'),
      });

      localStorage.removeItem('x_oauth_state');
      localStorage.removeItem('x_code_challenge');

      return response.data;
    } catch (error) {
      console.error('X OAuth callback error:', error);
      throw error;
    }
  }

  /**
   * Get user's X profile
   */
  async getUserProfile() {
    try {
      const response = await apiClient.get(API_ENDPOINTS.X_PROFILE);
      return response.data;
    } catch (error) {
      console.error('Error fetching X profile:', error);
      throw error;
    }
  }

  /**
   * Get user's top tweets
   */
  async getUserTweets(options = {}) {
    const {
      maxResults = 100,
      excludeReplies = true,
      excludeRetweets = true,
      sortBy = 'public_metrics.like_count',
    } = options;

    try {
      const response = await apiClient.get(API_ENDPOINTS.X_POSTS, {
        params: {
          max_results: maxResults,
          exclude_replies: excludeReplies,
          exclude_retweets: excludeRetweets,
          sort_by: sortBy,
          'tweet.fields': 'public_metrics,created_at,context_annotations,entities',
          'user.fields': 'public_metrics,verified',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching X tweets:', error);
      throw error;
    }
  }

  /**
   * Get tweet engagement metrics
   */
  async getTweetMetrics(tweetIds) {
    try {
      const response = await apiClient.post(API_ENDPOINTS.X_POSTS + '/metrics', {
        tweet_ids: tweetIds,
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching tweet metrics:', error);
      throw error;
    }
  }

  /**
   * Generate OAuth state parameter
   */
  generateState() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  /**
   * Generate PKCE code challenge
   */
  generateCodeChallenge() {
    const codeVerifier = this.generateState() + this.generateState();
    // In a real implementation, this should be SHA256 hashed and base64url encoded
    // For now, we'll use the verifier directly (this should be implemented server-side)
    return codeVerifier;
  }

  /**
   * Check if user is connected to X
   */
  async checkConnection() {
    try {
      const response = await apiClient.get(API_ENDPOINTS.X_PROFILE);
      return { connected: true, profile: response.data };
    } catch (error) {
      return { connected: false, profile: null };
    }
  }

  /**
   * Disconnect X account
   */
  async disconnect() {
    try {
      await apiClient.delete(API_ENDPOINTS.X_CONNECT);
      return { success: true };
    } catch (error) {
      console.error('Error disconnecting X account:', error);
      throw error;
    }
  }
}

export default new XApiService();
