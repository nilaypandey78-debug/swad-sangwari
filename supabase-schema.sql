-- ============================================================================
-- Swad Sangwari — Supabase Database Schema & Realtime Setup
-- Run this once in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Project ID: durjouuaahqbphobhoof
-- ============================================================================

-- 1. Sequence for unique sequential order numbers (SS-101, SS-102, ...)
create sequence if not exists public.swad_order_seq start with 101;

-- 2. Categories
create table if not exists public.swad_categories (
  id text primary key,
  name text not null,
  notes jsonb,
  sort_order int not null default 0
);

-- 3. Menu Items (with live In Stock / Out of Stock sync)
create table if not exists public.swad_menu_items (
  id text primary key,
  name text not null,
  category_id text not null references public.swad_categories(id) on delete cascade,
  category_name text not null,
  prices jsonb not null,
  portion_labels jsonb,
  description text,
  note text,
  available boolean not null default true,
  popular boolean not null default false,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- 4. Dining Tables (T1 - T10+)
create table if not exists public.swad_tables (
  id text primary key,
  number int not null,
  label text not null,
  capacity int not null default 4,
  zone text not null default 'Main Hall',
  status text not null default 'available'
    check (status in ('available','occupied','ordering','preparing','ready','bill_requested')),
  active_order_ids jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. Orders (Dine-In Table QR, Self Pickup, and Waiter Pad)
create table if not exists public.swad_orders (
  id text primary key,
  order_number text not null unique,
  type text not null check (type in ('dine-in', 'takeaway')),
  source text,
  waiter_name text,
  table_id text,
  table_label text,
  customer_name text,
  customer_phone text,
  pickup_time text,
  payment_method text check (payment_method is null or payment_method = 'pay_at_counter'),
  notes text,
  items jsonb not null,
  subtotal numeric not null default 0,
  packaging_fee numeric not null default 0,
  total numeric not null default 0,
  status text not null default 'pending'
    check (status in ('pending','confirmed','preparing','ready','served','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_swad_orders_created_at on public.swad_orders (created_at desc);
create index if not exists idx_swad_orders_table_id on public.swad_orders (table_id);

-- 6. Guest Reviews
create table if not exists public.swad_reviews (
  id text primary key,
  name text not null,
  locality text not null,
  rating int not null check (rating between 1 and 5),
  dish text not null,
  quote text not null,
  created_at timestamptz not null default now()
);

-- 7. Table Games Leaderboard
create table if not exists public.swad_game_scores (
  id text primary key,
  game_id text not null check (game_id in ('catcher','memory_easy','memory_classic','tictactoe')),
  player_name text not null,
  table_label text,
  score int not null,
  metric_label text not null,
  created_at timestamptz not null default now()
);

-- 8. Atomic RPC for guaranteed unique order numbers across all devices
create or replace function public.next_swad_order_number()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  next_val bigint;
begin
  next_val := nextval('public.swad_order_seq');
  return 'SS-' || next_val::text;
end;
$$;

grant execute on function public.next_swad_order_number() to anon, authenticated;

-- 9. Grants & Row Level Security (RLS)
-- NOTE: New Supabase projects restrict default table privileges on `public` for
-- `anon` / `authenticated` roles, so explicit GRANTs are required alongside RLS.
-- Policies below allow the restaurant web app and Staff Portal to read/write
-- directly using your publishable key (no Supabase user login required yet).
-- You can tighten write policies later by enabling Supabase Auth for staff accounts.
grant usage on schema public to anon, authenticated;
grant usage, select on sequence public.swad_order_seq to anon, authenticated;

grant select, insert, update, delete on table public.swad_categories to anon, authenticated;
grant select, insert, update, delete on table public.swad_menu_items to anon, authenticated;
grant select, insert, update, delete on table public.swad_tables to anon, authenticated;
grant select, insert, update, delete on table public.swad_orders to anon, authenticated;
grant select, insert, update, delete on table public.swad_reviews to anon, authenticated;
grant select, insert, update, delete on table public.swad_game_scores to anon, authenticated;

alter table public.swad_categories enable row level security;
alter table public.swad_menu_items enable row level security;
alter table public.swad_tables enable row level security;
alter table public.swad_orders enable row level security;
alter table public.swad_reviews enable row level security;
alter table public.swad_game_scores enable row level security;

drop policy if exists "swad_categories_all" on public.swad_categories;
create policy "swad_categories_all" on public.swad_categories for all to anon, authenticated using (true) with check (true);

drop policy if exists "swad_menu_items_all" on public.swad_menu_items;
create policy "swad_menu_items_all" on public.swad_menu_items for all to anon, authenticated using (true) with check (true);

drop policy if exists "swad_tables_all" on public.swad_tables;
create policy "swad_tables_all" on public.swad_tables for all to anon, authenticated using (true) with check (true);

drop policy if exists "swad_orders_all" on public.swad_orders;
create policy "swad_orders_all" on public.swad_orders for all to anon, authenticated using (true) with check (true);

drop policy if exists "swad_reviews_all" on public.swad_reviews;
create policy "swad_reviews_all" on public.swad_reviews for all to anon, authenticated using (true) with check (true);

drop policy if exists "swad_game_scores_all" on public.swad_game_scores;
create policy "swad_game_scores_all" on public.swad_game_scores for all to anon, authenticated using (true) with check (true);

-- 10. Seed the 10 initial dining tables (idempotent)
insert into public.swad_tables (id, number, label, capacity, zone, status, active_order_ids)
values
  ('T1', 1, 'Table 1', 4, 'Main Hall', 'available', '[]'::jsonb),
  ('T2', 2, 'Table 2', 4, 'Main Hall', 'available', '[]'::jsonb),
  ('T3', 3, 'Table 3', 2, 'Window Side', 'available', '[]'::jsonb),
  ('T4', 4, 'Table 4', 4, 'Window Side', 'available', '[]'::jsonb),
  ('T5', 5, 'Table 5', 6, 'Family Corner', 'available', '[]'::jsonb),
  ('T6', 6, 'Table 6', 6, 'Family Corner', 'available', '[]'::jsonb),
  ('T7', 7, 'Table 7', 4, 'Main Hall', 'available', '[]'::jsonb),
  ('T8', 8, 'Table 8', 8, 'Celebration Booth', 'available', '[]'::jsonb),
  ('T9', 9, 'Table 9', 2, 'Window Side', 'available', '[]'::jsonb),
  ('T10', 10, 'Table 10', 4, 'Main Hall', 'available', '[]'::jsonb)
on conflict (id) do nothing;

-- 11. Enable Realtime broadcasting on live restaurant tables (idempotent)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'swad_orders',
    'swad_tables',
    'swad_menu_items',
    'swad_reviews',
    'swad_game_scores'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;
