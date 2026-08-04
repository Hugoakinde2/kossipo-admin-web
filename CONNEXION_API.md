# Connexion au serveur API KOSSIPO

Cette application ne contient **aucune base de données ni logique métier propre** — elle affiche et
manipule exclusivement les données renvoyées par `kossipo-server` (le même serveur déjà utilisé pour
synchroniser les postes de caisse Electron).

## Ce qui est consommé
| Domaine | Route API | Fichier front-end |
|---|---|---|
| Authentification (JWT) | `POST /api/v1/auth/login` | `src/api/auth.api.ts` |
| Utilisateurs | `/api/v1/users` | `src/api/users.api.ts` |
| Catalogue | `/api/v1/catalog/*` | `src/api/catalog.api.ts` |
| Tables | `/api/v1/tables*` | `src/api/tables.api.ts` |
| Commandes | `/api/v1/orders*` | `src/api/orders.api.ts` |
| Ventes | `/api/v1/sales*` | `src/api/sales.api.ts` |
| Stock | `/api/v1/stock*` | `src/api/stock.api.ts` |
| Statistiques | `/api/v1/stats/today` | `src/api/stats.api.ts` |
| Sauvegardes | `/api/v1/backups` | `src/api/backups.api.ts` |
| Temps réel | Socket.IO (même serveur) | `src/lib/socket.ts`, `src/hooks/useRealtimeNotifications.ts` |

La documentation interactive complète de ces routes (Swagger) est déjà disponible sur ton serveur à
`https://ton-serveur/api/docs` — c'est la référence à jour en cas de doute sur un champ ou une route.

## Configuration
Une seule chose à faire : renseigner `VITE_API_URL` (et `VITE_SOCKET_URL`, généralement identique)
dans les variables d'environnement — voir `VARIABLES_ENVIRONNEMENT.md`. Rien d'autre à configurer
côté front-end.

## Authentification
1. `LoginPage` envoie `{ name, pin }` à `POST /auth/login`.
2. Le serveur renvoie `{ token, user }` — le jeton JWT est stocké dans `authStore` (Zustand,
   persisté en `localStorage` sous la clé `kossipo-admin-auth`).
3. Chaque requête Axios suivante inclut automatiquement `Authorization: Bearer <jeton>`
   (`src/lib/api.ts`).
4. Le même jeton authentifie la connexion Socket.IO (`socket.handshake.auth.token`).
5. **Déconnexion automatique** : toute réponse `401` (jeton invalide/expiré) déclenche
   immédiatement `logout()` — l'utilisateur est redirigé vers `/connexion` par `ProtectedRoute`.
6. **Durée de session** : déterminée côté serveur (8h, voir `kossipo-server/src/server/config/jwt.js`)
   — ce projet ne duplique pas cette logique, il se contente de réagir à son expiration.

## ⚠️ Limite honnête à connaître
Une partie des routes consommées ici (catalogue, tables, commandes, ventes, stock) est **prête et
fonctionnelle côté serveur**, mais **pas encore alimentée par l'application de bureau Electron**, qui
gère aujourd'hui ces données dans son propre stockage local (voir
`kossipo-electron/DOCUMENTATION_TECHNIQUE.md § 3`). Concrètement : tant que cette migration côté
application de bureau n'est pas faite, ce tableau de bord web affichera une base vide ou incomplète
pour ces domaines, même si l'interface elle-même fonctionne parfaitement. Les **utilisateurs et
rôles**, eux, sont bien synchronisés dès aujourd'hui.
