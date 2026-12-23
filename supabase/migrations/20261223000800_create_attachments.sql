create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  note_id uuid not null references public.notes(id) on delete cascade,
  file_name text not null,
  file_path text not null,
  mime_type text not null,
  file_size bigint not null,
  created_at timestamptz not null default now(),
  constraint attachments_file_name_length check (char_length(file_name) between 1 and 255),
  constraint attachments_file_size_check check (file_size >= 0),
  constraint attachments_file_path_unique unique (file_path)
);

create index attachments_user_id_idx on public.attachments (user_id);
create index attachments_note_id_idx on public.attachments (note_id);
