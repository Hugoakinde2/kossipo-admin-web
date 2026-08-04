/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";

// Configuration Vite pour KOSSIPO Admin Web.
// Le dossier de sortie "dist" est déployable tel quel sur Netlify/Vercel — voir netlify.toml
// et public/_redirects pour la réécriture d'URL nécessaire à une SPA React Router.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "KOSSIPO Admin Web",
        short_name: "KOSSIPO Admin",
        description: "Tableau de bord professionnel pour piloter le restaurant KOSSIPO à distance",
        theme_color: "#0F172A",
        background_color: "#0F172A",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        // Ne met jamais en cache les appels à l'API (données temps réel) — seulement les
        // ressources statiques de l'application elle-même.
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./tests/setup.ts",
  },
});
