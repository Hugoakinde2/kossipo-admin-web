import { NavLink } from "react-router-dom";
import {
  HomeIcon,
  TableCellsIcon,
  BookOpenIcon,
  ArchiveBoxIcon,
  UsersIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useAuthStore } from "@/stores/authStore";

const NAV_ITEMS = [
  { to: "/", label: "Tableau de bord", icon: HomeIcon, permission: "stats" },
  { to: "/tables", label: "Tables", icon: TableCellsIcon, permission: "tables" },
  { to: "/catalogue", label: "Catalogue", icon: BookOpenIcon, permission: "stock" },
  { to: "/stock", label: "Stock", icon: ArchiveBoxIcon, permission: "stock" },
  { to: "/utilisateurs", label: "Utilisateurs", icon: UsersIcon, permission: "users" },
  { to: "/rapports", label: "Rapports", icon: ChartBarIcon, permission: "stats" },
  { to: "/parametres", label: "Paramètres", icon: Cog6ToothIcon, permission: "settings" },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const items = NAV_ITEMS.filter((item) => hasPermission(item.permission));

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-kossipo-border bg-kossipo-surface transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <p className="font-display text-lg font-extrabold text-kossipo-gold">KOSSIPO Admin</p>
          <button className="md:hidden text-slate-400" onClick={onClose} aria-label="Fermer le menu">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <nav className="flex flex-col gap-1 px-2">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? "bg-kossipo-gold text-slate-900" : "text-slate-300 hover:bg-kossipo-surfaceAlt"
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
