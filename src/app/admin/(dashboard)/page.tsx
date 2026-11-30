import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tableau de bord | Admin",
  robots: { index: false, follow: false },
};

const modules = [
  {
    title: "Projets",
    description: "Ajouter, modifier et publier les projets mis en avant.",
    href: "/admin/projects",
  },
  {
    title: "Experience",
    description: "Gerer le parcours professionnel et les responsabilites.",
    href: "/admin/experience",
  },
  {
    title: "Temoignages",
    description: "Mettre a jour les avis clients affiches sur le site.",
    href: "/admin/testimonials",
  },
  {
    title: "Hero / A propos / Stats",
    description:
      "Hero, section A propos, et statistiques affichees juste apres.",
    href: "/admin/about",
  },
  {
    title: "Certifications",
    description: "Gerer les certifications et leurs images.",
    href: "/admin/certifications",
  },
  {
    title: "Competences",
    description: "Grille de competences et atouts (feature cards).",
    href: "/admin/skills",
  },
  {
    title: "Galerie",
    description: "Photos de la galerie et activite GitHub.",
    href: "/admin/community",
  },
  {
    title: "Parametres",
    description: "Identite, contact, images et reseaux sociaux.",
    href: "/admin/settings",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2 className="admin-card-title">Bienvenue</h2>
        <p className="admin-card-copy">
          Le CMS admin couvre toutes les sections du portfolio. Importez le
          contenu de chaque module une fois, puis editez librement.
        </p>
        <div className="admin-card-actions flex flex-wrap gap-2">
          <Link href="/admin/settings" className="admin-btn-primary">
            Parametres
          </Link>
          <Link href="/admin/projects" className="admin-btn-ghost">
            Projets
          </Link>
          <Link href="/" className="admin-btn-ghost" target="_blank">
            Ouvrir le site public
          </Link>
        </div>
      </section>

      <section className="admin-grid">
        {modules.map((module) => (
          <article key={module.title} className="admin-card">
            <h3 className="admin-card-title">{module.title}</h3>
            <p className="admin-card-copy">{module.description}</p>
            <div className="admin-card-actions">
              <Link href={module.href} className="admin-btn-ghost">
                Ouvrir
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
