// Supabase database service for data management
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

class SupabaseService {
  constructor() {
    this.client = supabase;
  }

  // User Management
  async createUserProfile(userData) {
    const { data, error } = await this.client
      .from('users')
      .insert([{
        id: userData.id,
        email: userData.email,
        x_handle: userData.xHandle,
        stripe_customer_id: userData.stripeCustomerId,
        turnkey_wallet_id: userData.turnkeyWalletId,
        alchemy_wallet_address: userData.alchemyWalletAddress,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getUserProfile(userId) {
    const { data, error } = await this.client
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  }

  async updateUserProfile(userId, updates) {
    const { data, error } = await this.client
      .from('users')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Storefront Management
  async createStorefront(storefrontData) {
    const { data, error } = await this.client
      .from('storefronts')
      .insert([{
        user_id: storefrontData.userId,
        name: storefrontData.name,
        description: storefrontData.description,
        storefront_url: storefrontData.storefrontUrl,
        ipfs_hash: storefrontData.ipfsHash,
        theme_config: storefrontData.themeConfig,
        seo_config: storefrontData.seoConfig,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getUserStorefronts(userId) {
    const { data, error } = await this.client
      .from('storefronts')
      .select(`
        *,
        products (
          id,
          title,
          price,
          is_active
        )
      `)
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getStorefront(storefrontId) {
    const { data, error } = await this.client
      .from('storefronts')
      .select(`
        *,
        users (
          x_handle,
          email
        ),
        products (
          *
        )
      `)
      .eq('id', storefrontId)
      .eq('is_active', true)
      .single();

    if (error) throw error;
    return data;
  }

  async updateStorefront(storefrontId, updates) {
    const { data, error } = await this.client
      .from('storefronts')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', storefrontId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteStorefront(storefrontId) {
    const { data, error } = await this.client
      .from('storefronts')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', storefrontId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Product Management
  async createProduct(productData) {
    const { data, error } = await this.client
      .from('products')
      .insert([{
        storefront_id: productData.storefrontId,
        title: productData.title,
        description: productData.description,
        price: productData.price,
        currency: productData.currency || 'USD',
        category: productData.category,
        tags: productData.tags,
        image_url: productData.imageUrl,
        external_url: productData.externalUrl,
        x_post_id: productData.xPostId,
        ai_confidence: productData.aiConfidence,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getStorefrontProducts(storefrontId) {
    const { data, error } = await this.client
      .from('products')
      .select('*')
      .eq('storefront_id', storefrontId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async updateProduct(productId, updates) {
    const { data, error } = await this.client
      .from('products')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', productId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteProduct(productId) {
    const { data, error } = await this.client
      .from('products')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', productId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Sales Management
  async createSale(saleData) {
    const { data, error } = await this.client
      .from('sales')
      .insert([{
        product_id: saleData.productId,
        storefront_id: saleData.storefrontId,
        user_id: saleData.userId,
        customer_email: saleData.customerEmail,
        amount: saleData.amount,
        currency: saleData.currency,
        payment_method: saleData.paymentMethod,
        payment_intent_id: saleData.paymentIntentId,
        transaction_hash: saleData.transactionHash,
        status: saleData.status || 'pending',
        metadata: saleData.metadata,
        created_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateSaleStatus(saleId, status, metadata = {}) {
    const { data, error } = await this.client
      .from('sales')
      .update({
        status,
        metadata: { ...metadata },
        updated_at: new Date().toISOString(),
      })
      .eq('id', saleId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getUserSales(userId, options = {}) {
    const { limit = 50, offset = 0, status = 'all' } = options;
    
    let query = this.client
      .from('sales')
      .select(`
        *,
        products (
          title,
          price,
          currency
        ),
        storefronts (
          name
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  // Analytics
  async getStorefrontAnalytics(storefrontId, dateRange = {}) {
    const { startDate, endDate } = dateRange;
    
    let query = this.client
      .from('sales')
      .select('*')
      .eq('storefront_id', storefrontId);

    if (startDate) {
      query = query.gte('created_at', startDate);
    }
    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data: sales, error } = await query;
    if (error) throw error;

    // Calculate analytics
    const totalSales = sales.filter(sale => sale.status === 'completed').length;
    const totalRevenue = sales
      .filter(sale => sale.status === 'completed')
      .reduce((sum, sale) => sum + sale.amount, 0);
    
    const pendingSales = sales.filter(sale => sale.status === 'pending').length;
    const failedSales = sales.filter(sale => sale.status === 'failed').length;

    return {
      totalSales,
      totalRevenue,
      pendingSales,
      failedSales,
      conversionRate: totalSales > 0 ? (totalSales / sales.length) * 100 : 0,
      salesData: sales,
    };
  }

  async getUserAnalytics(userId, dateRange = {}) {
    const { startDate, endDate } = dateRange;
    
    // Get user's storefronts
    const storefronts = await this.getUserStorefronts(userId);
    const storefrontIds = storefronts.map(sf => sf.id);

    if (storefrontIds.length === 0) {
      return {
        totalSales: 0,
        totalRevenue: 0,
        totalProducts: 0,
        totalStorefronts: 0,
        recentSales: [],
      };
    }

    let query = this.client
      .from('sales')
      .select(`
        *,
        products (
          title,
          category
        ),
        storefronts (
          name
        )
      `)
      .in('storefront_id', storefrontIds);

    if (startDate) {
      query = query.gte('created_at', startDate);
    }
    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data: sales, error } = await query;
    if (error) throw error;

    const completedSales = sales.filter(sale => sale.status === 'completed');
    const totalRevenue = completedSales.reduce((sum, sale) => sum + sale.amount, 0);
    const totalProducts = storefronts.reduce((sum, sf) => sum + (sf.products?.length || 0), 0);

    return {
      totalSales: completedSales.length,
      totalRevenue,
      totalProducts,
      totalStorefronts: storefronts.length,
      recentSales: sales.slice(0, 10),
      salesByStorefront: this.groupSalesByStorefront(sales),
      salesByCategory: this.groupSalesByCategory(sales),
    };
  }

  // Helper methods
  groupSalesByStorefront(sales) {
    return sales.reduce((acc, sale) => {
      const storefrontName = sale.storefronts?.name || 'Unknown';
      if (!acc[storefrontName]) {
        acc[storefrontName] = { count: 0, revenue: 0 };
      }
      if (sale.status === 'completed') {
        acc[storefrontName].count += 1;
        acc[storefrontName].revenue += sale.amount;
      }
      return acc;
    }, {});
  }

  groupSalesByCategory(sales) {
    return sales.reduce((acc, sale) => {
      const category = sale.products?.category || 'Uncategorized';
      if (!acc[category]) {
        acc[category] = { count: 0, revenue: 0 };
      }
      if (sale.status === 'completed') {
        acc[category].count += 1;
        acc[category].revenue += sale.amount;
      }
      return acc;
    }, {});
  }

  // Real-time subscriptions
  subscribeToUserSales(userId, callback) {
    return this.client
      .channel('user-sales')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sales',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  }

  subscribeToStorefrontUpdates(storefrontId, callback) {
    return this.client
      .channel('storefront-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'products',
          filter: `storefront_id=eq.${storefrontId}`,
        },
        callback
      )
      .subscribe();
  }
}

export default new SupabaseService();
