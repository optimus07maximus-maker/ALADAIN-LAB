# Sécurité Supabase

## Limites des variables

Le frontend peut contenir uniquement l'URL du projet et une clé publishable ou
anon. Ces valeurs identifient le client Supabase et ne donnent pas de privilèges
backend.

Le backend peut utiliser l'URL du projet et
`SUPABASE_SERVICE_ROLE_KEY`, mais uniquement pour des opérations serveur qui
ne peuvent pas utiliser en sécurité le JWT d'un utilisateur final.

La clé `service_role` doit :

- rester hors du dépôt Git ;
- ne jamais arriver dans les bundles navigateur ;
- ne jamais être enregistrée dans les journaux ;
- ne jamais être retournée par un endpoint.

Les variables `SUPABASE_*` sont chargées par une configuration validée. Les
clients sont initialisés paresseusement afin que les vérifications de santé de
la Phase 1 ne nécessitent pas de vraies informations d'identification.
