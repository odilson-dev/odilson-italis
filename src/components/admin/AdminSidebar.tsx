"use client";

import {
  Award,
  Briefcase,
  FolderKanban,
  LayoutDashboard,
  MessageSquareQuote,
  Settings,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "Projets", icon: FolderKanban },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  {
    href: "/admin/testimonials",
    label: "Temoignages",
    icon: MessageSquareQuote,
  },
  { href: "/admin/about", label: "A propos / Hero", icon: UserRound, soon: true },
  {
    href: "/admin/certifications",
    label: "Certifications",
    icon: Award,
    soon: true,
  },
  { href: "/admin/skills", label: "Competences", icon: Wrench, soon: true },
  { href: "/admin/community", label: "Communaute", icon: Users, soon: true },
  { href: "/admin/settings", label: "Parametres", icon: Settings, soon: true },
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
        {navItems.map(({ href, label, icon: Icon, exact, soon }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          if (soon) {
            return (
              <span key={href} className="admin-nav-link admin-nav-link-soon">
                <Icon className="size-4" aria-hidden="true" />
                <span>{label}</span>
                <span className="admin-nav-badge">Bientot</span>
              </span>
            );
          }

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
