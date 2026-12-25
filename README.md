# ALADAIN LAB

Application pédagogique Full-Stack pour apprendre à construire une marketplace internationale.

La Phase 1 fournit les fondations : monorepo npm, frontend React/Vite et backend Express/TypeScript.

## Démarrage

```bash
npm install
npm run dev
```

Les applications sont disponibles sur :

- Frontend : http://localhost:5173
- Backend : http://localhost:3001
- Health check : http://localhost:3001/api/v1/health

Documentation détaillée : [docs/development-guide.md](docs/development-guide.md).

## Déploiement Render

Le fichier `render.yaml` décrit le déploiement du frontend statique et de
l’API backend.

Dans Render, créez les deux services depuis ce blueprint, puis renseignez :

- API : `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
  `RESEND_API_KEY`
- Frontend : `VITE_API_URL`, `VITE_SUPABASE_URL`,
  `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_MAPBOX_TOKEN`

`CORS_ORIGIN` accepte plusieurs URL séparées par des virgules.