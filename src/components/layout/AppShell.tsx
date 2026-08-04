import { useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";

export function AppShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useRealtimeNotifications(); // écoute les événements globaux (ventes, stock, tables...) pour alimenter le centre de notifications, quel que soit l'écran affiché

  return (
    <div className="flex min-h-screen bg-kossipo-bg">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
