# Guide de démarrage

## Prérequis

- Node.js 24 ou version LTS récente
- npm 11
- Git
- Docker en cours d'exécution pour Supabase local

## Installation

```bash
npm install
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

## Supabase local

La configuration Supabase CLI et les migrations sont déjà versionnées dans
`supabase/`. Le CLI est une dépendance du dépôt; `npm install` installe donc la
même version pour chaque développeur.

```bash
npm run supabase:start
npm run supabase:status
npm run supabase:reset
```

`supabase:reset` recrée la base **locale**, applique toutes les migrations, puis
exécute `supabase/seed.sql`. Il efface les données locales existantes. La base
locale fournit ses propres URL et clés de développement; utilisez les valeurs
`API_URL` et `PUBLISHABLE_KEY` affichées par `supabase status` dans les deux
fichiers `.env`. Ne copiez jamais `SECRET_KEY`, `SERVICE_ROLE_KEY` ou
`JWT_SECRET` dans le frontend, et ne partagez pas la sortie complète de status.

## Variables d'environnement

Récupérer l'URL du projet et sa clé publishable (ou anon legacy) dans le
Dashboard Supabase. Configurer le même projet dans les deux fichiers :

- **Frontend** : `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Backend** : `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY`.

Le backend valide chaque bearer token avec Supabase Auth, puis transmet ce même
JWT aux requêtes PostgREST pour que PostgreSQL applique les politiques RLS.
Les sessions React sont persistées et les jetons renouvelés automatiquement.
Les variables `VITE_*` sont publiques : n'y placer ni mot de passe ni clé
administrative. Le serveur n'a actuellement besoin d'aucune clé `service_role`
pour les opérations utilisateur ordinaires.

Les fichiers `.env` sont ignorés par Git. Ne jamais copier une clé administrative
dans `frontend/.env`, le dépôt, les logs ou un bundle.

## Configuration du Dashboard (une fois par projet hébergé)

Les migrations configurent PostgreSQL et Storage, mais ne configurent pas
Supabase Auth, SMTP, le projet hébergé ni ses secrets. Dans le Dashboard :

La configuration locale dans `supabase/config.toml` désactive la confirmation
d'email pour faciliter le développement. Ce réglage n'est pas appliqué au projet
hébergé et ne remplace pas la politique choisie dans son Dashboard.

1. Dans **Authentication → URL Configuration**, définir la Site URL de
   production et autoriser explicitement les URLs frontend de production,
   `/dashboard` et `/reset-password`. Pour le développement hébergé, ajouter
   aussi `http://localhost:5173/`, `/dashboard` et `/reset-password`.
2. Dans **Authentication → Sign In / Providers → Email**, choisir la politique
   de confirmation d'email voulue pour cet environnement. Configurer un SMTP
   personnalisé pour l'envoi réel des emails en production; ne pas considérer
   une migration comme un réglage de ces options.
3. Récupérer l'URL du projet et la clé publishable, puis les placer dans les
   variables propres à chaque environnement frontend/backend. Vérifier que les
   deux URLs désignent le même projet.
4. Si une future opération privilégiée nécessite réellement une clé secrète,
   la stocker uniquement dans le gestionnaire de secrets du backend et lui
   réserver un client/chemin dédié. Ne jamais l'utiliser pour les requêtes
   utilisateur soumises à RLS.

## Migrations et projet distant

Après création d'un projet Supabase dans le Dashboard, lier le CLI et envoyer les
migrations versionnées :

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npm run supabase:push
npx supabase migration list --linked
```

Le lien et le jeton CLI sont des informations locales ignorées/non versionnées.
`supabase:push` applique les migrations à la base liée; ne jamais utiliser
`supabase db reset` sur le projet distant. Toute modification du schéma doit
être ajoutée comme une nouvelle migration, puis vérifiée avant le push.

## Développement

```bash
npm run dev
```

Cette commande démarre les deux applications :

- Frontend : http://localhost:5173
- Backend : http://localhost:3001

Le frontend appelle `/api/v1` sur son origine. En développement, Vite relaie ces
requêtes vers le backend local; ne configurez pas `localhost:3001` dans le
navigateur Codespaces. Le port backend doit être démarré dans le même Codespace.
Pour l'hébergement, `VITE_API_URL` doit pointer vers l'URL publique du backend
(voir `frontend/.env.production.example`).

Testez directement :

```bash
curl http://localhost:3001/api/v1/health
```

Les pièces jointes de notes s'envoient via
`POST /api/v1/notes/:id/attachments`. Express vérifie la session, la note, le
type et la taille, puis écrit dans le bucket privé `note-attachments` avec le
JWT utilisateur. L'API enregistre ensuite les métadonnées et fournit des liens
signés temporaires. Limite actuelle : 10 MiB par fichier.

## Vérifications

```bash
npm run build
npm test
```
