-- Run this in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Site Engineers Table
create table if not exists public.site_engineers (
  id text primary key,
  name text not null,
  role text not null default 'Civil Site Engineer',
  experience_years integer not null default 5,
  phone text not null,
  created_at timestamptz not null default now()
);

-- 2. Architects Table
create table if not exists public.architects (
  id text primary key,
  name text not null,
  role text not null default 'Residential Architect (B.Arch)',
  experience_years integer not null default 6,
  phone text not null,
  created_at timestamptz not null default now()
);

-- 2b. Vendors Table
create table if not exists public.vendors (
  id text primary key,
  category text not null,
  vendor_name text not null,
  brands text not null default 'Standard Supply',
  contact_person text not null default 'Sales Desk',
  phone text not null,
  created_at timestamptz not null default now()
);

-- 3. Grant table privileges to API roles & Enable Row Level Security (RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.site_engineers to anon, authenticated;
grant select, insert, update, delete on public.architects to anon, authenticated;
grant select, insert, update, delete on public.vendors to anon, authenticated;

alter table public.site_engineers enable row level security;
alter table public.architects enable row level security;
alter table public.vendors enable row level security;

-- Starter policies for development/testing (tighten to authenticated users in production)
drop policy if exists "Allow public read site_engineers" on public.site_engineers;
create policy "Allow public read site_engineers"
  on public.site_engineers for select using (true);

drop policy if exists "Allow public insert site_engineers" on public.site_engineers;
create policy "Allow public insert site_engineers"
  on public.site_engineers for insert with check (true);

drop policy if exists "Allow public read architects" on public.architects;
create policy "Allow public read architects"
  on public.architects for select using (true);

drop policy if exists "Allow public insert architects" on public.architects;
create policy "Allow public insert architects"
  on public.architects for insert with check (true);

drop policy if exists "Allow public read vendors" on public.vendors;
create policy "Allow public read vendors"
  on public.vendors for select using (true);

drop policy if exists "Allow public insert vendors" on public.vendors;
create policy "Allow public insert vendors"
  on public.vendors for insert with check (true);

-- 4. Seed Initial Site Engineers (safe to re-run)
insert into public.site_engineers (id, name, role, experience_years, phone) values
  ('emp-101', 'Suresh Kumar', 'Senior Site Engineer (B.E. Civil)', 11, '+91 98450 22341'),
  ('emp-102', 'Ananya Deshmukh', 'Project Engineer (Structural)', 8, '+91 98801 44512'),
  ('emp-103', 'Karthik Reddy', 'Site Supervisor & Execution Lead', 9, '+91 97412 88903'),
  ('emp-104', 'Mohammed Irfan', 'Civil Site Engineer (Turnkey)', 6, '+91 99002 61745'),
  ('emp-105', 'Priya Nair', 'Quality & Finishing Engineer', 7, '+91 98456 30918'),
  ('emp-106', 'Ramesh Gowda', 'Lead Mason & Site Coordinator', 14, '+91 96114 77290')
on conflict (id) do nothing;

-- 5. Seed Initial Architects (safe to re-run)
insert into public.architects (id, name, role, experience_years, phone) values
  ('arc-201', 'Ar. Meenakshi Iyer', 'Principal Architect (B.Arch · Vastu)', 12, '+91 98452 70114'),
  ('arc-202', 'Ar. Siddharth Verma', 'Senior Residential Architect', 9, '+91 98804 51290'),
  ('arc-203', 'Ar. Kavya Shetty', 'Modern & Duplex Design Specialist', 7, '+91 97409 38821'),
  ('arc-204', 'Ar. Rohan Deshpande', 'Structural & Municipal Approval Lead', 10, '+91 99008 64312')
on conflict (id) do nothing;

-- 6. Seed Initial Vendors (safe to re-run)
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
