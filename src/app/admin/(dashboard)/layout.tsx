import AdminDashboardShell from "@/components/admin/AdminDashboardShell";
import { AdminThemeProvider } from "@/components/admin/AdminTheme";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminThemeProvider className="admin-shell">
      <AdminDashboardShell>{children}</AdminDashboardShell>
    </AdminThemeProvider>
  );
}
