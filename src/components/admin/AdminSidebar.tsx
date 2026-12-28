"use client";

import { useQuery } from "convex/react";
import {
  Award,
  BarChart3,
  Briefcase,
  Building2,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageSquareQuote,
  Settings,
  Sparkles,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "../../../convex/_generated/api";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  badgeKey?: "messages" | "emails";
};

const navItems: NavItem[] = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  {
    href: "/admin/messages",
    label: "Messages",
    icon: Inbox,
    badgeKey: "messages",
  },
  { href: "/admin/emails", label: "Emails", icon: Mail, badgeKey: "emails" },
  {
    href: "/admin/email-templates",
    label: "Modèles d'emails",
    icon: FileText,
  },
  { href: "/admin/hero", label: "Hero", icon: Sparkles },
  { href: "/admin/about", label: "À propos", icon: UserRound },
  { href: "/admin/stats", label: "Statistiques", icon: BarChart3 },
  { href: "/admin/projects", label: "Projets", icon: FolderKanban },
  { href: "/admin/experience", label: "Expérience", icon: Briefcase },
  { href: "/admin/logos", label: "Logos", icon: Building2 },
  {
    href: "/admin/testimonials",
    label: "Témoignages",
    icon: MessageSquareQuote,
  },
  {
    href: "/admin/certifications",
    label: "Certifications",
    icon: Award,
  },
  { href: "/admin/skills", label: "Compétences", icon: Wrench },
  { href: "/admin/galery", label: "Galerie", icon: Users },
  { href: "/admin/settings", label: "Paramètres", icon: Settings },
];

export default function AdminSidebar({
  open = false,
  onClose,
}: {
  open?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const unread = useQuery(api.emails.unreadCounts);

  return (
    <aside
      className={`admin-sidebar${open ? " is-open" : ""}`}
      id="admin-sidebar"
    >
      <div className="admin-sidebar-brand">
        <span className="admin-sidebar-mark">OI</span>
        <div>
          <p className="admin-sidebar-title">Odilson Italis</p>
          <p className="admin-sidebar-sub">Administration</p>
        </div>
        {onClose ? (
          <button
            type="button"
            className="admin-sidebar-close"
            aria-label="Fermer le menu"
            onClick={onClose}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav className="admin-sidebar-nav" aria-label="Navigation admin">
        {navItems.map(({ href, label, icon: Icon, exact, badgeKey }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
          const count = badgeKey && unread ? unread[badgeKey] : 0;

          return (
            <Link
              key={href}
              href={href}
              className={`admin-nav-link${active ? " is-active" : ""}`}
              onClick={onClose}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
              {count > 0 ? (
                <span
                  className="admin-nav-badge"
                  aria-label={`${count} non lus`}
                >
                  {count}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
