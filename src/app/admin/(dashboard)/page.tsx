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
    ready: true,
  },
  {
    title: "Experience",
    description: "Gerer le parcours professionnel et les responsabilites.",
    href: "/admin/experience",
    ready: true,
  },
  {
    title: "Temoignages",
    description: "Mettre a jour les avis clients affiches sur le site.",
    href: "/admin/testimonials",
    ready: true,
  },
  {
    title: "A propos / Hero",
    description: "Hero, a propos et compteurs du site public.",
    href: "/admin/about",
    ready: true,
  },
  {
    title: "Certifications",
    description: "Gerer les certifications et leurs images.",
    href: "/admin/certifications",
    ready: true,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2 className="admin-card-title">Bienvenue</h2>
        <p className="admin-card-copy">
          Les modules Projets, Experience, Temoignages, Hero / A propos et
          Certifications sont en place. Competences et Communaute arrivent
          ensuite.
        </p>
        <div className="admin-card-actions flex flex-wrap gap-2">
          <Link href="/admin/projects" className="admin-btn-primary">
            Gerer les projets
          </Link>
          <Link href="/admin/certifications" className="admin-btn-ghost">
            Certifications
          </Link>
          <Link href="/admin/about" className="admin-btn-ghost">
            Hero / A propos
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
            {module.ready && module.href ? (
              <div className="admin-card-actions">
                <Link href={module.href} className="admin-btn-ghost">
                  Ouvrir
                </Link>
              </div>
            ) : (
              <p className="admin-card-meta">Prochaine etape</p>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
