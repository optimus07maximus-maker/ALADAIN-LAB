create table public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint collections_name_length check (char_length(name) between 1 and 120)
);

create index collections_user_id_idx on public.collections (user_id);
create index collections_updated_at_idx on public.collections (updated_at desc);
