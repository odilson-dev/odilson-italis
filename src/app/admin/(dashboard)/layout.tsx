import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopBar from "@/components/admin/AdminTopBar";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-root admin-shell">
      <AdminSidebar />
      <div className="admin-main">
        <AdminTopBar />
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
