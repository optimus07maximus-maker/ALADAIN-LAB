# Sécurité Supabase

## Limites des variables

Le frontend peut contenir uniquement l'URL du projet et une clé publishable ou
anon. Ces valeurs identifient le client Supabase et ne donnent pas de privilèges
backend.

Le backend utilise l'URL du projet, la clé publishable et le JWT vérifié de
l'utilisateur pour les accès Auth et PostgreSQL. Chaque requête de données
transmet `Authorization: Bearer <JWT utilisateur>` à Supabase; PostgreSQL peut
ainsi appliquer RLS et `auth.uid()`. Aucune clé `service_role` n'est requise par
les opérations ordinaires du backend.

Les rôles applicatifs (`user`, `moderator`, `admin`) sont lus depuis
`user_roles` avec ce client utilisateur et sous RLS. Le `role` de Supabase Auth
est distinct et ne sert pas à accorder des permissions métier. Le middleware
d'autorisation consomme seulement les rôles chargés côté serveur.

Une clé secrète administrative, si une fonction privilégiée future en a réellement
besoin, doit :

- rester hors du dépôt Git ;
- ne jamais arriver dans les bundles navigateur ;
- ne jamais être enregistrée dans les journaux ;
- ne jamais être retournée par un endpoint.

Certaines fonctions SQL de modération accordent l'exécution à `service_role`.
Elles ne sont pas appelées par les opérations utilisateur ordinaires. Toute
intégration future doit utiliser un chemin privilégié isolé, vérifier le JWT,
l'identité et le rôle de l'acteur, et ne jamais envoyer la clé au navigateur.

Les journaux d'activité ne sont pas insérables par les clients authentifiés.
Le backend est responsable de leur génération.

Les quatre buckets Storage sont privés, limités en taille et types MIME. Les
migrations `20261224000200_configure_private_storage.sql` et
`20261224000400_allow_user_scoped_storage_writes.sql` appliquent les politiques
de lecture, d'upload, de remplacement et de suppression au préfixe UUID de
l'utilisateur authentifié. Les pièces jointes de notes passent par Express, qui
transmet le JWT utilisateur à Storage, vérifie la note et les métadonnées et ne
crée que des URL signées temporaires pour la lecture. La migration
`20261224000500_enable_note_attachment_metadata.sql` accorde uniquement
l'insertion des colonnes nécessaires et lie le chemin à l'utilisateur et à sa
note. Aucun droit utilisateur ne dépend d'une clé administrative. Les
métadonnées applicatives restent soumises aux politiques propres à leurs tables
PostgreSQL.

Les variables `SUPABASE_*` sont chargées par une configuration validée. Le
frontend ne contient que l'URL et la clé publishable. Les secrets ne sont ni
commités, ni compilés dans les bundles navigateur, ni journalisés.
