import Link from "next/link";
import { AdminThemeToggle } from "./AdminTheme";
import SignOutButton from "./SignOutButton";

export default function AdminTopBar() {
  return (
    <header className="admin-topbar">
      <div>
        <p className="admin-topbar-kicker">Espace privé</p>
        <h1 className="admin-topbar-title">Gestion du portfolio</h1>
      </div>
      <div className="admin-topbar-actions">
        <AdminThemeToggle />
        <Link href="/" className="admin-btn-ghost" target="_blank">
          Voir le site
        </Link>
        <SignOutButton />
      </div>
    </header>
  );
}
