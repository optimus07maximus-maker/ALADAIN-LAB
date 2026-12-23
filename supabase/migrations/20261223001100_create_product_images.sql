create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  storage_path text,
  is_primary boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint product_images_order_check check (display_order >= 0),
  constraint product_images_storage_path_unique unique (storage_path)
);

create unique index product_images_one_primary_per_product
  on public.product_images (product_id)
  where is_primary;

create index product_images_product_order_idx
  on public.product_images (product_id, display_order);
