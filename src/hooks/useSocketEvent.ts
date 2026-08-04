import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import type { RealtimeEvent } from "@/types";

/**
 * Abonne le composant à un événement Socket.IO tant qu'il est monté — se désabonne proprement au
 * démontage (évite les fuites mémoire / doublons d'écouteurs lors des navigations répétées).
 */
export function useSocketEvent<T = unknown>(event: RealtimeEvent, handler: (payload: T) => void) {
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event]);
}
