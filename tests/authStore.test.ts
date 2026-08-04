import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore } from "@/stores/authStore";
import type { AuthUser } from "@/types";

const cashierUser: AuthUser = {
  id: 1,
  name: "Aïcha",
  roleCode: "caissier",
  roleLabel: "Caissier",
  permissions: { caisse: true, tables: true, prep: false, stock: false, stats: false, users: false, settings: false, logs: false, forceStockOverride: false },
};

const superAdminUser: AuthUser = {
  id: 2,
  name: "Akinde",
  roleCode: "super_admin",
  roleLabel: "Super Administrateur",
  permissions: { caisse: true, tables: true, prep: true, stock: true, stats: true, users: true, settings: true, logs: true, forceStockOverride: true },
};

describe("authStore — permissions", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it("refuse tout accès quand personne n'est connecté", () => {
    expect(useAuthStore.getState().hasPermission("stats")).toBe(false);
    expect(useAuthStore.getState().hasRole("admin")).toBe(false);
  });

  it("un caissier a la permission 'caisse' mais pas 'stats'", () => {
    useAuthStore.getState().login("fake-jwt-token", cashierUser);
    expect(useAuthStore.getState().hasPermission("caisse")).toBe(true);
    expect(useAuthStore.getState().hasPermission("stats")).toBe(false);
  });

  it("le super_admin a toujours accès, même à une permission qu'il n'a pas explicitement listée", () => {
    useAuthStore.getState().login("fake-jwt-token", superAdminUser);
    expect(useAuthStore.getState().hasPermission("une-permission-inexistante")).toBe(true);
  });

  it("hasRole reconnaît le rôle exact et laisse toujours passer le super_admin", () => {
    useAuthStore.getState().login("fake-jwt-token", cashierUser);
    expect(useAuthStore.getState().hasRole("caissier")).toBe(true);
    expect(useAuthStore.getState().hasRole("admin")).toBe(false);

    useAuthStore.getState().login("fake-jwt-token", superAdminUser);
    expect(useAuthStore.getState().hasRole("admin")).toBe(true);
  });

  it("logout efface bien le jeton et l'utilisateur", () => {
    useAuthStore.getState().login("fake-jwt-token", cashierUser);
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
