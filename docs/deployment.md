# Déploiement

ALADAIN LAB utilise deux hébergements :

- Vercel pour le frontend React/Vite.
- Render pour le backend Express/Node.js.

Supabase reste l'hôte de l'authentification, PostgreSQL et Storage. Aucun fichier
`.env` local n'est déployé automatiquement.

## Frontend sur Vercel

Créer un nouveau projet Vercel à partir du dépôt GitHub.

Configurer :

- Root Directory : `frontend`
- Framework Preset : `Vite`
- Build Command : `npm run build`
- Output Directory : `dist`

Variables d'environnement Vercel :

```text
VITE_API_URL=https://<service>.onrender.com/api/v1
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<clé publishable>
```

Ces variables sont intégrées au navigateur pendant le build. Ne jamais utiliser
la clé `service_role` dans une variable `VITE_*`.

Le fichier [frontend/vercel.json](/workspaces/ALADAIN-LAB/frontend/vercel.json)
conserve les routes React Router en renvoyant vers `index.html`.

Dans Supabase, ajouter les URLs de redirection :

```text
https://<application>.vercel.app/
https://<application>.vercel.app/dashboard
https://<application>.vercel.app/reset-password
```

## Backend sur Render

Le fichier [render.yaml](/workspaces/ALADAIN-LAB/render.yaml) décrit un service
web nommé `aladain-lab-api`.

Déployer depuis le tableau de bord Render en utilisant Blueprint ou créer
manuellement un Web Service avec :

- Root Directory : `backend`
- Runtime : `Node`
- Build Command : `npm install && npm run build`
- Start Command : `npm start`
- Health Check Path : `/api/v1/health`

Variables d'environnement Render :

```text
NODE_ENV=production
PORT=10000
CORS_ORIGIN=https://<application>.vercel.app
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<clé publishable>
```

Le backend utilise sa clé publishable avec le JWT utilisateur pour les
opérations soumises à RLS. Aucune clé administrative n'est requise pour les
opérations courantes. Plusieurs origines frontend peuvent être séparées par des
virgules :

```text
CORS_ORIGIN=https://app.example.com,https://preview.example.com
```

Ne pas configurer de clé administrative tant qu'aucune opération privilégiée
isolée n'en a besoin. Si cela devient nécessaire, la conserver dans Render
uniquement et ne jamais la partager avec Vercel, le dépôt ou une URL.

Dans **Authentication → URL Configuration** du Dashboard Supabase, définir la
Site URL de production et ajouter l'origine frontend ainsi que les redirections
`/dashboard` et `/reset-password`. Dans **Authentication → Sign In / Providers →
Email**, choisir la confirmation d'adresse adaptée et configurer le SMTP de
production. Ces paramètres Auth et secrets ne sont pas remplacés par les
migrations SQL.

## Vérifications après déploiement

Vérifier l'API Render :

```bash
curl https://<service>.onrender.com/api/v1/health
```

Réponse attendue :

```json
{
  "status": "ok",
  "service": "aladain-lab-api"
}
```

Puis vérifier dans le navigateur :

1. le chargement du frontend Vercel ;
2. `/login` ;
3. l'inscription ;
4. le lien de confirmation Supabase ;
5. le retour vers `/dashboard` ;
6. l'appel `/api/v1/auth/me` avec une session valide.

## Compromis

- Render peut arrêter une instance gratuite après une période d'inactivité.
- Le prochain appel peut alors être lent pendant le démarrage.
- Vercel distribue le frontend, mais les routes API restent sur Render.
- Les secrets backend ne sont jamais inclus dans le bundle frontend.
