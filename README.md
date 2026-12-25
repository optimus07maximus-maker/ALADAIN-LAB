# ALADAIN LAB

Application pédagogique Full-Stack pour apprendre à construire une marketplace internationale.

Le dépôt contient le frontend React/Vite, l'API Express/TypeScript et
l'infrastructure Supabase versionnée.

## Démarrage

```bash
npm install
npm run supabase:start
npm run supabase:reset
npm run dev
```

Le CLI applique les migrations et le seed local. Voir le
[guide de développement](docs/development-guide.md) pour les variables
d'environnement, la configuration Auth du Dashboard et les commandes de
migration vers un projet distant.

Les applications sont disponibles sur :

- Frontend : http://localhost:5173
- Backend : http://localhost:3001
- Health check : http://localhost:3001/api/v1/health

Documentation détaillée : [docs/development-guide.md](docs/development-guide.md).