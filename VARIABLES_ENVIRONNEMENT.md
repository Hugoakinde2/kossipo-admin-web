# Variables d'environnement

Toutes les variables consommées par le code doivent être préfixées `VITE_` — c'est une exigence de
Vite (sécurité : seules les variables ainsi préfixées sont exposées au code exécuté dans le
navigateur ; toute autre variable définie dans `.env` resterait invisible au front-end, par
conception).

| Variable | Obligatoire | Exemple | Description |
|---|---|---|---|
| `VITE_API_URL` | ✅ Oui | `https://api.kossipo.example.com` | Adresse du serveur `kossipo-server`, **sans** slash final. Toutes les requêtes REST y sont envoyées, sous `/api/v1/*`. |
| `VITE_SOCKET_URL` | ✅ Oui | `https://api.kossipo.example.com` | Adresse du serveur Socket.IO — en pratique la même que `VITE_API_URL`, puisque `kossipo-server` partage un seul serveur HTTP pour l'API REST et le temps réel. |
| `VITE_APP_NAME` | Non | `KOSSIPO Admin — San-Pedro` | Nom affiché dans l'interface. Utile si plusieurs déploiements de cette même application pointent vers des restaurants/serveurs différents. Valeur par défaut : "KOSSIPO Admin" si absente. |

## Où les définir
- **En développement local** : fichier `.env` à la racine du projet (copié depuis `.env.example`,
  jamais commité — voir `.gitignore`).
- **Sur Netlify** : Site settings → Environment variables (voir `DEPLOIEMENT_NETLIFY.md`).
- **Sur Vercel** : Project Settings → Environment Variables.

## ⚠️ Point technique important
Vite **intègre ces variables dans le code au moment de `npm run build`**, pas au moment où
l'utilisateur charge la page. Concrètement : si tu changes `VITE_API_URL` sur Netlify, il faut
**redéployer** (relancer un build) pour que le changement prenne effet — modifier la variable seule,
sans nouveau build, n'a aucun effet sur un site déjà déployé.
