import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import TablesPage from "@/pages/TablesPage";
import CatalogPage from "@/pages/CatalogPage";
import StockPage from "@/pages/StockPage";
import UsersPage from "@/pages/UsersPage";
import ReportsPage from "@/pages/ReportsPage";
import SettingsPage from "@/pages/SettingsPage";
import NotFoundPage from "@/pages/NotFoundPage";

function withShell(element: JSX.Element, permission?: string) {
  return (
    <ProtectedRoute requirePermission={permission}>
      <AppShell>{element}</AppShell>
    </ProtectedRoute>
  );
}

const router = createBrowserRouter([
  { path: "/connexion", element: <LoginPage /> },
  { path: "/", element: withShell(<DashboardPage />, "stats") },
  { path: "/tables", element: withShell(<TablesPage />, "tables") },
  { path: "/catalogue", element: withShell(<CatalogPage />, "stock") },
  { path: "/stock", element: withShell(<StockPage />, "stock") },
  { path: "/utilisateurs", element: withShell(<UsersPage />, "users") },
  { path: "/rapports", element: withShell(<ReportsPage />, "stats") },
  { path: "/parametres", element: withShell(<SettingsPage />, "settings") },
  { path: "*", element: <NotFoundPage /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
