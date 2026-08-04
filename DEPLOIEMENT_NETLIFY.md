# Déploiement sur Netlify

## Option A — Depuis un dépôt Git (recommandé)
1. Pousse ce dossier (`kossipo-admin-web/`) sur GitHub/GitLab/Bitbucket.
2. Sur [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project**.
3. Sélectionne le dépôt. Netlify détecte automatiquement `netlify.toml` — build command
   (`npm run build`) et dossier de publication (`dist`) déjà configurés, rien à saisir.
4. **Avant de déployer**, va dans **Site settings → Environment variables** et ajoute :
   - `VITE_API_URL` → l'adresse de ton serveur `kossipo-server` (ex. `https://api.mondomaine.com`)
   - `VITE_SOCKET_URL` → généralement la même adresse (Socket.IO partage le port HTTP du serveur)
   - `VITE_APP_NAME` → optionnel
5. **Deploy site**. Quelques minutes plus tard, ton tableau de bord est en ligne.

## Option B — Déploiement manuel (glisser-déposer)
```bash
npm install
npm run build
```
Puis sur Netlify : **Add new site → Deploy manually**, glisse le dossier `dist/` généré.
⚠️ Avec cette méthode, les variables d'environnement doivent être définies **avant** `npm run build`
(dans un fichier `.env` local) — Vite les intègre au moment de la compilation, pas au moment du
déploiement.

## Pourquoi `netlify.toml` et `public/_redirects` sont indispensables
Cette application est une SPA (Single Page Application) utilisant React Router : sans réécriture
d'URL, naviguer directement vers `https://tonsite.netlify.app/tables` (lien partagé, actualisation de
page) renverrait une erreur 404 de Netlify au lieu de laisser React Router afficher la bonne page.
Les deux fichiers déjà présents dans ce projet redirigent **toute** URL vers `index.html` (code 200),
qui charge l'application JavaScript, laquelle affiche ensuite la bonne route côté client — c'est la
configuration standard pour toute SPA sur Netlify, déjà en place, rien à modifier.

## HTTPS
Netlify fournit un certificat HTTPS automatique (Let's Encrypt) pour le sous-domaine `.netlify.app`
et pour tout domaine personnalisé ajouté — aucune configuration supplémentaire nécessaire côté
front-end. **Le serveur API (`kossipo-server`)**, lui, doit être joignable en HTTPS pour que le
navigateur autorise les requêtes depuis un site servi en HTTPS (comportement standard des
navigateurs, "contenu mixte" bloqué) — voir `kossipo-server/README.md` pour la mise en place d'un
reverse proxy HTTPS devant lui si ce n'est pas déjà fait.

## Déploiement sur Vercel (alternative)
`vercel.json` est déjà fourni. Sur [vercel.com](https://vercel.com) → **Add New → Project** → importe
le dépôt → Vercel détecte Vite automatiquement. Ajoute les mêmes variables d'environnement
(`VITE_API_URL`, `VITE_SOCKET_URL`) dans **Project Settings → Environment Variables** avant de
déployer.

## Vérification après déploiement
1. Ouvre le site déployé → tu dois arriver sur l'écran de connexion.
2. Connecte-toi avec un compte existant sur ton `kossipo-server`.
3. Si la connexion échoue avec "Impossible de joindre le serveur" : vérifie `VITE_API_URL` (doit
   pointer vers une URL **joignable depuis Internet**, pas une adresse IP locale comme
   `192.168.x.x` si le serveur n'est pas exposé publiquement).
4. Si la connexion réussit mais rien ne se met à jour en temps réel : vérifie la console du
   navigateur (F12) pour une erreur de connexion Socket.IO — souvent liée à `VITE_SOCKET_URL` ou à un
   pare-feu bloquant les WebSockets sur le serveur.
