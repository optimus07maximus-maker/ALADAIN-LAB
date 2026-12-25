create policy "Users can upload objects to their own private folders"
on storage.objects
for insert
to authenticated
with check (
  bucket_id in (
    'user-documents',
    'note-attachments',
    'product-images',
    'avatars'
  )
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Users can update objects in their own private folders"
on storage.objects
for update
to authenticated
using (
  bucket_id in (
    'user-documents',
    'note-attachments',
    'product-images',
    'avatars'
  )
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id in (
    'user-documents',
    'note-attachments',
    'product-images',
    'avatars'
  )
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Users can delete objects in their own private folders"
on storage.objects
for delete
to authenticated
using (
  bucket_id in (
    'user-documents',
    'note-attachments',
    'product-images',
    'avatars'
  )
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
