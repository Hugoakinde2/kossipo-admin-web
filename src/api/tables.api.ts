import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { RestaurantTable, Zone } from "@/types";

export function useZones() {
  return useQuery({
    queryKey: ["zones"],
    queryFn: async () => (await api.get<{ zones: Zone[] }>("/tables/zones")).data.zones,
  });
}

export function useTables() {
  return useQuery({
    queryKey: ["tables"],
    queryFn: async () => (await api.get<{ tables: RestaurantTable[] }>("/tables")).data.tables,
    refetchInterval: 30_000, // filet de sécurité si un événement WebSocket était manqué (reconnexion en cours, etc.)
  });
}
