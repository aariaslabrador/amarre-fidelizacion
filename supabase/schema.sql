-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  role text not null default 'client' check (role in ('client', 'admin')),
  points integer not null default 0,
  total_visits integer not null default 0,
  referral_code text unique not null,
  referred_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- Stamp cards
create table public.stamp_cards (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  stamps integer not null default 0 check (stamps >= 0 and stamps <= 10),
  redeemed boolean not null default false,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Rewards catalog
create table public.rewards (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  emoji text not null default '🎁',
  points_cost integer not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Redemptions
create table public.redemptions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  reward_id uuid references public.rewards(id) not null,
  points_spent integer not null,
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.stamp_cards enable row level security;
alter table public.rewards enable row level security;
alter table public.redemptions enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update all profiles" on public.profiles for update using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Allow insert on register" on public.profiles for insert with check (auth.uid() = id);

-- Stamp cards policies
create policy "Users can view own cards" on public.stamp_cards for select using (auth.uid() = user_id);
create policy "Admins can do all on stamp_cards" on public.stamp_cards for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Users can insert own cards" on public.stamp_cards for insert with check (auth.uid() = user_id);

-- Rewards policies
create policy "Anyone authenticated can view active rewards" on public.rewards for select using (auth.role() = 'authenticated');
create policy "Admins can manage rewards" on public.rewards for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Redemptions policies
create policy "Users can view own redemptions" on public.redemptions for select using (auth.uid() = user_id);
create policy "Users can insert own redemptions" on public.redemptions for insert with check (auth.uid() = user_id);
create policy "Admins can view all redemptions" on public.redemptions for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Seed default rewards
insert into public.rewards (name, description, emoji, points_cost) values
  ('Shisha gratis', 'Una shisha de cualquier sabor', '🪝', 500),
  ('Bebida de cortesía', 'Refresco o agua gratis', '🥤', 150),
  ('Descuento 20%', '20% de descuento en tu próxima visita', '💸', 300),
  ('Noche VIP', 'Mesa reservada + shisha premium', '👑', 1000);
