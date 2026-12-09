-- Migration: Add rating column to public.vendors
-- Run this in Supabase Dashboard -> SQL Editor -> New Query

alter table public.vendors
  add column if not exists rating numeric(2,1) not null default 4.5
  check (rating >= 1.0 and rating <= 5.0);

-- Ensure update policy exists for live rating updates
drop policy if exists "Allow public update vendors" on public.vendors;
create policy "Allow public update vendors"
  on public.vendors for update using (true);

-- Populate realistic ratings for existing seeded vendors
update public.vendors set rating = 4.8 where id = 'ven-cement';
update public.vendors set rating = 4.7 where id = 'ven-steel';
update public.vendors set rating = 4.5 where id = 'ven-bricks';
update public.vendors set rating = 4.9 where id = 'ven-tiles';
update public.vendors set rating = 4.6 where id = 'ven-paint';
update public.vendors set rating = 4.8 where id = 'ven-upvc';
update public.vendors set rating = 4.7 where id = 'ven-doors';
update public.vendors set rating = 4.4 where id = 'ven-grill';
update public.vendors set rating = 4.8 where id = 'ven-plumbing';
update public.vendors set rating = 4.7 where id = 'ven-electrical';
