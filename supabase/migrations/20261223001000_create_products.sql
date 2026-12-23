create table public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null,
  description text,
  price numeric(12,2) not null,
  currency char(3) not null default 'EUR',
  stock_quantity integer not null default 0,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_length check (char_length(name) between 1 and 180),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint products_slug_unique unique (slug),
  constraint products_price_check check (price >= 0),
  constraint products_currency_check check (char_length(currency) = 3),
  constraint products_stock_check check (stock_quantity >= 0),
  constraint products_status_check check (status in ('draft', 'published', 'archived'))
);

create index products_seller_id_idx on public.products (seller_id);
create index products_category_id_idx on public.products (category_id);
create index products_status_idx on public.products (status);
create index products_created_at_idx on public.products (created_at desc);
