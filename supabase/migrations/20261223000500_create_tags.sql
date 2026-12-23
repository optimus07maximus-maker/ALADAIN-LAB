create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  constraint tags_name_length check (char_length(name) between 1 and 50),
  constraint tags_user_name_unique unique (user_id, name)
);

create index tags_user_id_idx on public.tags (user_id);
