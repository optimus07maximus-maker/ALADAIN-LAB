# Architecture

ALADAIN LAB est un monolithe modulaire composé de deux applications dans un monorepo npm.

## Couches visées

- Présentation : React et composants.
- API : routes, contrôleurs et middleware Express.
- Application : services métier et cas d'utilisation.
- Infrastructure : PostgreSQL, Supabase et repositories.

Supabase Auth, PostgreSQL et Storage sont configurés par le dépôt CLI et ses
migrations versionnées. Les opérations utilisateur traversent Express et
PostgREST avec le JWT de l'utilisateur afin que PostgreSQL applique RLS.

## Phase 2 — Authentification

Le frontend utilise Supabase Auth pour l'inscription, la connexion, la persistance
de session, la déconnexion et la réinitialisation du mot de passe.

Chaque requête Axios récupère le jeton d'accès courant et l'ajoute à l'en-tête
`Authorization`. Le backend vérifie ce jeton avec Supabase Auth en utilisant la
clé publishable, puis expose les informations minimales de l'utilisateur aux
contrôleurs. Les repositories reçoivent un client Supabase configuré avec le
même JWT; la clé administrative n'est pas utilisée pour les opérations
ordinaires.

La route React protégée améliore l'expérience utilisateur, mais elle ne remplace
jamais le middleware Express qui constitue la véritable frontière de sécurité.

## Session et dashboard

`AuthProvider` attend le chargement de la session Supabase avant de rendre une
route publique ou protégée. Il observe aussi les changements d'authentification;
les options Supabase conservent la session et renouvellent les jetons. Une erreur
pendant la vérification initiale bloque l'accès jusqu'à ce que l'utilisateur
réessaie, plutôt que de traiter une vérification échouée comme une déconnexion.
L'inscription et les liens de confirmation reviennent sur `/dashboard`.

Le layout du dashboard est une route enfant protégée. Sa recherche transmet le
terme dans `q` vers la page Notes, qui utilise l'API existante. Les notifications
et l'affichage conditionnel de l'administration attendent des endpoints fiables
pour l'activité et les rôles; le frontend ne déduit pas de rôle privilégié des
informations de session client.
