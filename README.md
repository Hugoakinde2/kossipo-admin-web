# KOSSIPO Admin Web

Tableau de bord web professionnel pour piloter le restaurant KOSSIPO à distance — ventes, tables,
catalogue, stock, utilisateurs, rapports, en temps réel. **Projet totalement indépendant** de
l'application de bureau Electron (`kossipo-electron`) et du serveur (`kossipo-server`) : aucun des
deux n'a été modifié pour créer celui-ci. Cette application ne fait que **consommer** l'API REST et
les WebSockets déjà exposées par `kossipo-server`.

## Stack technique
React 18 · TypeScript · Vite · Tailwind CSS · React Router · TanStack Query · Zustand · Axios ·
Socket.IO Client · Chart.js · React Hook Form · Zod · Heroicons · PWA (vite-plugin-pwa)

## Démarrage rapide

```bash
npm install
cp .env.example .env      # renseigner VITE_API_URL avec l'adresse de ton kossipo-server
npm run dev                 # http://localhost:5173
```

## Build de production

```bash
npm run build
```

Produit un dossier `dist/` **déployable tel quel** sur Netlify ou Vercel — voir
`DEPLOIEMENT_NETLIFY.md`.

## Tests

```bash
npm test
```

Voir la liste des tests et ce qu'ils couvrent dans le rapport livré séparément (RAPPORT_LIVRAISON.md
si présent, sinon la réponse qui accompagne ce projet).

## Structure du projet

```
src/
├── api/           Un module par ressource (auth, users, catalog, tables, orders, sales, stock,
│                    stats, backups) — chacun avec ses hooks React Query. Aucune logique métier :
│                    uniquement des appels à l'API REST existante.
├── components/
│   ├── layout/       Sidebar, Topbar, AppShell, ProtectedRoute
│   ├── ui/            Composants de base (Button, Card, Modal, Badge...)
│   ├── charts/         Graphiques Chart.js
│   └── notifications/  Centre de notifications
├── hooks/          useSocketEvent, useRealtimeNotifications (WebSocket -> notifications + cache)
├── lib/            Client Axios (JWT), client Socket.IO, client React Query
├── pages/          Un composant par écran (Connexion, Tableau de bord, Tables, Catalogue, Stock,
│                     Utilisateurs, Rapports, Paramètres, 404)
├── schemas/        Schémas de validation Zod (formulaires)
├── stores/         Zustand — authStore (session), notificationsStore
├── types/          Types TypeScript alignés sur les réponses réelles de l'API
├── router.tsx        Toutes les routes, protégées par permission
├── App.tsx           Fournisseur React Query + routeur
└── main.tsx           Point d'entrée
```

## Documents associés
- `DEPLOIEMENT_NETLIFY.md` — guide de déploiement pas à pas (Netlify, avec note Vercel)
- `CONNEXION_API.md` — comment cette application se connecte au serveur API existant
- `VARIABLES_ENVIRONNEMENT.md` — chaque variable expliquée

## ⚠️ Ce qui est honnêtement hors de portée de ce projet
- **Aucune exécution réelle** (`npm install`, `npm run build`, tests) n'a été possible dans
  l'environnement où ce code a été écrit — aucun Node.js/réseau disponible. Le code suit les
  conventions standard de chaque outil (Vite, React Query, Zustand...) et la logique des tests a été
  vérifiée par relecture manuelle rigoureuse, mais **un premier `npm install && npm run build` réel
  reste à faire** avant toute mise en production.
- **Paramètres restaurant (logo, coordonnées, TVA) et configuration des imprimantes** : ces éléments
  vivent aujourd'hui sur chaque poste de caisse Electron (une imprimante est branchée à un poste
  précis, pas au serveur central) — cette application web ne les duplique pas, voir
  `SettingsPage.tsx` pour l'explication affichée directement à l'utilisateur.
- **Export PDF/Excel des rapports** : implémenté en export CSV (ouvrable nativement par Excel) et en
  impression navigateur pour le PDF, plutôt que d'ajouter une librairie de génération binaire
  `.xlsx`/`.pdf` non demandée dans la liste de dépendances imposée — voir `ReportsPage.tsx`.
