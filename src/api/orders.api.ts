import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order } from "@/types";

export function useActiveOrders() {
  return useQuery({
    queryKey: ["orders", "active"],
    queryFn: async () => (await api.get<{ orders: Order[] }>("/orders")).data.orders,
    refetchInterval: 20_000,
  });
}
