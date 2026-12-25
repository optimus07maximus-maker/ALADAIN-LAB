grant select, delete on table public.collections to authenticated;
grant insert (user_id, name, description) on table public.collections to authenticated;
grant update (name, description) on table public.collections to authenticated;

grant select, delete on table public.tags to authenticated;
grant insert (user_id, name) on table public.tags to authenticated;
grant update (name) on table public.tags to authenticated;

grant select, delete on table public.notes to authenticated;
grant insert (user_id, title, content, collection_id) on table public.notes to authenticated;
grant update (title, content, status, collection_id) on table public.notes to authenticated;

grant select on table public.note_tags to authenticated;

grant select on table public.profiles to authenticated;
grant update (full_name, username, phone) on table public.profiles to authenticated;
grant select on table public.user_roles to authenticated;

grant select, delete on table public.categories to authenticated;
grant insert (name, slug, description) on table public.categories to authenticated;
grant update (name, slug, description) on table public.categories to authenticated;

grant select on table public.attachments to authenticated;
