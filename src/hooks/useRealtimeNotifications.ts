import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { useNotificationsStore } from "@/stores/notificationsStore";
import { useQueryClient } from "@tanstack/react-query";
import type { RealtimeEvent } from "@/types";

/**
 * Centralise l'écoute de TOUS les événements temps réel en un seul endroit (monté une fois dans
 * AppShell) : alimente le centre de notifications ET invalide les caches React Query concernés,
 * pour que chaque écran se mette à jour automatiquement sans polling agressif.
 */
export function useRealtimeNotifications() {
  const push = useNotificationsStore((s) => s.push);
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const bindings: Array<[RealtimeEvent, () => void]> = [
      [
        "sale:created",
        () => {
          push({ level: "success", title: "Nouvelle vente", message: "Une vente vient d'être encaissée." });
          queryClient.invalidateQueries({ queryKey: ["sales"] });
          queryClient.invalidateQueries({ queryKey: ["stats"] });
        },
      ],
      [
        "order:created",
        () => {
          push({ level: "info", title: "Nouvelle commande" });
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
      ],
      [
        "order:updated",
        () => {
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
      ],
      [
        "kitchen:ticket",
        () => {
          push({ level: "info", title: "Ticket cuisine", message: "Une commande a été envoyée en cuisine." });
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
      ],
      [
        "bar:ticket",
        () => {
          push({ level: "info", title: "Ticket bar", message: "Une commande a été envoyée au bar." });
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
      ],
      [
        "table:opened",
        () => {
          queryClient.invalidateQueries({ queryKey: ["tables"] });
        },
      ],
      [
        "table:closed",
        () => {
          queryClient.invalidateQueries({ queryKey: ["tables"] });
        },
      ],
      [
        "stock:updated",
        () => {
          push({ level: "warning", title: "Stock mis à jour" });
          queryClient.invalidateQueries({ queryKey: ["stock"] });
        },
      ],
      [
        "payment:received",
        () => {
          queryClient.invalidateQueries({ queryKey: ["sales"] });
        },
      ],
      [
        "status:changed",
        () => {
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
      ],
      [
        "user:created",
        () => {
          push({ level: "success", title: "Nouvel utilisateur", message: "Un compte vient d'être créé sur un autre appareil." });
          queryClient.invalidateQueries({ queryKey: ["users"] });
        },
      ],
      [
        "user:updated",
        () => {
          queryClient.invalidateQueries({ queryKey: ["users"] });
        },
      ],
      [
        "user:deleted",
        () => {
          push({ level: "warning", title: "Utilisateur supprimé" });
          queryClient.invalidateQueries({ queryKey: ["users"] });
        },
      ],
      [
        "product:created",
        () => {
          push({ level: "info", title: "Nouvel article au catalogue" });
          queryClient.invalidateQueries({ queryKey: ["products"] });
          queryClient.invalidateQueries({ queryKey: ["categories"] });
        },
      ],
      [
        "product:updated",
        () => {
          queryClient.invalidateQueries({ queryKey: ["products"] });
        },
      ],
      [
        "product:deleted",
        () => {
          queryClient.invalidateQueries({ queryKey: ["products"] });
        },
      ],
    ];

    bindings.forEach(([event, handler]) => socket.on(event, handler));
    return () => {
      bindings.forEach(([event, handler]) => socket.off(event, handler));
    };
  }, [push, queryClient]);
}
