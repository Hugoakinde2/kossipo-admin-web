import { useMemo, useState } from "react";
import { Card, Badge, Spinner, EmptyState } from "@/components/ui";
import { useTables, useZones } from "@/api/tables.api";
import type { RestaurantTable } from "@/types";

const STATUS_TONE: Record<string, "success" | "danger" | "warning"> = {
  libre: "success",
  en_cours: "danger",
  attente_paiement: "warning",
};
const STATUS_LABEL: Record<string, string> = {
  libre: "Libre",
  en_cours: "Occupée",
  attente_paiement: "Addition demandée",
};

export default function TablesPage() {
  const { data: zones, isLoading: zonesLoading } = useZones();
  const { data: tables, isLoading: tablesLoading } = useTables();
  const [zoneFilter, setZoneFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    if (!tables) return [];
    return zoneFilter === "all" ? tables : tables.filter((t) => t.zone_code === zoneFilter);
  }, [tables, zoneFilter]);

  if (zonesLoading || tablesLoading) return <Spinner />;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-display text-xl font-extrabold">Plan de salle</p>
        <p className="text-sm text-slate-400">Espace Dehors, VIP Bas, VIP Haut — mis à jour instantanément.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setZoneFilter("all")}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold ${zoneFilter === "all" ? "bg-kossipo-gold text-slate-900" : "bg-kossipo-surfaceAlt text-slate-300"}`}
        >
          Toutes
        </button>
        {zones?.map((z) => (
          <button
            key={z.id}
            onClick={() => setZoneFilter(z.code)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${zoneFilter === z.code ? "bg-kossipo-gold text-slate-900" : "bg-kossipo-surfaceAlt text-slate-300"}`}
          >
            {z.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Aucune table" description="Aucune table ne correspond à ce filtre." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {filtered.map((table) => (
            <TableCard key={table.id} table={table} />
          ))}
        </div>
      )}
    </div>
  );
}

function TableCard({ table }: { table: RestaurantTable }) {
  const occupiedSeats = table.seats.filter((s) => s.status !== "libre").length;
  const globalStatus = occupiedSeats === 0 ? "libre" : table.seats.some((s) => s.status === "attente_paiement") ? "attente_paiement" : "en_cours";

  return (
    <Card className={table.is_vip ? "border-kossipo-vip/40" : ""}>
      <div className="mb-2 flex items-center justify-between">
        <p className="font-display font-bold">{table.code}</p>
        {!!table.is_vip && <Badge tone="vip">VIP</Badge>}
      </div>
      <Badge tone={STATUS_TONE[globalStatus]}>{STATUS_LABEL[globalStatus]}</Badge>
      {table.seats.length > 1 && (
        <div className="mt-2 flex gap-1">
          {table.seats.map((s) => (
            <span
              key={s.id}
              title={`Siège ${s.seat_number} — ${STATUS_LABEL[s.status]}`}
              className={`h-2 w-2 rounded-full ${s.status === "libre" ? "bg-kossipo-jade" : s.status === "attente_paiement" ? "bg-amber-400" : "bg-kossipo-red"}`}
            />
          ))}
        </div>
      )}
      <p className="mt-2 text-[11px] text-slate-500">{table.zone_label}</p>
    </Card>
  );
}
