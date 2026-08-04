import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // 30s — les données temps réel sont de toute façon rafraîchies par WebSocket, pas besoin d'un polling agressif
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});
