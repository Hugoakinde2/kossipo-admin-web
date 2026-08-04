import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Sale } from "@/types";

export function useSales(since?: string) {
  return useQuery({
    queryKey: ["sales", since ?? "recent"],
    queryFn: async () => (await api.get<{ sales: Sale[] }>("/sales", { params: since ? { since } : {} })).data.sales,
  });
}

export function useCancelSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => api.post(`/sales/${id}/cancel`, { reason }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sales"] }),
  });
}
