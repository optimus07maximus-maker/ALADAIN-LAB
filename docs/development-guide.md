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
