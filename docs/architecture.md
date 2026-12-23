# Architecture

ALADAIN LAB est un monolithe modulaire composé de deux applications dans un monorepo npm.

## Couches visées

- Présentation : React et composants.
- API : routes, contrôleurs et middleware Express.
- Application : services métier et cas d'utilisation.
- Infrastructure : PostgreSQL, Supabase et repositories.

La Phase 1 valide uniquement la communication entre la couche présentation et la couche API. Supabase et PostgreSQL ne sont pas encore configurés.

## Phase 2 — Authentification

Le frontend utilise Supabase Auth pour l'inscription, la connexion, la persistance
de session, la déconnexion et la réinitialisation du mot de passe.

Chaque requête Axios récupère le jeton d'accès courant et l'ajoute à l'en-tête
`Authorization`. Le backend vérifie ce jeton avec le SDK Supabase administrateur,
puis expose les informations minimales de l'utilisateur aux contrôleurs.

La route React protégée améliore l'expérience utilisateur, mais elle ne remplace
jamais le middleware Express qui constitue la véritable frontière de sécurité.
