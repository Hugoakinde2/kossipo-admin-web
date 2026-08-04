import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { StockRow, StockMovement } from "@/types";

export function useStock() {
  return useQuery({
    queryKey: ["stock"],
    queryFn: async () => (await api.get<{ stock: StockRow[] }>("/stock")).data.stock,
  });
}

export function useLowStock() {
  return useQuery({
    queryKey: ["stock", "low"],
    queryFn: async () => (await api.get<{ stock: StockRow[] }>("/stock/low")).data.stock,
  });
}

export function useOutOfStock() {
  return useQuery({
    queryKey: ["stock", "out"],
    queryFn: async () => (await api.get<{ stock: StockRow[] }>("/stock/out")).data.stock,
  });
}

export function useStockMovements(limit = 100) {
  return useQuery({
    queryKey: ["stock", "movements", limit],
    queryFn: async () => (await api.get<{ movements: StockMovement[] }>("/stock/movements", { params: { limit } })).data.movements,
  });
}

export interface CreateMovementInput {
  productId?: number;
  ingredientId?: number;
  kind:
    | "vente" | "ajustement" | "reception" | "inventaire" | "consommation_cuisine" | "consommation_bar"
    | "casse" | "perte" | "vol" | "retour_fournisseur" | "retour_client";
  quantity: number;
  reason?: string;
  reference?: string;
  supplierId?: number;
  unitCost?: number;
}

/**
 * 🔴 Remplace useAdjustStock (supprimé — l'ancienne route PATCH /stock/:id { quantity } n'existe
 * plus côté serveur, voir kossipo-server/src/services/stock.service.ts § règle absolue). Toute
 * évolution du stock passe désormais par un mouvement, y compris depuis Admin Web.
 */
export function useCreateStockMovement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMovementInput) => api.post("/stock/movements", input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stock"] });
      qc.invalidateQueries({ queryKey: ["stock", "movements"] });
    },
  });
}

export function useSetThreshold() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, threshold }: { id: number; threshold: number }) => api.patch(`/stock/${id}/threshold`, { threshold }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}
