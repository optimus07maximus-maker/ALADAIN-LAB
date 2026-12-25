alter table public.user_roles
  drop constraint user_roles_role_check,
  add constraint user_roles_role_check
    check (role in ('admin', 'moderator', 'user'));

create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = 'moderator'
  );
$$;

revoke all on function public.is_moderator() from public, anon;
grant execute on function public.is_moderator() to authenticated, service_role;

alter table public.comments
  add column moderation_status text not null default 'approved',
  add constraint comments_moderation_status_check
    check (moderation_status in ('pending', 'approved', 'rejected'));

alter table public.comments
  alter column moderation_status set default 'pending';

create or replace function public.reset_comment_moderation_on_edit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.moderation_status = 'pending';
  return new;
end;
$$;

create trigger comments_reset_moderation_on_edit
before update of content on public.comments
for each row
when (old.content is distinct from new.content)
execute function public.reset_comment_moderation_on_edit();

alter table public.products
  drop constraint products_status_check,
  add constraint products_status_check
    check (status in ('draft', 'pending_review', 'published', 'rejected', 'archived'));

drop policy notes_insert on public.notes;
create policy notes_insert on public.notes
for insert to authenticated
with check (
  user_id = auth.uid()
  and (
    collection_id is null
    or exists (
      select 1
      from public.collections c
      where c.id = collection_id
        and c.user_id = auth.uid()
    )
  )
);

drop policy notes_update on public.notes;
create policy notes_update on public.notes
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (
  (user_id = auth.uid() or public.is_admin())
  and (
    collection_id is null
    or exists (
      select 1
      from public.collections c
      where c.id = collection_id
        and (c.user_id = auth.uid() or public.is_admin())
    )
  )
);

drop policy comments_select on public.comments;
create policy comments_select on public.comments
for select to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1
    from public.notes n
    where n.id = note_id
      and n.user_id = auth.uid()
  )
  or public.is_admin()
  or (moderation_status = 'pending' and public.is_moderator())
);

drop policy comments_insert on public.comments;
create policy comments_insert on public.comments
for insert to authenticated
with check (
  user_id = auth.uid()
  and moderation_status = 'pending'
  and exists (
    select 1
    from public.notes n
    where n.id = note_id
      and n.user_id = auth.uid()
  )
);

drop policy comments_update on public.comments;
create policy comments_update on public.comments
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (
  public.is_admin()
  or (
    user_id = auth.uid()
    and exists (
      select 1
      from public.notes n
      where n.id = note_id
        and n.user_id = auth.uid()
    )
  )
);

revoke insert, update on table public.comments from authenticated;
grant insert (note_id, user_id, content) on table public.comments to authenticated;
grant update (content) on table public.comments to authenticated;

drop policy attachments_update on public.attachments;
create policy attachments_update on public.attachments
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (
  (user_id = auth.uid() or public.is_admin())
  and exists (
    select 1
    from public.notes n
    where n.id = note_id
      and (n.user_id = auth.uid() or public.is_admin())
  )
);

revoke insert, update, delete on table public.attachments from authenticated;

drop policy products_select on public.products;
create policy products_select on public.products
for select to authenticated
using (
  status = 'published'
  or seller_id = auth.uid()
  or public.is_admin()
  or (status = 'pending_review' and public.is_moderator())
);

revoke insert, update on table public.products from authenticated;
grant insert (seller_id, category_id, name, slug, description, price, currency, stock_quantity)
  on table public.products to authenticated;
grant update (category_id, name, slug, description, price, currency, stock_quantity)
  on table public.products to authenticated;

drop policy product_images_select on public.product_images;
create policy product_images_select on public.product_images
for select to authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_id
      and (
        p.status = 'published'
        or p.seller_id = auth.uid()
        or public.is_admin()
        or (p.status = 'pending_review' and public.is_moderator())
      )
  )
);

revoke insert, update, delete on table public.product_images from authenticated;

drop policy activity_logs_insert on public.activity_logs;
revoke insert, update, delete on table public.activity_logs from authenticated;

create or replace function public.submit_product_for_review(
  p_product_id uuid,
  p_seller_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.products
  set status = 'pending_review'
  where id = p_product_id
    and seller_id = p_seller_id
    and status in ('draft', 'rejected');

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'Product cannot be submitted for review';
  end if;
end;
$$;

create or replace function public.moderate_product(
  p_product_id uuid,
  p_actor_id uuid,
  p_approved boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  product_category_id uuid;
begin
  if not exists (
    select 1
    from public.user_roles
    where user_id = p_actor_id
      and role in ('moderator', 'admin')
  ) then
    raise exception using
      errcode = '42501',
      message = 'Moderator role required';
  end if;

  select category_id
  into product_category_id
  from public.products
  where id = p_product_id
    and status = 'pending_review'
  for update;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'Product is not pending review';
  end if;

  if p_approved then
    if product_category_id is null then
      raise exception using
        errcode = '23514',
        message = 'A category is required before publication';
    end if;

    perform 1
    from public.product_images
    where product_id = p_product_id
      and is_primary
      and storage_path is not null
      and btrim(storage_path) <> ''
    for share;

    if not found then
      raise exception using
        errcode = '23514',
        message = 'A primary stored image is required before publication';
    end if;

    update public.products
    set status = 'published'
    where id = p_product_id;
  else
    update public.products
    set status = 'rejected'
    where id = p_product_id;
  end if;
end;
$$;

create or replace function public.moderate_comment(
  p_comment_id uuid,
  p_actor_id uuid,
  p_approved boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.user_roles
    where user_id = p_actor_id
      and role in ('moderator', 'admin')
  ) then
    raise exception using
      errcode = '42501',
      message = 'Moderator role required';
  end if;

  update public.comments
  set moderation_status = case when p_approved then 'approved' else 'rejected' end
  where id = p_comment_id
    and moderation_status = 'pending';

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'Comment is not pending moderation';
  end if;
end;
$$;

revoke all on function public.submit_product_for_review(uuid, uuid) from public, anon, authenticated;
revoke all on function public.moderate_product(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.moderate_comment(uuid, uuid, boolean) from public, anon, authenticated;

grant execute on function public.submit_product_for_review(uuid, uuid) to service_role;
grant execute on function public.moderate_product(uuid, uuid, boolean) to service_role;
grant execute on function public.moderate_comment(uuid, uuid, boolean) to service_role;
