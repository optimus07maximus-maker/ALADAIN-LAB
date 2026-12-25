drop policy attachments_insert on public.attachments;
create policy attachments_insert on public.attachments
for insert to authenticated
with check (
  user_id = auth.uid()
  and file_path ~ (
    '^' || auth.uid()::text || '/' || note_id::text
    || '/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
  )
  and exists (
    select 1
    from public.notes n
    where n.id = note_id
      and n.user_id = auth.uid()
  )
  and exists (
    select 1
    from storage.objects o
    where o.bucket_id = 'note-attachments'
      and o.name = file_path
  )
);

grant insert (user_id, note_id, file_name, file_path, mime_type, file_size)
  on table public.attachments to authenticated;
