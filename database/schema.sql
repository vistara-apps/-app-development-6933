-- XStore Weaver Database Schema
-- This file contains the complete database schema for the XStore Weaver application
-- Run this in your Supabase SQL editor to set up the database

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    x_handle TEXT UNIQUE,
    x_user_id TEXT,
    x_access_token TEXT,
    x_refresh_token TEXT,
    stripe_customer_id TEXT,
    turnkey_wallet_id TEXT,
    alchemy_wallet_address TEXT,
    profile_data JSONB DEFAULT '{}',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Storefronts table
CREATE TABLE public.storefronts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    storefront_url TEXT UNIQUE NOT NULL,
    ipfs_hash TEXT,
    theme_config JSONB DEFAULT '{}',
    seo_config JSONB DEFAULT '{}',
    payment_config JSONB DEFAULT '{}',
    analytics_config JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE public.products (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    storefront_id UUID REFERENCES public.storefronts(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    category TEXT,
    tags TEXT[],
    image_url TEXT,
    external_url TEXT,
    x_post_id TEXT,
    ai_confidence DECIMAL(3,2),
    metadata JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales table
CREATE TABLE public.sales (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    storefront_id UUID REFERENCES public.storefronts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    customer_email TEXT,
    customer_data JSONB DEFAULT '{}',
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    payment_method TEXT NOT NULL, -- 'stripe', 'crypto'
    payment_intent_id TEXT,
    transaction_hash TEXT,
    status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics events table
CREATE TABLE public.analytics_events (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    storefront_id UUID REFERENCES public.storefronts(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    event_type TEXT NOT NULL, -- 'page_view', 'product_view', 'purchase_attempt', 'purchase_completed'
    event_data JSONB DEFAULT '{}',
    user_agent TEXT,
    ip_address INET,
    referrer TEXT,
    session_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- X posts cache table (for storing analyzed posts)
CREATE TABLE public.x_posts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    x_post_id TEXT NOT NULL,
    content TEXT NOT NULL,
    metrics JSONB DEFAULT '{}', -- likes, retweets, replies, etc.
    analysis_data JSONB DEFAULT '{}', -- AI analysis results
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    analyzed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, x_post_id)
);

-- Product discovery sessions table
CREATE TABLE public.discovery_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    status TEXT DEFAULT 'running', -- 'running', 'completed', 'failed'
    posts_analyzed INTEGER DEFAULT 0,
    products_discovered INTEGER DEFAULT 0,
    session_data JSONB DEFAULT '{}',
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Webhooks table (for tracking payment webhooks)
CREATE TABLE public.webhooks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    provider TEXT NOT NULL, -- 'stripe', 'turnkey'
    event_type TEXT NOT NULL,
    event_id TEXT NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(provider, event_id)
);

-- Create indexes for better performance
CREATE INDEX idx_users_x_handle ON public.users(x_handle);
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_storefronts_user_id ON public.storefronts(user_id);
CREATE INDEX idx_storefronts_url ON public.storefronts(storefront_url);
CREATE INDEX idx_storefronts_active ON public.storefronts(is_active);
CREATE INDEX idx_products_storefront_id ON public.products(storefront_id);
CREATE INDEX idx_products_active ON public.products(is_active);
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_sales_user_id ON public.sales(user_id);
CREATE INDEX idx_sales_storefront_id ON public.sales(storefront_id);
CREATE INDEX idx_sales_status ON public.sales(status);
CREATE INDEX idx_sales_created_at ON public.sales(created_at);
CREATE INDEX idx_analytics_storefront_id ON public.analytics_events(storefront_id);
CREATE INDEX idx_analytics_event_type ON public.analytics_events(event_type);
CREATE INDEX idx_analytics_created_at ON public.analytics_events(created_at);
CREATE INDEX idx_x_posts_user_id ON public.x_posts(user_id);
CREATE INDEX idx_x_posts_x_post_id ON public.x_posts(x_post_id);
CREATE INDEX idx_discovery_sessions_user_id ON public.discovery_sessions(user_id);
CREATE INDEX idx_discovery_sessions_status ON public.discovery_sessions(status);
CREATE INDEX idx_webhooks_provider ON public.webhooks(provider);
CREATE INDEX idx_webhooks_processed ON public.webhooks(processed);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_storefronts_updated_at BEFORE UPDATE ON public.storefronts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sales_updated_at BEFORE UPDATE ON public.sales FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storefronts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.x_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discovery_sessions ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Storefronts policies
CREATE POLICY "Users can view own storefronts" ON public.storefronts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own storefronts" ON public.storefronts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own storefronts" ON public.storefronts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own storefronts" ON public.storefronts FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Public can view active storefronts" ON public.storefronts FOR SELECT USING (is_active = true);

-- Products policies
CREATE POLICY "Users can view products in own storefronts" ON public.products FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.storefronts WHERE id = storefront_id AND user_id = auth.uid())
);
CREATE POLICY "Users can create products in own storefronts" ON public.products FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.storefronts WHERE id = storefront_id AND user_id = auth.uid())
);
CREATE POLICY "Users can update products in own storefronts" ON public.products FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.storefronts WHERE id = storefront_id AND user_id = auth.uid())
);
CREATE POLICY "Users can delete products in own storefronts" ON public.products FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.storefronts WHERE id = storefront_id AND user_id = auth.uid())
);
CREATE POLICY "Public can view active products in active storefronts" ON public.products FOR SELECT USING (
    is_active = true AND EXISTS (SELECT 1 FROM public.storefronts WHERE id = storefront_id AND is_active = true)
);

-- Sales policies
CREATE POLICY "Users can view own sales" ON public.sales FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create sales" ON public.sales FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sales" ON public.sales FOR UPDATE USING (auth.uid() = user_id);

-- Analytics policies
CREATE POLICY "Users can view analytics for own storefronts" ON public.analytics_events FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.storefronts WHERE id = storefront_id AND user_id = auth.uid())
);
CREATE POLICY "Anyone can insert analytics events" ON public.analytics_events FOR INSERT WITH CHECK (true);

-- X posts policies
CREATE POLICY "Users can view own x posts" ON public.x_posts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own x posts" ON public.x_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own x posts" ON public.x_posts FOR UPDATE USING (auth.uid() = user_id);

-- Discovery sessions policies
CREATE POLICY "Users can view own discovery sessions" ON public.discovery_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own discovery sessions" ON public.discovery_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own discovery sessions" ON public.discovery_sessions FOR UPDATE USING (auth.uid() = user_id);

-- Create functions for common operations
CREATE OR REPLACE FUNCTION get_user_analytics(user_uuid UUID, start_date TIMESTAMP DEFAULT NULL, end_date TIMESTAMP DEFAULT NULL)
RETURNS TABLE (
    total_sales BIGINT,
    total_revenue DECIMAL,
    total_views BIGINT,
    conversion_rate DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(s.id) FILTER (WHERE s.status = 'completed') as total_sales,
        COALESCE(SUM(s.amount) FILTER (WHERE s.status = 'completed'), 0) as total_revenue,
        COALESCE(SUM(sf.view_count), 0) as total_views,
        CASE 
            WHEN COALESCE(SUM(sf.view_count), 0) > 0 
            THEN (COUNT(s.id) FILTER (WHERE s.status = 'completed')::DECIMAL / SUM(sf.view_count)) * 100
            ELSE 0
        END as conversion_rate
    FROM public.storefronts sf
    LEFT JOIN public.sales s ON sf.id = s.storefront_id
    WHERE sf.user_id = user_uuid
    AND sf.is_active = true
    AND (start_date IS NULL OR s.created_at >= start_date)
    AND (end_date IS NULL OR s.created_at <= end_date);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to increment view counts
CREATE OR REPLACE FUNCTION increment_view_count(table_name TEXT, record_id UUID)
RETURNS VOID AS $$
BEGIN
    IF table_name = 'storefronts' THEN
        UPDATE public.storefronts SET view_count = view_count + 1 WHERE id = record_id;
    ELSIF table_name = 'products' THEN
        UPDATE public.products SET view_count = view_count + 1 WHERE id = record_id;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to handle user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Insert sample data (optional, for development)
-- Uncomment the following lines if you want sample data

/*
-- Sample user (you'll need to create this user through Supabase Auth first)
INSERT INTO public.users (id, email, x_handle) VALUES 
('00000000-0000-0000-0000-000000000001', 'demo@example.com', 'demo_user');

-- Sample storefront
INSERT INTO public.storefronts (id, user_id, name, description, storefront_url) VALUES 
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Demo Store', 'A sample storefront for testing', 'demo-store');

-- Sample products
INSERT INTO public.products (storefront_id, title, description, price, category) VALUES 
('00000000-0000-0000-0000-000000000001', 'Wireless Headphones', 'High-quality wireless headphones with noise cancellation', 99.99, 'Electronics'),
('00000000-0000-0000-0000-000000000001', 'Productivity Course', 'Learn to be 10x more productive with this comprehensive course', 49.99, 'Education');
*/

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Create storage bucket for product images (run this in Supabase dashboard)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

-- Storage policies for product images
-- CREATE POLICY "Public can view product images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
-- CREATE POLICY "Authenticated users can upload product images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');
-- CREATE POLICY "Users can update own product images" ON storage.objects FOR UPDATE USING (bucket_id = 'product-images' AND auth.uid()::text = (storage.foldername(name))[1]);
-- CREATE POLICY "Users can delete own product images" ON storage.objects FOR DELETE USING (bucket_id = 'product-images' AND auth.uid()::text = (storage.foldername(name))[1]);
