import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/stores/authStore";
import type { RealtimeEvent } from "@/types";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

let socket: Socket | null = null;

/**
 * Ouvre (ou réutilise) la connexion Socket.IO, authentifiée par le même jeton JWT que l'API REST
 * — voir kossipo-server/src/server/realtime/socket.js côté serveur, qui exige ce jeton à la
 * connexion. Un seul socket partagé pour toute l'application (pas une connexion par composant).
 */
export function getSocket(): Socket | null {
  const token = useAuthStore.getState().token;
  if (!token) return null;

  if (socket && socket.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 2000,
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

export type { RealtimeEvent };
