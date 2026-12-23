# Architecture

ALADAIN LAB est un monolithe modulaire composé de deux applications dans un monorepo npm.

## Couches visées

- Présentation : React et composants.
- API : routes, contrôleurs et middleware Express.
- Application : services métier et cas d'utilisation.
- Infrastructure : PostgreSQL, Supabase et repositories.

La Phase 1 valide uniquement la communication entre la couche présentation et la couche API. Supabase et PostgreSQL ne sont pas encore configurés.
