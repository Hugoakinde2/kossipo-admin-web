import { Card, Badge, Spinner } from "@/components/ui";
import { useTodayStats } from "@/api/stats.api";
import { useTables } from "@/api/tables.api";
import { useActiveOrders } from "@/api/orders.api";
import { useLowStock } from "@/api/stock.api";
import { RevenueByHourChart } from "@/components/charts/RevenueByHourChart";
import { TopProductsChart } from "@/components/charts/TopProductsChart";

function fcfa(n: number) {
  return new Intl.NumberFormat("fr-FR").format(Math.round(n)) + " FCFA";
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useTodayStats();
  const { data: tables } = useTables();
  const { data: orders } = useActiveOrders();
  const { data: lowStock } = useLowStock();

  const occupied = (tables ?? []).filter((t) => t.seats.some((s) => s.status !== "libre")).length;
  const free = (tables ?? []).length - occupied;
  const kitchenTickets = (orders ?? []).flatMap((o) => o.items).filter((i) => i.prep_zone === "cuisine" && i.prep_status !== "servi").length;
  const barTickets = (orders ?? []).flatMap((o) => o.items).filter((i) => i.prep_zone === "bar" && i.prep_status !== "servi").length;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-display text-xl font-extrabold">Tableau de bord</p>
        <p className="text-sm text-slate-400">Mis à jour automatiquement en temps réel via WebSocket.</p>
      </div>

      {statsLoading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="CA du jour" value={fcfa(stats?.revenue.total ?? 0)} tone="gold" />
          <StatCard label="Ventes du jour" value={String(stats?.revenue.count ?? 0)} />
          <StatCard label="Commandes cuisine" value={String(kitchenTickets)} tone={kitchenTickets > 0 ? "warning" : undefined} />
          <StatCard label="Commandes bar" value={String(barTickets)} tone={barTickets > 0 ? "warning" : undefined} />
          <StatCard label="Tables occupées" value={String(occupied)} tone="danger" />
          <StatCard label="Tables libres" value={String(free)} tone="success" />
          <StatCard label="Alertes stock" value={String(lowStock?.length ?? 0)} tone={(lowStock?.length ?? 0) > 0 ? "danger" : "success"} />
          <StatCard label="Commandes en attente" value={String(orders?.length ?? 0)} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="mb-3 font-display font-bold">Chiffre d'affaires par heure</p>
          {stats && stats.byHour.length > 0 ? (
            <RevenueByHourChart data={stats.byHour} />
          ) : (
            <p className="py-10 text-center text-sm text-slate-400">Aucune vente pour l'instant aujourd'hui.</p>
          )}
        </Card>
        <Card>
          <p className="mb-3 font-display font-bold">Produits les plus vendus</p>
          {stats && stats.topProducts.length > 0 ? (
            <TopProductsChart data={stats.topProducts} />
          ) : (
            <p className="py-10 text-center text-sm text-slate-400">Aucune donnée.</p>
          )}
        </Card>
      </div>

      {lowStock && lowStock.length > 0 && (
        <Card>
          <p className="mb-3 font-display font-bold text-kossipo-red">Alertes de stock</p>
          <div className="flex flex-col gap-2">
            {lowStock.map((s) => (
              <div key={s.id} className="flex items-center justify-between text-sm">
                <span>{s.product_name ?? s.ingredient_name}</span>
                <Badge tone="danger">
                  {s.quantity} / seuil {s.threshold}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone?: "gold" | "success" | "warning" | "danger" }) {
  const toneClass: Record<string, string> = {
    gold: "text-kossipo-gold",
    success: "text-kossipo-jade",
    warning: "text-amber-400",
    danger: "text-kossipo-red",
  };
  return (
    <Card>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 font-display text-2xl font-extrabold ${tone ? toneClass[tone] : "text-slate-100"}`}>{value}</p>
    </Card>
  );
}
