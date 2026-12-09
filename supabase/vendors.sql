-- Standalone DDL & Seed for Firm Vendors Table
-- Run this in Supabase Dashboard -> SQL Editor -> New Query

-- 1. Create Vendors Table
create table if not exists public.vendors (
  id text primary key,
  category text not null,
  vendor_name text not null,
  brands text not null default 'Standard Supply',
  contact_person text not null default 'Sales Desk',
  phone text not null,
  rating numeric(2,1) not null default 4.5 check (rating >= 1.0 and rating <= 5.0),
  created_at timestamptz not null default now()
);

-- 2. Grant Table Privileges to Supabase API Roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.vendors to anon, authenticated;

-- 3. Enable Row Level Security (RLS) & Starter Policies
alter table public.vendors enable row level security;

drop policy if exists "Allow public read vendors" on public.vendors;
create policy "Allow public read vendors"
  on public.vendors for select using (true);

drop policy if exists "Allow public insert vendors" on public.vendors;
create policy "Allow public insert vendors"
  on public.vendors for insert with check (true);

drop policy if exists "Allow public update vendors" on public.vendors;
create policy "Allow public update vendors"
  on public.vendors for update using (true);

-- 4. Seed Initial Vendors (safe to re-run)
insert into public.vendors (id, category, vendor_name, brands, contact_person, phone) values
  ('ven-cement', 'Cement & Sand', 'Sri Venkateswara Building Supplies', 'UltraTech OPC 53 / River & M-Sand', 'Mahesh Reddy', '+91 98450 61201'),
  ('ven-steel', 'Steel', 'Deccan TMT & Steel Traders', 'Tata Tiscon / JSW Fe550D TMT', 'Rajesh Agarwal', '+91 98451 77432'),
  ('ven-bricks', 'Bricks & AAC Blocks', 'Namma EcoBlock & Clay Works', 'Renacon AAC Blocks / Wire-cut Bricks', 'Prakash Gowda', '+91 97400 88214'),
  ('ven-tiles', 'Tiles & Granite', 'Kajaria & Somany Tile Studio', 'Kajaria Vitrified / Sadarahalli Granite', 'Sunita Jain', '+91 98802 33910'),
  ('ven-paint', 'Paint & Putty', 'Shree Balaji Paints & Hardware', 'Asian Paints Royale / Birla White Putty', 'Venkat Rao', '+91 99001 52108'),
  ('ven-upvc', 'UPVC Windows', 'Apex Fenesta UPVC Systems', 'Fenesta / Saint-Gobain Toughened Glass', 'Deepak Nair', '+91 98454 90233'),
  ('ven-doors', 'Doors & Frames', 'Royal Teak & Flush Door Mart', 'Burma Teak Main Door / WPC & Flush Doors', 'Imran Pasha', '+91 96112 44871'),
  ('ven-grill', 'Grill & Fabrication', 'Metro MS & SS Fabrication Works', 'MS Safety Grills / Main Gate / SS Railings', 'Santosh Kumar', '+91 97418 65092'),
  ('ven-plumbing', 'Plumbing & Sanitaryware', 'Cauvery Bath & Pipe World', 'Ashirvad CPVC / Jaquar & Hindware', 'Harish Shetty', '+91 98456 21804'),
  ('ven-electrical', 'Electrical & Switches', 'Shakti Electricals & Lighting', 'Finolex FRLS Wires / Legrand Modular', 'Naveen Kulkarni', '+91 99805 73419')
on conflict (id) do nothing;
