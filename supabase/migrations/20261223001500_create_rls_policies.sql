-- Profiles
create policy profiles_select on public.profiles
for select to authenticated
using (id = auth.uid() or public.is_admin());

create policy profiles_update on public.profiles
for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- Roles: users can inspect their own role; only admins manage assignments
create policy user_roles_select on public.user_roles
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy user_roles_admin_insert on public.user_roles
for insert to authenticated
with check (public.is_admin());

create policy user_roles_admin_update on public.user_roles
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy user_roles_admin_delete on public.user_roles
for delete to authenticated
using (public.is_admin());

-- Collections
create policy collections_select on public.collections
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy collections_insert on public.collections
for insert to authenticated
with check (user_id = auth.uid());

create policy collections_update on public.collections
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy collections_delete on public.collections
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

-- Notes
create policy notes_select on public.notes
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy notes_insert on public.notes
for insert to authenticated
with check (user_id = auth.uid());

create policy notes_update on public.notes
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy notes_delete on public.notes
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

-- Tags
create policy tags_select on public.tags
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy tags_insert on public.tags
for insert to authenticated
with check (user_id = auth.uid());

create policy tags_update on public.tags
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy tags_delete on public.tags
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

-- N-N relations
create policy note_tags_select on public.note_tags
for select to authenticated
using (
  exists (
    select 1 from public.notes n
    where n.id = note_id
      and (n.user_id = auth.uid() or public.is_admin())
  )
);

create policy note_tags_insert on public.note_tags
for insert to authenticated
with check (
  exists (
    select 1 from public.notes n
    where n.id = note_id and n.user_id = auth.uid()
  )
  and exists (
    select 1 from public.tags t
    where t.id = tag_id and t.user_id = auth.uid()
  )
);

create policy note_tags_delete on public.note_tags
for delete to authenticated
using (
  exists (
    select 1 from public.notes n
    where n.id = note_id
      and (n.user_id = auth.uid() or public.is_admin())
  )
);

-- Comments
create policy comments_select on public.comments
for select to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.notes n
    where n.id = note_id and n.user_id = auth.uid()
  )
  or public.is_admin()
);

create policy comments_insert on public.comments
for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.notes n
    where n.id = note_id and n.user_id = auth.uid()
  )
);

create policy comments_update on public.comments
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy comments_delete on public.comments
for delete to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.notes n
    where n.id = note_id and n.user_id = auth.uid()
  )
  or public.is_admin()
);

-- Attachments
create policy attachments_select on public.attachments
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy attachments_insert on public.attachments
for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.notes n
    where n.id = note_id and n.user_id = auth.uid()
  )
);

create policy attachments_update on public.attachments
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy attachments_delete on public.attachments
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

-- Categories
create policy categories_select on public.categories
for select to authenticated
using (true);

create policy categories_admin_insert on public.categories
for insert to authenticated
with check (public.is_admin());

create policy categories_admin_update on public.categories
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy categories_admin_delete on public.categories
for delete to authenticated
using (public.is_admin());

-- Products
create policy products_select on public.products
for select to authenticated
using (
  status = 'published'
  or seller_id = auth.uid()
  or public.is_admin()
);

create policy products_insert on public.products
for insert to authenticated
with check (seller_id = auth.uid());

create policy products_update on public.products
for update to authenticated
using (seller_id = auth.uid() or public.is_admin())
with check (seller_id = auth.uid() or public.is_admin());

create policy products_delete on public.products
for delete to authenticated
using (seller_id = auth.uid() or public.is_admin());

-- Product images
create policy product_images_select on public.product_images
for select to authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (
        p.status = 'published'
        or p.seller_id = auth.uid()
        or public.is_admin()
      )
  )
);

create policy product_images_insert on public.product_images
for insert to authenticated
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (p.seller_id = auth.uid() or public.is_admin())
  )
);

create policy product_images_update on public.product_images
for update to authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (p.seller_id = auth.uid() or public.is_admin())
  )
)
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (p.seller_id = auth.uid() or public.is_admin())
  )
);

create policy product_images_delete on public.product_images
for delete to authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (p.seller_id = auth.uid() or public.is_admin())
  )
);

-- Activity logs
create policy activity_logs_select on public.activity_logs
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy activity_logs_insert on public.activity_logs
for insert to authenticated
with check (user_id = auth.uid());
