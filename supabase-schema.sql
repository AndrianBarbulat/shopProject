-- ============================================================
-- Datadog E-Commerce Demo — Supabase Schema
-- Copy-paste this entire script into the Supabase SQL Editor
-- ============================================================

-- Drop table if it exists (for idempotent runs)
DROP TABLE IF EXISTS products CASCADE;

-- Create products table
CREATE TABLE products (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  price       INTEGER NOT NULL, -- stored in cents
  image_url   TEXT NOT NULL,
  category    TEXT NOT NULL DEFAULT 'tech',
  sku         TEXT NOT NULL UNIQUE,
  stock       INTEGER NOT NULL DEFAULT 100,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS) but allow public read
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON products
  FOR SELECT
  USING (true);

-- ============================================================
-- Seed Data: 4 Premium Tech Items
-- ============================================================

INSERT INTO products (name, description, price, image_url, category, sku, stock) VALUES
(
  'MacBook Pro 16" M3 Max',
  'Apple M3 Max chip with 16-core CPU, 40-core GPU, 48GB unified memory, 1TB SSD. The most powerful MacBook Pro ever. Perfect for software development, video editing, and machine learning workflows.',
  349900,
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
  'laptops',
  'MBP-M3MAX-16',
  45
),
(
  'Sony WH-1000XM5 Wireless Headphones',
  'Industry-leading noise cancellation with Auto NC Optimizer. Crystal clear hands-free calling with 4 beamforming microphones. 30-hour battery life with quick charging. Multipoint connection for seamless switching.',
  39900,
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
  'audio',
  'SONY-WH1000XM5',
  120
),
(
  'Keychron Q1 Pro Mechanical Keyboard',
  '75% layout QMK/VIA wireless mechanical keyboard. Full aluminum CNC machined body, double-gasket design, K Pro switches, and south-facing RGB. The ultimate typing experience for developers and creators.',
  19900,
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
  'accessories',
  'KCRON-Q1PRO',
  78
),
(
  'Dell UltraSharp U2723QE 27" 4K Monitor',
  '27-inch 4K UHD IPS Black technology. USB-C Hub with 90W power delivery. 98% DCI-P3 color accuracy. Built-in KVM switch. The definitive productivity monitor for engineers and designers.',
  61900,
  'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80',
  'displays',
  'DELL-U2723QE',
  32
);

-- Verify seed
SELECT id, name, price, sku FROM products ORDER BY id;