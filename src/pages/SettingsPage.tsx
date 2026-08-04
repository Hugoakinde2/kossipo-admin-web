import { Card, Button, Badge, Spinner, EmptyState } from "@/components/ui";
import { useBackups, useCreateBackup } from "@/api/backups.api";
import { useAuthStore } from "@/stores/authStore";

export default function SettingsPage() {
  const { data: backups, isLoading } = useBackups();
  const createBackup = useCreateBackup();
  const hasRole = useAuthStore((s) => s.hasRole);
  const isAdmin = hasRole("admin");

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-display text-xl font-extrabold">Paramètres</p>
        <p className="text-sm text-slate-400">
          Restaurant, TVA et imprimantes se gèrent aujourd'hui sur chaque poste de caisse Electron (voir le logiciel de caisse) — cette
          page pilote ce qui est propre au serveur central : sauvegardes, mises à jour.
        </p>
      </div>

      <Card>
        <p className="mb-1 font-display font-bold">Sauvegardes du serveur central</p>
        <p className="mb-3 text-sm text-slate-400">Copie sûre de la base centrale (utilisateurs, rôles) — respecte le mode WAL de SQLite.</p>
        {isAdmin ? (
          <Button onClick={() => createBackup.mutate()} disabled={createBackup.isPending}>
            {createBackup.isPending ? "Sauvegarde en cours…" : "Créer une sauvegarde maintenant"}
          </Button>
        ) : (
          <p className="text-xs text-slate-500">Réservé aux administrateurs.</p>
        )}

        <div className="mt-4">
          {isLoading ? (
            <Spinner />
          ) : !backups || backups.length === 0 ? (
            <EmptyState title="Aucune sauvegarde" />
          ) : (
            <div className="flex flex-col divide-y divide-kossipo-border/60">
              {backups.map((b) => (
                <div key={b.name} className="flex items-center justify-between py-2 text-sm">
                  <span className="truncate">{b.name}</span>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{Math.round(b.size / 1024)} Ko</span>
                    <span>{new Date(b.date).toLocaleString("fr-FR")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <Card>
        <p className="mb-1 font-display font-bold">Imprimantes</p>
        <p className="text-sm text-slate-400">
          L'impression physique des tickets est gérée par chaque poste de caisse (application de bureau Electron), pas par cette
          interface web — une imprimante thermique est branchée à un poste précis, pas au serveur central. Voir le guide administrateur
          du logiciel de caisse pour la configuration.
        </p>
      </Card>

      <Card>
        <p className="mb-1 font-display font-bold">Mises à jour</p>
        <Badge tone="success">Interface web — toujours à jour</Badge>
        <p className="mt-2 text-sm text-slate-400">
          Contrairement au logiciel de caisse (installé sur chaque poste), cette interface web se met à jour automatiquement à chaque
          déploiement — il n'y a rien à installer ni à mettre à jour manuellement ici.
        </p>
      </Card>
    </div>
  );
}
