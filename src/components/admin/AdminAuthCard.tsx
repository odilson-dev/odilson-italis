import Image from "next/image";
import { AdminThemeProvider, AdminThemeToggle } from "./AdminTheme";

export default function AdminAuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <AdminThemeProvider className="admin-login-page">
      <div className="admin-login-theme">
        <AdminThemeToggle />
      </div>
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-login-avatar">
            <Image
              src="/images/profile.png"
              alt="Odilson Italis"
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div>
            <p className="admin-login-eyebrow">Administration</p>
            <h1 className="admin-login-title">{title}</h1>
            <p className="admin-login-copy">{description}</p>
          </div>
        </div>
        {children}
      </div>
    </AdminThemeProvider>
  );
}
