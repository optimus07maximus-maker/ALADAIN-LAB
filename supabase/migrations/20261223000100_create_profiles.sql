create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text,
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (
    username is null or (char_length(username) between 3 and 50)
  )
);

create unique index profiles_username_uidx
  on public.profiles (lower(username))
  where username is not null;

create index profiles_created_at_idx
  on public.profiles (created_at desc);
