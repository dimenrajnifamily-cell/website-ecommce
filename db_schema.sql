-- Aura Studio E-Commerce DB Schema

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL,
  price numeric NOT NULL,
  old_price numeric,
  is_new boolean DEFAULT false,
  is_sale boolean DEFAULT false,
  images text[] NOT NULL,
  sizes text[] NOT NULL,
  description text,
  details text[] NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public read access to products" ON public.products;

-- Create Select Policy
CREATE POLICY "Allow public read access to products" ON public.products
  FOR SELECT TO public USING (true);


-- 2. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id text PRIMARY KEY, -- AURA-XXXXXX format
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'Pending',
  total numeric NOT NULL,
  subtotal numeric NOT NULL,
  shipping numeric NOT NULL,
  tax numeric NOT NULL,
  shipping_address jsonb NOT NULL,
  payment_method text NOT NULL,
  payment_receipt_url text,
  payment_receipt_key text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow users to read their own orders" ON public.orders;
DROP POLICY IF EXISTS "Allow users to insert their own orders" ON public.orders;

-- Create Policies
CREATE POLICY "Allow users to read their own orders" ON public.orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own orders" ON public.orders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);


-- 3. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id text REFERENCES public.products(id) ON DELETE SET NULL,
  product_title text NOT NULL,
  product_image text,
  size text NOT NULL,
  quantity integer NOT NULL,
  price numeric NOT NULL
);

-- Enable RLS
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow users to read their own order items" ON public.order_items;
DROP POLICY IF EXISTS "Allow users to insert their own order items" ON public.order_items;

-- Create Policies
CREATE POLICY "Allow users to read their own order items" ON public.order_items
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Allow users to insert their own order items" ON public.order_items
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
    )
  );


-- 4. CART ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id text NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size text NOT NULL,
  quantity integer NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (user_id, product_id, size)
);

-- Enable RLS
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow users to read their own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Allow users to insert their own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Allow users to update their own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Allow users to delete their own cart items" ON public.cart_items;

-- Create Policies
CREATE POLICY "Allow users to read their own cart items" ON public.cart_items
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own cart items" ON public.cart_items
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to update their own cart items" ON public.cart_items
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own cart items" ON public.cart_items
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
