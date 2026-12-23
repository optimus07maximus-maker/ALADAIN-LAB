create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete set null,
  title text not null,
  content text not null default '',
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notes_title_length check (char_length(title) between 1 and 200),
  constraint notes_status_check check (status in ('draft', 'published', 'archived'))
);

create index notes_user_id_idx on public.notes (user_id);
create index notes_collection_id_idx on public.notes (collection_id);
create index notes_status_idx on public.notes (status);
create index notes_updated_at_idx on public.notes (updated_at desc);
create index notes_title_search_idx on public.notes using gin (to_tsvector('simple', title));
