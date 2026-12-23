-- Reference data only. This seed intentionally contains no auth.users or profiles.
-- It also avoids creating seller-owned products because a product requires a real
-- authenticated profile. Add demo products later after at least one real account
-- has been registered and its profile has been created by the auth trigger.

insert into public.categories (name, slug, description)
values
  ('Outils', 'outils', 'Outils et ressources pour les projets techniques'),
  ('Apprentissage', 'apprentissage', 'Supports de cours et ressources pédagogiques'),
  ('Informatique', 'informatique', 'Matériel, logiciels et contenus informatiques')
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  updated_at = now();

-- Optional demo products: they are inserted only when at least one real profile
-- already exists. No auth.user or profile is fabricated, and reruns are stable.
insert into public.products (
  seller_id,
  category_id,
  name,
  slug,
  description,
  price,
  currency,
  stock_quantity,
  status
)
select
  seller.id,
  category.id,
  demo.name,
  demo.slug,
  demo.description,
  demo.price,
  'EUR',
  demo.stock_quantity,
  'draft'
from (
  select id
  from public.profiles
  order by created_at
  limit 1
) seller
cross join lateral (
  values
    (
      'Kit pédagogique ALADAIN',
      'kit-pedagogique-aladain',
      'Produit de démonstration pour tester le catalogue.',
      49.90::numeric,
      10
    ),
    (
      'Guide Full-Stack',
      'guide-full-stack',
      'Support de démonstration pour les parcours techniques.',
      29.50::numeric,
      25
    ),
    (
      'Notebook technique',
      'notebook-technique',
      'Cahier numérique de démonstration.',
      12.00::numeric,
      50
    )
) as demo(name, slug, description, price, stock_quantity)
cross join lateral (
  select id
  from public.categories
  where slug = 'apprentissage'
  limit 1
) category
on conflict (slug) do update
set
  description = excluded.description,
  price = excluded.price,
  stock_quantity = excluded.stock_quantity,
  updated_at = now();
