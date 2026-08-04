import { useState } from "react";
import { Bars3Icon, BellIcon, ArrowRightOnRectangleIcon } from "@heroicons/react/24/outline";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationsStore } from "@/stores/notificationsStore";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { disconnectSocket } from "@/lib/socket";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);

  const handleLogout = () => {
    disconnectSocket();
    logout();
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-kossipo-border bg-kossipo-bg/95 px-4 py-3 backdrop-blur">
      <button className="text-slate-300 md:hidden" onClick={onMenuClick} aria-label="Ouvrir le menu">
        <Bars3Icon className="h-6 w-6" />
      </button>
      <div className="hidden md:block" />
      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setShowNotifications((v) => !v)}
            className="relative rounded-lg p-2 text-slate-300 hover:bg-kossipo-surfaceAlt"
            aria-label="Notifications"
          >
            <BellIcon className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-kossipo-red text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {showNotifications && <NotificationCenter onClose={() => setShowNotifications(false)} />}
        </div>
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold leading-tight">{user?.name}</p>
          <p className="text-xs text-slate-400 leading-tight">{user?.roleLabel}</p>
        </div>
        <button onClick={handleLogout} className="rounded-lg p-2 text-slate-300 hover:bg-kossipo-surfaceAlt" aria-label="Déconnexion">
          <ArrowRightOnRectangleIcon className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
