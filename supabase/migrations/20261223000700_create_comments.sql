create table public.comments (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint comments_content_length check (char_length(content) between 1 and 5000)
);

create index comments_note_id_idx on public.comments (note_id);
create index comments_user_id_idx on public.comments (user_id);
create index comments_created_at_idx on public.comments (created_at desc);
