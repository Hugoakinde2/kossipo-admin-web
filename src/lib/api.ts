import axios from "axios";
import { useAuthStore } from "@/stores/authStore";

// URL de base configurable par variable d'environnement (voir .env.example / VARIABLES_ENVIRONNEMENT.md)
// — jamais codée en dur, pour que le même build fonctionne contre n'importe quel serveur kossipo-server.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 15000,
});

// Ajoute automatiquement le jeton JWT à chaque requête — "renouvellement automatique des sessions"
// au sens pratique ici : le jeton est réémis à chaque connexion (durée de vie 8h côté serveur, voir
// kossipo-server/src/server/config/jwt.js) ; ce projet ne duplique pas la logique de signature JWT
// (qui appartient au serveur existant), seulement sa consommation.
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Déconnexion automatique : un 401 signifie un jeton invalide ou expiré — la session locale est
// immédiatement purgée et l'utilisateur redirigé vers l'écran de connexion (voir router.tsx, la
// redirection elle-même est gérée par ProtectedRoute qui observe isAuthenticated).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);
