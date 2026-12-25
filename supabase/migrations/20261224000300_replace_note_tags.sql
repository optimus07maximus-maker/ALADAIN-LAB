create or replace function public.replace_note_tags(
  p_note_id uuid,
  p_tag_ids uuid[]
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if p_tag_ids is null then
    raise exception using
      errcode = '22004',
      message = 'Tag IDs cannot be null';
  end if;

  delete from public.note_tags
  where note_id = p_note_id;

  insert into public.note_tags (note_id, tag_id)
  select p_note_id, selected.tag_id
  from pg_catalog.unnest(p_tag_ids) as selected(tag_id);
end;
$$;

revoke all on function public.replace_note_tags(uuid, uuid[]) from public, anon;
grant execute on function public.replace_note_tags(uuid, uuid[]) to authenticated;
