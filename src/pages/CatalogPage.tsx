import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MagnifyingGlassIcon, PlusIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Card, Button, Modal, Badge, Spinner, EmptyState } from "@/components/ui";
import { useCategories, useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, type ProductInput } from "@/api/catalog.api";
import { productSchema, type ProductFormValues } from "@/schemas/product.schema";
import type { Product } from "@/types";

export default function CatalogPage() {
  const { data: categories, isLoading: catLoading } = useCategories();
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const { data: products, isLoading: prodLoading } = useProducts(categoryId);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const deleteProduct = useDeleteProduct();

  const filtered = useMemo(() => {
    if (!products) return [];
    const q = search.trim().toLowerCase();
    return q ? products.filter((p) => p.name.toLowerCase().includes(q) || (p.barcode ?? "").includes(q)) : products;
  }, [products, search]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl font-extrabold">Catalogue</p>
          <p className="text-sm text-slate-400">Plats, garnitures, bières, vins, sucreries — catalogue unique, partagé avec l'application de caisse.</p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <PlusIcon className="h-4 w-4" /> Nouvel article
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un article, un code-barre…"
            className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt py-2 pl-9 pr-3 text-sm outline-none focus:border-kossipo-gold"
          />
        </div>
        <select
          value={categoryId ?? ""}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none"
        >
          <option value="">Toutes les catégories</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {catLoading || prodLoading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="Aucun article" description="Ajoute un article ou modifie tes filtres." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Card key={p.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="text-xs text-slate-400">{categories?.find((c) => c.id === p.category_id)?.label}</p>
                </div>
                <Badge tone={p.active ? "success" : "default"}>{p.active ? "Disponible" : "Indisponible"}</Badge>
              </div>
              <p className="mt-2 font-display text-lg font-bold text-kossipo-gold">
                {p.price_mode === "manual" ? "Prix libre" : `${p.base_price?.toLocaleString("fr-FR")} FCFA`}
              </p>
              <div className="mt-3 flex gap-2">
                <Button variant="secondary" className="flex-1 justify-center" onClick={() => setEditing(p)}>
                  <PencilIcon className="h-4 w-4" /> Modifier
                </Button>
                {confirmDeleteId === p.id ? (
                  <Button variant="danger" onClick={() => deleteProduct.mutate(p.id, { onSettled: () => setConfirmDeleteId(null) })}>
                    Confirmer
                  </Button>
                ) : (
                  <Button variant="ghost" onClick={() => setConfirmDeleteId(p.id)} aria-label="Supprimer">
                    <TrashIcon className="h-4 w-4 text-kossipo-red" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && <ProductFormModal product={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function ProductFormModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { data: categories } = useCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          categoryId: product.category_id,
          name: product.name,
          barcode: product.barcode ?? "",
          priceMode: product.price_mode,
          basePrice: product.base_price ?? undefined,
          vipFixedPrice: product.vip_fixed_price ?? undefined,
          costPrice: product.cost_price ?? undefined,
          trackStock: !!product.track_stock,
        }
      : { priceMode: "fixed" },
  });

  const onSubmit = (values: ProductFormValues) => {
    const payload: ProductInput = { ...values };
    if (product) {
      updateProduct.mutate({ id: product.id, ...payload }, { onSuccess: onClose });
    } else {
      createProduct.mutate(payload, { onSuccess: onClose });
    }
  };

  return (
    <Modal open onClose={onClose} title={product ? "Modifier l'article" : "Nouvel article"}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Nom</label>
          <input {...register("name")} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none" />
          {errors.name && <p className="mt-1 text-xs text-kossipo-red">{errors.name.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Catégorie</label>
          <select {...register("categoryId")} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none">
            <option value="">— Choisir —</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          {errors.categoryId && <p className="mt-1 text-xs text-kossipo-red">{errors.categoryId.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Mode de prix</label>
            <select {...register("priceMode")} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none">
              <option value="fixed">Fixe</option>
              <option value="manual">Libre à la vente</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">Prix de base (FCFA)</label>
            <input type="number" {...register("basePrice")} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Code-barre (optionnel)</label>
          <input {...register("barcode")} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none" />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" {...register("trackStock")} /> Suivre le stock de cet article
        </label>
        <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending} className="mt-2 justify-center">
          Enregistrer
        </Button>
      </form>
    </Modal>
  );
}
