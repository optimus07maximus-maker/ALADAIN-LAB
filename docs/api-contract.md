# Contrat API - Phase 1

## GET /api/v1/health

Réponse réussie :

```json
{
  "status": "ok",
  "service": "aladain-lab-api",
  "timestamp": "2026-12-23T16:00:00.000Z"
}
```

## GET /api/v1/auth/me

Endpoint protégé. Le client transmet le JWT Supabase dans l'en-tête :

```text
Authorization: Bearer <access_token>
```

Réponse réussie :

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "authRole": "authenticated"
    }
  }
}
```

Le claim `authRole` désigne le rôle Supabase Auth et n'est pas un rôle
applicatif. Les permissions applicatives sont lues séparément depuis
`user_roles`.

## Notes

Toutes les routes Notes exigent `Authorization: Bearer <access_token>`. L'API
derive l'identifiant utilisateur du JWT vérifié; `user_id` n'est jamais accepté
dans les payloads d'écriture. Les lectures et écritures utilisent le JWT de
l'utilisateur afin que les politiques RLS restent actives.

### GET /api/v1/notes

Paramètres optionnels : `page` (1 par défaut), `pageSize` (20 par défaut, maximum
100), `q` (recherche dans le titre), `status` (`draft`, `published`, `archived`),
`sort` (`created_at` ou `updated_at`) et `order` (`asc` ou `desc`).

La réponse contient `data.items` et `data.pagination` (`page`, `pageSize`,
`total`).

### POST /api/v1/notes

Crée un brouillon. Corps accepté :

```json
{
  "title": "Titre",
  "content": "Contenu facultatif"
}
```

Répond `201` avec `data.note`.

### GET /api/v1/notes/:id

Retourne `data.note`; une note absente ou appartenant à un autre utilisateur
répond `404`.

### PATCH /api/v1/notes/:id

Modifie `title`, `content` et/ou `status`. Les payloads vides et les champs
inconnus, notamment `user_id`, sont rejetés.

Le statut peut être `draft`, `published` ou `archived`. La Vue d’ensemble
affiche les notes `published` du propriétaire connecté; si une image est jointe,
la première image est utilisée comme couverture via une URL signée temporaire.
La publication ne rend pas les notes publiques aux autres comptes.

### DELETE /api/v1/notes/:id

Supprime la note de l'utilisateur courant et répond `204`. Une note absente ou
appartenant à un autre utilisateur répond `404`.

Les notes peuvent être associées à une collection avec `collection_id` lors de la
création ou de la modification. L'API et RLS vérifient que cette collection
appartient au même utilisateur.

### GET /api/v1/notes/:id/tags et PUT /api/v1/notes/:id/tags

Lis ou remplace les tags d'une note appartenant à l'utilisateur. Le corps du PUT
est `{ "tag_ids": ["uuid", "..."] }`; les identifiants doivent être uniques et
les tags doivent appartenir au même utilisateur. Un tableau vide retire les
associations. Le remplacement utilise la fonction SQL `replace_note_tags` pour
que la suppression et la réinsertion des relations s'exécutent dans une seule
transaction.

### GET /api/v1/notes/:id/attachments et POST /api/v1/notes/:id/attachments

Les routes exigent le JWT Supabase de l'utilisateur et vérifient que la note lui
appartient. GET retourne les métadonnées et des URL signées temporaires. POST
reçoit les octets du fichier dans le corps de la requête, le nom via le paramètre
`name` et le type MIME dans `Content-Type`. Types acceptés : JPEG, PNG, WebP,
PDF, TXT, DOC et DOCX; taille maximale : 10 MiB. L'upload va dans le bucket
privé `note-attachments`; Express utilise la clé publishable avec le JWT courant,
jamais la clé `service_role`.

## Collections

Toutes les routes Collections exigent `Authorization: Bearer <access_token>`.
L'identifiant de propriétaire est dérivé du JWT vérifié.

### GET /api/v1/collections

Paramètres optionnels : `page` (1 par défaut), `pageSize` (20 par défaut,
maximum 100), `q` (recherche dans le nom), `sort` (`created_at` ou `updated_at`)
et `order` (`asc` ou `desc`). Réponse : `data.items` et `data.pagination`.

### POST /api/v1/collections

Crée une collection avec `name` requis et `description` facultative. Répond
`201` avec `data.collection`.

### GET /api/v1/collections/:id et PATCH /api/v1/collections/:id

Consultent ou modifient une collection appartenant à l'utilisateur. Un
identifiant absent ou appartenant à un autre utilisateur répond `404`.

### DELETE /api/v1/collections/:id

Supprime la collection et répond `204`. Les notes associées ne sont pas
supprimées : la contrainte `ON DELETE SET NULL` retire uniquement leur lien vers
la collection.

## Tags

Toutes les routes Tags exigent un bearer token. Chaque tag appartient au compte
vérifié; `user_id` n'est jamais accepté depuis le client. Les noms sont uniques
par utilisateur.

### GET /api/v1/tags

Paramètres : `page`, `pageSize`, `q` et `order` (`asc` ou `desc`). Réponse :
`data.items` et `data.pagination`.

### POST /api/v1/tags, GET /api/v1/tags/:id, PATCH /api/v1/tags/:id

Créent, lisent ou modifient un tag avec un nom de 1 à 50 caractères. Un nom déjà
utilisé répond `409 TAG_NAME_TAKEN`; une ressource absente ou appartenant à un
autre utilisateur répond `404`.

### DELETE /api/v1/tags/:id

Supprime un tag et ses relations `note_tags` par cascade; les notes elles-mêmes
sont conservées.

## Catégories

Toutes les routes Catégories exigent un bearer token. La lecture est disponible
aux utilisateurs authentifiés; `POST`, `PATCH` et `DELETE` chargent les rôles
depuis `user_roles` côté serveur et exigent `admin`. RLS PostgreSQL vérifie
également l'autorisation d'écriture.

### GET /api/v1/categories

Paramètres : `page`, `pageSize`, `q` (nom) et `order` (`asc` ou `desc`). Réponse :
`data.items` et `data.pagination`.

### POST /api/v1/categories, GET /api/v1/categories/:id, PATCH /api/v1/categories/:id

Créent, lisent ou modifient une catégorie globale (`name`, `slug`,
`description`). Le slug doit être composé de minuscules, chiffres et tirets.
Un doublon répond `409 CATEGORY_SLUG_TAKEN`.

### DELETE /api/v1/categories/:id

Supprime la catégorie. Les produits associés sont conservés et leur
`category_id` passe à `NULL` par la contrainte `ON DELETE SET NULL`.

## Utilisateur courant

Toutes les routes `Users` exigent `Authorization: Bearer <access_token>`.
`user_id` est toujours tiré du JWT vérifié par Express et ne peut pas être choisi
dans le corps de la requête.

### GET /api/v1/users/me

Retourne le profil et les rôles applicatifs lus sous RLS pour l'utilisateur
courant. Les rôles proviennent de `user_roles`, pas d'une valeur fournie par le
client ni du claim générique Supabase `authenticated`.

### PATCH /api/v1/users/me

Modifie uniquement `full_name`, `username` et `phone`. Les champs inconnus,
notamment `id`, `user_id`, `role` et `roles`, sont rejetés. Un nom d'utilisateur
déjà utilisé répond `409 USERNAME_TAKEN`.
