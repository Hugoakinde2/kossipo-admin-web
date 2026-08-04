import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { TodayStats } from "@/types";

export function useTodayStats(since?: string, until?: string) {
  return useQuery({
    queryKey: ["stats", "today", since, until],
    queryFn: async () => (await api.get<TodayStats>("/stats/today", { params: { since, until } })).data,
  });
}
