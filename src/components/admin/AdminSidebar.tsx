"use client";

import {
  Award,
  BarChart3,
  Briefcase,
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
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/emails", label: "Emails", icon: Mail },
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

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <span className="admin-sidebar-mark">OI</span>
        <div>
          <p className="admin-sidebar-title">Odilson Italis</p>
          <p className="admin-sidebar-sub">Administration</p>
        </div>
      </div>

      <nav className="admin-sidebar-nav" aria-label="Navigation admin">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              className={`admin-nav-link${active ? " is-active" : ""}`}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
