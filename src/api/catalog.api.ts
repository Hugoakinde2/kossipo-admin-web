import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Category, Product } from "@/types";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get<{ categories: Category[] }>("/catalog/categories")).data.categories,
  });
}

export function useProducts(categoryId?: number) {
  return useQuery({
    queryKey: ["products", categoryId ?? "all"],
    queryFn: async () =>
      (await api.get<{ products: Product[] }>("/catalog/products", { params: categoryId ? { categoryId } : {} })).data.products,
  });
}

export interface ProductInput {
  categoryId: number;
  name: string;
  barcode?: string;
  priceMode: "fixed" | "manual";
  basePrice?: number;
  vipFixedPrice?: number;
  costPrice?: number;
  trackStock?: boolean;
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductInput) => api.post("/catalog/products", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: ProductInput & { id: number }) => api.patch(`/catalog/products/${id}`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/catalog/products/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}
