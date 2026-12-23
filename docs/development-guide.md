# Guide de démarrage

## Prérequis

- Node.js 24 ou version LTS récente
- npm 11
- Git

## Installation

```bash
npm install
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

Dans le projet Supabase, récupérer :

- **Frontend** : URL du projet et clé publishable/anon.
- **Backend** : URL du projet et clé `service_role`.

Renseigner les valeurs correspondantes dans les deux fichiers `.env`. La clé
`service_role` ne doit jamais être placée dans `frontend/.env` ou dans une
variable commençant par `VITE_`.

## Développement

```bash
npm run dev
```

Cette commande démarre les deux applications :

- Frontend : http://localhost:5173
- Backend : http://localhost:3001

Testez directement :

```bash
curl http://localhost:3001/api/v1/health
```

## Vérifications

```bash
npm run build
npm test
```
