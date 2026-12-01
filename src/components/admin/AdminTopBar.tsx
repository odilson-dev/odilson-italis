import { Menu } from "lucide-react";
import Link from "next/link";
import { AdminThemeToggle } from "./AdminTheme";
import SignOutButton from "./SignOutButton";

export default function AdminTopBar({
  onMenuClick,
}: {
  onMenuClick?: () => void;
}) {
  return (
    <header className="admin-topbar">
      <div className="admin-topbar-start">
        {onMenuClick ? (
          <button
            type="button"
            className="admin-menu-toggle"
            aria-label="Ouvrir le menu"
            onClick={onMenuClick}
          >
            <Menu className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        <div>
          <p className="admin-topbar-kicker">Espace privé</p>
          <h1 className="admin-topbar-title">Gestion du portfolio</h1>
        </div>
      </div>
      <div className="admin-topbar-actions">
        <AdminThemeToggle />
        <Link
          href="/"
          className="admin-btn-ghost admin-topbar-site-link"
          target="_blank"
        >
          Voir le site
        </Link>
        <SignOutButton />
      </div>
    </header>
  );
}
