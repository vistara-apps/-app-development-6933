// OpenAI API integration service for product discovery
import { apiClient, API_ENDPOINTS } from './api.js';

class OpenAIService {
  constructor() {
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  }

  /**
   * Analyze tweets and discover potential products
   */
  async discoverProducts(tweets, userProfile) {
    try {
      const response = await apiClient.post(API_ENDPOINTS.DISCOVER_PRODUCTS, {
        tweets,
        user_profile: userProfile,
        analysis_type: 'product_discovery',
      });

      return response.data;
    } catch (error) {
      console.error('Error discovering products:', error);
      throw error;
    }
  }

  /**
   * Generate product descriptions using AI
   */
  async generateProductDescription(productData) {
    const prompt = this.buildProductDescriptionPrompt(productData);
    
    try {
      const response = await this.callOpenAI({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert e-commerce copywriter. Create compelling, SEO-optimized product descriptions that convert browsers into buyers.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      return this.parseProductDescription(response.choices[0].message.content);
    } catch (error) {
      console.error('Error generating product description:', error);
      throw error;
    }
  }

  /**
   * Suggest pricing for products based on context
   */
  async suggestPricing(productData, marketContext) {
    const prompt = this.buildPricingPrompt(productData, marketContext);
    
    try {
      const response = await this.callOpenAI({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a pricing strategist with expertise in e-commerce and digital products. Provide data-driven pricing recommendations.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 300,
        temperature: 0.3,
      });

      return this.parsePricingSuggestion(response.choices[0].message.content);
    } catch (error) {
      console.error('Error suggesting pricing:', error);
      throw error;
    }
  }

  /**
   * Generate product categories and tags
   */
  async categorizeProduct(productData) {
    const prompt = this.buildCategorizationPrompt(productData);
    
    try {
      const response = await this.callOpenAI({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an e-commerce categorization expert. Classify products into appropriate categories and generate relevant tags.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.2,
      });

      return this.parseCategorizationResponse(response.choices[0].message.content);
    } catch (error) {
      console.error('Error categorizing product:', error);
      throw error;
    }
  }

  /**
   * Analyze tweet sentiment and engagement potential
   */
  async analyzeTweetSentiment(tweets) {
    try {
      const response = await apiClient.post('/ai/analyze-sentiment', {
        tweets,
        analysis_type: 'engagement_potential',
      });

      return response.data;
    } catch (error) {
      console.error('Error analyzing tweet sentiment:', error);
      throw error;
    }
  }

  /**
   * Generate storefront description and branding
   */
  async generateStorefrontBranding(userProfile, products) {
    const prompt = this.buildStorefrontBrandingPrompt(userProfile, products);
    
    try {
      const response = await this.callOpenAI({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a brand strategist and copywriter. Create compelling storefront branding that reflects the creator\'s personality and appeals to their audience.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 600,
        temperature: 0.8,
      });

      return this.parseStorefrontBranding(response.choices[0].message.content);
    } catch (error) {
      console.error('Error generating storefront branding:', error);
      throw error;
    }
  }

  /**
   * Call OpenAI API directly (for server-side implementation)
   */
  async callOpenAI(payload) {
    // This should be implemented server-side to protect API keys
    // For now, we'll route through our backend API
    try {
      const response = await apiClient.post('/ai/openai', payload);
      return response.data;
    } catch (error) {
      console.error('OpenAI API call failed:', error);
      throw error;
    }
  }

  // Helper methods for building prompts
  buildProductDescriptionPrompt(productData) {
    return `
Create a compelling product description for the following item:

Product Name: ${productData.title}
Category: ${productData.category}
Source Context: ${productData.sourcePost}
Key Features: ${productData.features?.join(', ') || 'Not specified'}
Target Audience: ${productData.targetAudience || 'General consumers'}

Requirements:
- Write a compelling headline (max 60 characters)
- Create a detailed description (150-300 words)
- Include 3-5 key benefits
- Add a call-to-action
- Use persuasive, benefit-focused language
- Make it SEO-friendly

Format the response as JSON with fields: headline, description, benefits, callToAction
`;
  }

  buildPricingPrompt(productData, marketContext) {
    return `
Suggest pricing for this product:

Product: ${productData.title}
Category: ${productData.category}
Description: ${productData.description}
Market Context: ${JSON.stringify(marketContext)}
Creator Influence Level: ${marketContext.influenceLevel || 'Medium'}

Consider:
- Product type and category standards
- Creator's audience size and engagement
- Market positioning (premium, mid-range, budget)
- Competitive landscape
- Value proposition

Provide pricing in this format:
- Recommended price with reasoning
- Price range (min-max)
- Pricing strategy (penetration, premium, competitive)
`;
  }

  buildCategorizationPrompt(productData) {
    return `
Categorize this product and generate relevant tags:

Product: ${productData.title}
Description: ${productData.description}
Source: ${productData.sourcePost}

Provide:
1. Primary category
2. Secondary category (if applicable)
3. 5-8 relevant tags
4. Target audience segment

Format as JSON: {category, secondaryCategory, tags, targetAudience}
`;
  }

  buildStorefrontBrandingPrompt(userProfile, products) {
    return `
Create branding for a storefront based on:

Creator Profile:
- Name: ${userProfile.name}
- Bio: ${userProfile.bio}
- Follower Count: ${userProfile.followers}
- Content Style: ${userProfile.contentStyle}

Products: ${products.map(p => p.title).join(', ')}

Generate:
1. Storefront name (creative, memorable)
2. Tagline (under 50 characters)
3. Brand description (100-150 words)
4. Brand personality (3-5 adjectives)
5. Value proposition

Format as JSON with these fields.
`;
  }

  // Helper methods for parsing responses
  parseProductDescription(response) {
    try {
      return JSON.parse(response);
    } catch (error) {
      // Fallback parsing if JSON format fails
      return {
        headline: response.split('\n')[0],
        description: response,
        benefits: [],
        callToAction: 'Get yours today!'
      };
    }
  }

  parsePricingSuggestion(response) {
    // Extract pricing information from the response
    const priceMatch = response.match(/\$(\d+(?:\.\d{2})?)/);
    const price = priceMatch ? parseFloat(priceMatch[1]) : null;
    
    return {
      recommendedPrice: price,
      reasoning: response,
      confidence: 0.8, // Default confidence score
    };
  }

  parseCategorizationResponse(response) {
    try {
      return JSON.parse(response);
    } catch (error) {
      // Fallback parsing
      return {
        category: 'General',
        secondaryCategory: null,
        tags: ['product'],
        targetAudience: 'General consumers'
      };
    }
  }

  parseStorefrontBranding(response) {
    try {
      return JSON.parse(response);
    } catch (error) {
      // Fallback parsing
      return {
        name: 'My Store',
        tagline: 'Quality products from a trusted creator',
        description: response,
        personality: ['authentic', 'trustworthy', 'innovative'],
        valueProposition: 'Curated products from your favorite creator'
      };
    }
  }
}

export default new OpenAIService();
