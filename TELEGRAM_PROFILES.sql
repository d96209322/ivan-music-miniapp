create table if not exists public.telegram_profiles (
  telegram_id text primary key,
  first_name text not null default '',
  last_name text not null default '',
  username text not null default '',
  photo_url text not null default '',
  updated_at timestamptz not null default now()
);
-- Keep this table private: no client-side policies are enabled. The server writes using the service role key.
alter table public.telegram_profiles enable row level security;
