# Modèle de données ALADAIN LAB

Les migrations Supabase sont placées dans `supabase/migrations/` et sont prévues
pour être exécutées dans l'ordre lexicographique. Elles ne sont ni appliquées ni
poussées vers une base distante par ce dépôt.

## Identité

### `profiles`

Extension publique du compte Supabase Auth. `id` est une clé primaire qui référence
`auth.users(id)` avec suppression en cascade.

| Colonne | Type | Rôle |
|---|---|---|
| `id` | UUID | Identité du profil |
| `full_name` | TEXT | Nom affiché |
| `username` | TEXT | Identifiant optionnel unique, insensible à la casse |
| `avatar_url` | TEXT | URL future de l'avatar |
| `phone` | TEXT | Téléphone optionnel |
| `created_at` | TIMESTAMPTZ | Date de création |
| `updated_at` | TIMESTAMPTZ | Date de modification |

### `user_roles`

Associe les rôles au profil. L'unicité `(user_id, role)` empêche les doublons.
Les valeurs sont limitées à `user`, `moderator` et `admin`. Cette table est indépendante de
`auth.users` : elle fournit l'autorisation applicative, tandis que Supabase Auth
fournit l'identité.

## Contenus

### `collections`

Une collection appartient à un utilisateur. Les notes peuvent être hors collection
grâce à `collection_id` nullable. La suppression d'une collection ne supprime pas
ses notes, elle remet simplement `collection_id` à NULL.

### `notes`

Une note appartient à un utilisateur et peut référencer une collection. Les
statuts autorisés sont `draft`, `published` et `archived`. Même si le statut
`published` existe, les politiques RLS actuelles restent privées : seule leur
publication commerciale serait globale dans une prochaine phase.

### `tags` et `note_tags`

`tags` appartient à un utilisateur. `note_tags` est la relation N-N entre notes
et tags. Sa clé primaire composite empêche le même tag d'être attribué deux fois
à une même note. Les politiques exigent que la note et le tag appartiennent à
l'utilisateur courant. Le remplacement d'une liste de tags s'effectue par la
fonction `replace_note_tags` sous le JWT utilisateur; PostgreSQL applique les
politiques RLS aux suppressions et insertions dans la même transaction.

### `comments`

Un commentaire appartient à un utilisateur et référence une note. Une règle
restreint les nouveaux commentaires aux notes possédées par l'utilisateur. Les
nouveaux commentaires entrent dans la file de modération; les commentaires
existants sont considérés comme approuvés. Un changement de contenu les renvoie
en modération.

## Fichiers

### `attachments`

Stocke les métadonnées des fichiers, pas leur octet. `file_path` pointe vers
Supabase Storage. `file_size` utilise un entier 64 bits et une contrainte empêche
les tailles négatives. Les associations doivent appartenir à une note possédée
par l'utilisateur. Les clients ne peuvent pas écrire directement les métadonnées;
le backend les crée et vérifie l'objet Storage correspondant.

Les buckets `user-documents`, `note-attachments`, `product-images` et `avatars`
sont privés et limitent les types MIME et tailles selon leur usage. Le premier
segment du chemin Storage est l'UUID du propriétaire. La politique de lecture
autorise uniquement un utilisateur authentifié à lire ses objets sous ce
préfixe. Les écritures restent backend-only : Express valide le JWT, le
propriétaire, les limites métier et les métadonnées avant d'utiliser Storage.
Les prévisualisations et téléchargements passent par des URL signées créées par
le backend.

## Catalogue

### `categories`

Référentiel partagé. Son `slug` est unique et limité à des minuscules séparées
par des tirets. Les catégories sont lisibles par les utilisateurs authentifiés
et modifiables par les administrateurs.

### `products`

`seller_id` référence le vendeur. `category_id` est nullable pour autoriser une
phase de migration ou une création sans catégorie. Le prix est `NUMERIC(12,2)`,
jamais un `FLOAT`. Les contraintes vérifient le prix, le stock et le statut.
La suppression d'un vendeur est actuellement interdite par `ON DELETE RESTRICT`
tant que des produits existent. Les produits suivent `draft`, `pending_review`,
`published`, `rejected` et `archived`. La soumission et la décision de publication
sont des fonctions réservées au backend; l'approbation exige une catégorie et
une image principale avec chemin Storage.

### `product_images`

Une image référence un produit. `storage_path` conserve le chemin de l'objet
Storage. Seul le backend écrit ces métadonnées après validation du fichier.
L'index unique partiel garantit qu'un seul objet peut être primaire par produit.

## Journalisation

### `activity_logs`

Les événements sont décrits par `action`, `entity_type`, `entity_id` et
`metadata` JSONB. `user_id` devient NULL si le profil est supprimé afin de
conserver une partie de l'historique. Cette stratégie est volontairement plus
simple que un journal immutable de production.

## Relations principales

```text
auth.users 1 --- 1 profiles
profiles   1 --- N collections
profiles   1 --- N notes
collections 1 --- N notes
profiles   1 --- N tags
notes      N --- N tags via note_tags
notes      1 --- N comments
profiles   1 --- N comments
profiles   1 --- N attachments
notes      1 --- N attachments
profiles   1 --- N products
categories 1 --- N products
products   1 --- N product_images
profiles   1 --- N activity_logs
```

## Mise à jour automatique des dates

Les colonnes `updated_at` sont modifiées par le déclencheur `set_updated_at_*`
et la fonction `public.set_updated_at()`. Cette fonction utilise
`SECURITY INVOKER` implicitement et force `search_path = ''`, ce qui limite les
risques de résolution accidentelle d'un autre schéma.

## Création du profil

Le déclencheur `on_auth_user_created` sur `auth.users` appelle
`public.handle_new_auth_user()`. Cette fonction `SECURITY DEFINER` est justifiée :
PostgreSQL doit écrire dans les tables publiques juste après l'inscription Auth,
avant qu'une session applicative complète existe.

Elle crée :

1. la ligne `profiles` correspondant à l'utilisateur ;
2. le rôle initial `user`.

Elle force `search_path = ''`, est révoquée pour les rôles publics, anon et
authenticated, et utilise `ON CONFLICT` pour rester idempotente. La création
d'admin reste volontairement externe et doit être effectuée par une procédure
revue, pas par le frontend.

## RLS

Toutes les tables sont sous RLS. Le frontend ne transmet jamais un contrôle
d'utilisateur au moteur SQL : les politiques utilisent `auth.uid()`.

### `is_admin`

`public.is_admin()` est une fonction `SECURITY DEFINER` lisant `user_roles`. Elle
évite les politiques récursives : les fonctions à privilèges limités sont
typiquement plus sûres ici qu'une sous-requête directe sur une table elle-même
protégée par RLS. Elle est accordée uniquement à `authenticated`.

Les compromis actuels sont :

- les notes restent privées même avec un statut `published` ;
- les commentaires sont limités aux notes possédées ;
- les produits publiés sont lisibles mais leur gestion reste réservée au vendeur ;
- les modérateurs voient seulement les produits en attente et les commentaires
  en attente; ils ne reçoivent pas l'accès aux notes privées ;
- les catégories sont lisibles aux utilisateurs authentifiés ;
- les journaux sont en lecture selon leur propriétaire et ne sont pas insérables
  directement par les utilisateurs authentifiés; le backend les écrit côté serveur ;
- les administrateurs peuvent gérer les rôles via des politiques RLS, avec une
  validation backend ou SQL recommandée avant toute promotion.

## Seed

`supabase/seed.sql` crée trois catégories de référence. Les trois produits de
démonstration sont insérés uniquement si au moins un profil réel existe déjà ;
ils restent liés au premier profil le plus ancien. Ils sont créés en statut
`draft`, sans créer de faux utilisateurs ni de faux comptes Auth. Cette règle
évite une base d'exemple invalidement reliée à des données personnelles fictives.

## Ordre des migrations

1. Tables d'identité.
2. Tables de contenu.
3. Tables de fichiers.
4. Tables commerciales.
5. Journalisation.
6. Fonctions, déclencheurs et profil automatique.
7. Activation RLS.
8. Politiques RLS.

Les dépendances principales sont `profiles -> user_roles`, `collections -> notes`,
`notes/tags -> note_tags`, `notes -> comments/attachments`,
`categories -> products -> product_images`.
