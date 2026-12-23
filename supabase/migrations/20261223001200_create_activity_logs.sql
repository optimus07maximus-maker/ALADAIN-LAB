create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint activity_logs_action_length check (char_length(action) between 1 and 100),
  constraint activity_logs_entity_length check (char_length(entity_type) between 1 and 100)
);

create index activity_logs_user_id_idx on public.activity_logs (user_id);
create index activity_logs_created_at_idx on public.activity_logs (created_at desc);
create index activity_logs_entity_idx
  on public.activity_logs (entity_type, entity_id);
create index activity_logs_metadata_gin_idx
  on public.activity_logs using gin (metadata);
