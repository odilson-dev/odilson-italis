import AdminSidebar from "@/components/admin/AdminSidebar";
import { AdminThemeProvider } from "@/components/admin/AdminTheme";
import AdminTopBar from "@/components/admin/AdminTopBar";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminThemeProvider className="admin-shell">
      <AdminSidebar />
      <div className="admin-main">
        <AdminTopBar />
        <div className="admin-content">{children}</div>
      </div>
    </AdminThemeProvider>
  );
}
