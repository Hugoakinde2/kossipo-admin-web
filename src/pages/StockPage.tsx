import { useState } from "react";
import { Card, Badge, Spinner, EmptyState, Button, Modal } from "@/components/ui";
import { useStock, useStockMovements, useCreateStockMovement, useSetThreshold } from "@/api/stock.api";

const MOVEMENT_LABEL: Record<string, string> = {
  vente: "Vente",
  ajustement: "Ajustement",
  reception: "Achat / Réception",
  inventaire: "Inventaire",
  consommation_cuisine: "Consommation cuisine",
  consommation_bar: "Consommation bar",
  casse: "Casse",
  perte: "Perte",
  vol: "Vol",
  retour_fournisseur: "Retour fournisseur",
  retour_client: "Retour client",
};
const REASON_REQUIRED = new Set(["ajustement", "casse", "perte", "vol"]);

export default function StockPage() {
  const { data: stock, isLoading } = useStock();
  const { data: movements } = useStockMovements(50);
  const [movementFor, setMovementFor] = useState<{ id: number; productId: number | null; ingredientId: number | null; name: string } | null>(null);
  const [thresholdEditing, setThresholdEditing] = useState<number | null>(null);
  const [thresholdValue, setThresholdValue] = useState("");
  const setThreshold = useSetThreshold();

  const outOfStock = (stock ?? []).filter((s) => s.quantity <= 0);
  const lowStock = (stock ?? []).filter((s) => s.quantity > 0 && s.quantity <= s.threshold);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-display text-xl font-extrabold">Stock</p>
        <p className="text-sm text-slate-400">
          Quantités calculées à partir du journal de mouvements — aucune saisie directe n'est possible, voir "Nouveau mouvement" sur
          chaque article.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Articles suivis</p>
          <p className="font-display text-2xl font-extrabold">{stock?.length ?? 0}</p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Seuil critique</p>
          <p className="font-display text-2xl font-extrabold text-amber-400">{lowStock.length}</p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold uppercase text-slate-400">Épuisés</p>
          <p className="font-display text-2xl font-extrabold text-kossipo-red">{outOfStock.length}</p>
        </Card>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <Card>
          <p className="mb-3 font-display font-bold">Niveaux actuels</p>
          {!stock || stock.length === 0 ? (
            <EmptyState title="Aucun article suivi" />
          ) : (
            <div className="flex flex-col divide-y divide-kossipo-border/60">
              {stock.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="min-w-0 truncate">{s.product_name ?? s.ingredient_name}</span>
                  <div className="flex items-center gap-2">
                    <Badge tone={s.quantity <= 0 ? "danger" : s.quantity <= s.threshold ? "warning" : "success"}>
                      {s.quantity}
                      {thresholdEditing === s.id ? (
                        <>
                          {" / "}
                          <input
                            autoFocus
                            type="number"
                            value={thresholdValue}
                            onChange={(e) => setThresholdValue(e.target.value)}
                            onBlur={() => { setThreshold.mutate({ id: s.id, threshold: Number(thresholdValue) || 0 }); setThresholdEditing(null); }}
                            className="w-12 rounded bg-transparent text-xs outline-none"
                          />
                        </>
                      ) : (
                        <button onClick={() => { setThresholdEditing(s.id); setThresholdValue(String(s.threshold)); }} className="ml-1 underline decoration-dotted">
                          seuil {s.threshold}
                        </button>
                      )}
                    </Badge>
                    <Button
                      variant="secondary"
                      className="px-2 py-1 text-xs"
                      onClick={() => setMovementFor({ id: s.id, productId: s.product_id, ingredientId: s.ingredient_id, name: s.product_name ?? s.ingredient_name ?? "" })}
                    >
                      Nouveau mouvement
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Card>
        <p className="mb-3 font-display font-bold">Historique des mouvements</p>
        {!movements || movements.length === 0 ? (
          <EmptyState title="Aucun mouvement enregistré" />
        ) : (
          <div className="flex max-h-80 flex-col divide-y divide-kossipo-border/60 overflow-y-auto">
            {movements.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <Badge>{MOVEMENT_LABEL[m.kind] ?? m.kind}</Badge>
                <span className="min-w-0 flex-1 truncate text-slate-400">{m.reason || ""}</span>
                <span className="text-slate-400">{new Date(m.created_at).toLocaleString("fr-FR")}</span>
                <span className={m.delta && m.delta < 0 ? "text-kossipo-red" : "text-kossipo-jade"}>
                  {m.delta != null ? (m.delta > 0 ? `+${m.delta}` : m.delta) : "—"} → {m.quantity_after}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {movementFor && <MovementModal target={movementFor} onClose={() => setMovementFor(null)} />}
    </div>
  );
}

function MovementModal({ target, onClose }: { target: { productId: number | null; ingredientId: number | null; name: string }; onClose: () => void }) {
  const [kind, setKind] = useState("reception");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const createMovement = useCreateStockMovement();

  const submit = () => {
    setError("");
    if (!quantity || Number(quantity) <= 0) { setError("Quantité invalide."); return; }
    if (REASON_REQUIRED.has(kind) && !reason.trim()) { setError("Un motif est obligatoire pour ce type de mouvement."); return; }
    createMovement.mutate(
      { productId: target.productId ?? undefined, ingredientId: target.ingredientId ?? undefined, kind: kind as any, quantity: Number(quantity), reason: reason || undefined },
      { onSuccess: onClose, onError: (err: any) => setError(err?.response?.data?.error || "Erreur lors de l'enregistrement du mouvement.") }
    );
  };

  return (
    <Modal open onClose={onClose} title={`Nouveau mouvement — ${target.name}`}>
      <div className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Type de mouvement</label>
          <select value={kind} onChange={(e) => setKind(e.target.value)} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none">
            {Object.entries(MOVEMENT_LABEL).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Quantité {kind === "inventaire" ? "(valeur comptée)" : ""}</label>
          <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">
            Motif {REASON_REQUIRED.has(kind) ? "(obligatoire)" : "(optionnel)"}
          </label>
          <input value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-kossipo-border bg-kossipo-surfaceAlt px-3 py-2 text-sm outline-none" />
        </div>
        {error && <p className="text-xs text-kossipo-red">{error}</p>}
        <Button onClick={submit} disabled={createMovement.isPending} className="mt-2 justify-center">
          Enregistrer le mouvement
        </Button>
      </div>
    </Modal>
  );
}
