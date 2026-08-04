import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/types";

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  hasPermission: (key: string) => boolean;
  hasRole: (...roles: string[]) => boolean;
}

// Persisté dans localStorage : rechargement de page = session conservée (jusqu'à expiration du JWT,
// vérifiée à chaque requête par l'intercepteur Axios — voir lib/api.ts).
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      login: (token, user) => set({ token, user, isAuthenticated: true }),
      logout: () => set({ token: null, user: null, isAuthenticated: false }),
      hasPermission: (key) => {
        const user = get().user;
        if (!user) return false;
        if (user.roleCode === "super_admin") return true; // garde-fou, cohérent avec le serveur
        return !!user.permissions?.[key];
      },
      hasRole: (...roles) => {
        const user = get().user;
        if (!user) return false;
        return user.roleCode === "super_admin" || roles.includes(user.roleCode);
      },
    }),
    { name: "kossipo-admin-auth" }
  )
);
