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
      "role": "authenticated"
    }
  }
}
```
