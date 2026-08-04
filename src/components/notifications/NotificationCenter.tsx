import { useNotificationsStore } from "@/stores/notificationsStore";
import { EmptyState } from "@/components/ui";

const LEVEL_DOT: Record<string, string> = {
  info: "bg-blue-400",
  success: "bg-kossipo-jade",
  warning: "bg-amber-400",
  error: "bg-kossipo-red",
};

export function NotificationCenter({ onClose }: { onClose: () => void }) {
  const notifications = useNotificationsStore((s) => s.notifications);
  const markAllRead = useNotificationsStore((s) => s.markAllRead);

  return (
    <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-kossipo-border bg-kossipo-surface shadow-xl">
      <div className="flex items-center justify-between border-b border-kossipo-border px-4 py-3">
        <p className="font-display font-bold">Notifications</p>
        <div className="flex items-center gap-3 text-xs">
          <button onClick={markAllRead} className="text-kossipo-gold hover:underline">
            Tout marquer lu
          </button>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            Fermer
          </button>
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 && <EmptyState title="Aucune notification" description="Les événements en direct apparaîtront ici." />}
        {notifications.map((n) => (
          <div key={n.id} className={`flex items-start gap-2.5 border-b border-kossipo-border/60 px-4 py-3 ${n.read ? "opacity-60" : ""}`}>
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${LEVEL_DOT[n.level]}`} />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{n.title}</p>
              {n.message && <p className="text-xs text-slate-400">{n.message}</p>}
              <p className="text-[11px] text-slate-500">{new Date(n.createdAt).toLocaleTimeString("fr-FR")}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
