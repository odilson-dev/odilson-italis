import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tableau de bord | Admin",
  robots: { index: false, follow: false },
};

const modules = [
  {
    title: "Hero",
    description: "Titres, bio, CTA et mots rotatifs de l'accueil.",
    href: "/admin/hero",
  },
  {
    title: "À propos",
    description: "Textes et photo de la section À propos.",
    href: "/admin/about",
  },
  {
    title: "Statistiques",
    description: "Chiffres affichés juste après À propos.",
    href: "/admin/stats",
  },
  {
    title: "Projets",
    description: "Ajouter, modifier et publier les projets mis en avant.",
    href: "/admin/projects",
  },
  {
    title: "Expérience",
    description: "Gérer le parcours professionnel et les responsabilités.",
    href: "/admin/experience",
  },
  {
    title: "Témoignages",
    description: "Mettre à jour les avis clients affichés sur le site.",
    href: "/admin/testimonials",
  },
  {
    title: "Certifications",
    description: "Gérer les certifications et leurs images.",
    href: "/admin/certifications",
  },
  {
    title: "Compétences",
    description: "Grille de compétences et atouts (feature cards).",
    href: "/admin/skills",
  },
  {
    title: "Galerie",
    description: "Gérer les photos affichées dans la galerie.",
    href: "/admin/galery",
  },
  {
    title: "Paramètres",
    description: "Identité, contact, images et réseaux sociaux.",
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
          contenu de chaque module une fois, puis éditez librement.
        </p>
        <div className="admin-card-actions flex flex-wrap gap-2">
          <Link href="/admin/settings" className="admin-btn-primary">
            Paramètres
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
