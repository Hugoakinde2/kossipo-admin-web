import { useMemo, useState } from "react";
import { Card, Button, Spinner } from "@/components/ui";
import { useTodayStats } from "@/api/stats.api";
import { useSales } from "@/api/sales.api";
import { RevenueByHourChart } from "@/components/charts/RevenueByHourChart";
import { TopProductsChart } from "@/components/charts/TopProductsChart";

type Period = "jour" | "semaine" | "mois" | "annee";

function periodRange(period: Period): { since: string; until: string } {
  const now = new Date();
  const start = new Date(now);
  if (period === "jour") start.setHours(0, 0, 0, 0);
  if (period === "semaine") {
    const day = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - day);
    start.setHours(0, 0, 0, 0);
  }
  if (period === "mois") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }
  if (period === "annee") {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
  }
  return { since: start.toISOString(), until: now.toISOString() };
}

function fcfa(n: number) {
  return new Intl.NumberFormat("fr-FR").format(Math.round(n)) + " FCFA";
}

export default function ReportsPage() {
  const [period, setPeriod] = useState<Period>("jour");
  const { since, until } = useMemo(() => periodRange(period), [period]);
  const { data: stats, isLoading } = useTodayStats(since, until);
  const { data: sales } = useSales(since);

  const exportExcel = () => {
    if (!sales) return;
    // Export CSV (ouvrable directement par Excel) — évite d'ajouter une dépendance de génération
    // .xlsx binaire côté front pour un simple export de rapport ; le serveur reste la seule source
    // de vérité des données, ce fichier n'est qu'une mise en forme du résultat déjà reçu de l'API.
    const rows = [
      ["Ticket", "Date", "Total", "Statut"],
      ...sales.map((s) => [String(s.ticket_number), new Date(s.created_at).toLocaleString("fr-FR"), String(s.total), s.status]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(";")).join("\n");
    downloadBlob(csv, `kossipo-rapport-${period}-${Date.now()}.csv`, "text/csv;charset=utf-8");
  };

  const exportPdf = () => {
    window.print(); // repli simple et fiable : la mise en page imprimée (voir @media print) sert de PDF via "Imprimer → Enregistrer en PDF" du navigateur
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl font-extrabold">Rapports</p>
          <p className="text-sm text-slate-400">Données calculées côté serveur (aucune logique dupliquée ici).</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportExcel}>
            Exporter (CSV/Excel)
          </Button>
          <Button variant="secondary" onClick={exportPdf}>
            Exporter (PDF)
          </Button>
        </div>
      </div>

      <div className="flex gap-1.5 rounded-xl bg-kossipo-surfaceAlt p-1 w-fit">
        {(["jour", "semaine", "mois", "annee"] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize ${period === p ? "bg-kossipo-gold text-slate-900" : "text-slate-300"}`}
          >
            {p}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Card>
              <p className="text-[11px] font-semibold uppercase text-slate-400">Chiffre d'affaires</p>
              <p className="font-display text-2xl font-extrabold text-kossipo-gold">{fcfa(stats?.revenue.total ?? 0)}</p>
            </Card>
            <Card>
              <p className="text-[11px] font-semibold uppercase text-slate-400">Nombre de ventes</p>
              <p className="font-display text-2xl font-extrabold">{stats?.revenue.count ?? 0}</p>
            </Card>
            <Card>
              <p className="text-[11px] font-semibold uppercase text-slate-400">Panier moyen</p>
              <p className="font-display text-2xl font-extrabold">
                {fcfa(stats && stats.revenue.count > 0 ? stats.revenue.total / stats.revenue.count : 0)}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <p className="mb-3 font-display font-bold">Évolution des ventes</p>
              {stats && stats.byHour.length > 0 ? <RevenueByHourChart data={stats.byHour} /> : <p className="text-sm text-slate-400">Aucune donnée sur cette période.</p>}
            </Card>
            <Card>
              <p className="mb-3 font-display font-bold">Produits les plus vendus</p>
              {stats && stats.topProducts.length > 0 ? <TopProductsChart data={stats.topProducts} /> : <p className="text-sm text-slate-400">Aucune donnée.</p>}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
