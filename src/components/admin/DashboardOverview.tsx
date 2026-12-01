"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "../../../convex/_generated/api";

function formatWhen(ts: number | null) {
  if (!ts) return "Aucun";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ts);
}

function formatAction(action: string) {
  switch (action) {
    case "created":
      return "Créé";
    case "updated":
      return "Modifié";
    case "deleted":
      return "Supprimé";
    case "seeded":
      return "Importé";
    case "reordered":
      return "Réordonné";
    case "received":
      return "Reçu";
    default:
      return action;
  }
}

function sectionLabel(id: string) {
  const map: Record<string, string> = {
    hero: "Hero",
    about: "À propos",
    counter: "Compteurs",
    work: "Projets",
    experience: "Expérience",
    skills: "Compétences",
    testimonials: "Témoignages",
    certifications: "Certifications",
    gallery: "Galerie",
    github: "GitHub",
    contact: "Contact",
  };
  return map[id] ?? id;
}

function ctaLabel(id: string) {
  const map: Record<string, string> = {
    hero_see_work: "Hero: voir les projets",
    about_view_work: "À propos: voir les projets",
    about_community: "À propos: communauté",
    nav_resume: "Navbar: CV",
    nav_contact: "Navbar: contact",
    nav_hire_me: "Navbar: engager",
    contact_submit: "Formulaire contact",
  };
  return map[id] ?? id;
}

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

export default function DashboardOverview() {
  const [now] = useState(() => Date.now());
  const data = useQuery(api.dashboard.getOverview, { now });

  const checklistScore = useMemo(() => {
    if (!data) return null;
    const ok = data.checklist.filter((item) => item.ok).length;
    return { ok, total: data.checklist.length };
  }, [data]);

  if (data === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="admin-card-title">Tableau de bord</h2>
            <p className="admin-card-copy">
              Vue d&apos;ensemble du contenu, des messages et du trafic du
              portfolio.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/messages" className="admin-btn-primary">
              Messages
              {data.inbox.unread > 0 ? ` (${data.inbox.unread})` : ""}
            </Link>
            <Link href="/" className="admin-btn-ghost" target="_blank">
              Site public
            </Link>
          </div>
        </div>
      </section>

      {/* 1. Inbox */}
      <section className="admin-kpi-grid">
        <article className="admin-card admin-kpi">
          <p className="admin-kpi-label">Messages non lus</p>
          <p className="admin-kpi-value">{data.inbox.unread}</p>
          <Link href="/admin/messages" className="admin-kpi-link">
            Ouvrir la boîte
          </Link>
        </article>
        <article className="admin-card admin-kpi">
          <p className="admin-kpi-label">Dernier message</p>
          <p className="admin-kpi-value admin-kpi-value-sm">
            {data.inbox.lastSubject ?? "Aucun"}
          </p>
          <p className="admin-card-copy">
            {data.inbox.lastFromEmail
              ? `${data.inbox.lastFromEmail} · ${formatWhen(data.inbox.lastReceivedAt)}`
              : "Pas encore de message"}
          </p>
        </article>
        <article className="admin-card admin-kpi">
          <p className="admin-kpi-label">Contact (7 j)</p>
          <p className="admin-kpi-value">{data.contactFunnel.week.total}</p>
          <p className="admin-card-copy">
            Formulaire {data.contactFunnel.week.contact_form} · Inbound{" "}
            {data.contactFunnel.week.inbound}
          </p>
        </article>
        <article className="admin-card admin-kpi">
          <p className="admin-kpi-label">Visites (7 j)</p>
          <p className="admin-kpi-value">{data.visits.pageviews7d}</p>
          <p className="admin-card-copy">
            {data.visits.sessions7d} session
            {data.visits.sessions7d === 1 ? "" : "s"}
          </p>
        </article>
      </section>

      <div className="admin-dashboard-columns">
        {/* 3. Attention */}
        <section className="admin-card admin-stack">
          <h3 className="admin-card-title">À traiter</h3>
          {data.attention.length === 0 ? (
            <p className="admin-card-copy">Rien d&apos;urgent pour le moment.</p>
          ) : (
            <ul className="admin-list">
              {data.attention.slice(0, 12).map((item) => (
                <li key={`${item.code}-${item.message}`} className="admin-list-item">
                  <span
                    className={`admin-severity admin-severity-${item.severity}`}
                  >
                    {item.severity === "high"
                      ? "Élevé"
                      : item.severity === "medium"
                        ? "Moyen"
                        : "Faible"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="admin-list-title">{item.message}</p>
                    <Link href={item.href} className="admin-kpi-link">
                      Corriger
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 7. Checklist */}
        <section className="admin-card admin-stack">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="admin-card-title">Checklist du site</h3>
            {checklistScore ? (
              <span className="text-sm text-[var(--admin-muted)]">
                {checklistScore.ok}/{checklistScore.total}
              </span>
            ) : null}
          </div>
          <ul className="admin-list">
            {data.checklist.map((item) => (
              <li key={item.id} className="admin-list-item">
                <span
                  className={`admin-check ${item.ok ? "is-ok" : "is-bad"}`}
                  aria-hidden
                >
                  {item.ok ? "OK" : "!"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="admin-list-title">{item.label}</p>
                  {item.href && !item.ok ? (
                    <Link href={item.href} className="admin-kpi-link">
                      Compléter
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 2. Inventory */}
      <section className="admin-card admin-stack">
        <h3 className="admin-card-title">Inventaire du contenu</h3>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Publiés</th>
                <th>Brouillons</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {data.inventory.map((row) => (
                <tr key={row.key}>
                  <td>
                    <Link href={row.href} className="admin-kpi-link">
                      {row.label}
                    </Link>
                  </td>
                  <td>{row.published}</td>
                  <td>{row.draft}</td>
                  <td>{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="admin-dashboard-columns">
        {/* 4. Recent activity */}
        <section className="admin-card admin-stack">
          <h3 className="admin-card-title">Activité récente</h3>
          {data.recentActivity.length === 0 ? (
            <p className="admin-card-copy">Aucune activité récente.</p>
          ) : (
            <ul className="admin-list">
              {data.recentActivity.map((item, index) => (
                <li
                  key={`${item.entityType}-${item.at}-${index}`}
                  className="admin-list-item"
                >
                  <div className="min-w-0 flex-1">
                    <p className="admin-list-title">
                      {formatAction(item.action)} · {item.label}
                    </p>
                    <p className="admin-card-copy">
                      {item.entityType} · {formatWhen(item.at)}
                    </p>
                    {item.href ? (
                      <Link href={item.href} className="admin-kpi-link">
                        Voir
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 5 + 6 funnel + stats sync */}
        <section className="admin-stack">
          <article className="admin-card admin-stack">
            <h3 className="admin-card-title">Entonnoir contact</h3>
            <div className="admin-mini-grid">
              <div>
                <p className="admin-kpi-label">7 jours</p>
                <p className="admin-kpi-value admin-kpi-value-sm">
                  {data.contactFunnel.week.total}
                </p>
                <p className="admin-card-copy">
                  Formulaire {data.contactFunnel.week.contact_form} · Email{" "}
                  {data.contactFunnel.week.inbound}
                </p>
              </div>
              <div>
                <p className="admin-kpi-label">30 jours</p>
                <p className="admin-kpi-value admin-kpi-value-sm">
                  {data.contactFunnel.month.total}
                </p>
                <p className="admin-card-copy">
                  Formulaire {data.contactFunnel.month.contact_form} · Email{" "}
                  {data.contactFunnel.month.inbound}
                </p>
              </div>
            </div>
          </article>

          <article className="admin-card admin-stack">
            <h3 className="admin-card-title">Sync des statistiques publiques</h3>
            <p className="admin-card-copy">
              Projets publiés: {data.statsSync.publishedProjects}
            </p>
            {data.statsSync.counterItems.length === 0 ? (
              <p className="admin-card-copy">Aucun compteur publié.</p>
            ) : (
              <ul className="admin-list">
                {data.statsSync.counterItems.map((counter) => (
                  <li key={counter.labelFr} className="admin-list-item">
                    <p className="admin-list-title">
                      {counter.value}
                      {counter.suffix} {counter.labelFr}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {data.statsSync.hint ? (
              <p className="admin-warning">{data.statsSync.hint}</p>
            ) : (
              <p className="admin-card-copy">
                Aucun écart détecté entre compteurs et projets publiés.
              </p>
            )}
            <Link href="/admin/stats" className="admin-kpi-link">
              Modifier les stats
            </Link>
          </article>
        </section>
      </div>

      {/* 8. Visits */}
      <section className="admin-card admin-stack">
        <h3 className="admin-card-title">Trafic (30 jours)</h3>
        <div className="admin-kpi-grid">
          <div>
            <p className="admin-kpi-label">Pages vues</p>
            <p className="admin-kpi-value admin-kpi-value-sm">
              {data.visits.pageviews30d}
            </p>
          </div>
          <div>
            <p className="admin-kpi-label">Sessions</p>
            <p className="admin-kpi-value admin-kpi-value-sm">
              {data.visits.sessions30d}
            </p>
          </div>
          <div>
            <p className="admin-kpi-label">Appareils</p>
            <p className="admin-card-copy">
              Mobile {data.visits.devices.mobile} · Tablette{" "}
              {data.visits.devices.tablet} · Desktop{" "}
              {data.visits.devices.desktop}
            </p>
          </div>
        </div>
        <div className="admin-dashboard-columns">
          <div>
            <p className="admin-kpi-label">Top référents</p>
            {data.visits.topReferrers.length === 0 ? (
              <p className="admin-card-copy">Pas encore de données.</p>
            ) : (
              <ul className="admin-list">
                {data.visits.topReferrers.map((row) => (
                  <li key={row.name} className="admin-list-item">
                    <p className="admin-list-title">
                      {row.name} · {row.count}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="admin-kpi-label">Top pays</p>
            {data.visits.topCountries.length === 0 ? (
              <p className="admin-card-copy">
                Pas encore de données. En local le pays est souvent ZZ
                (inconnu). En production Cloudflare renseigne le code pays.
              </p>
            ) : (
              <ul className="admin-list">
                {data.visits.topCountries.map((row) => (
                  <li key={row.name} className="admin-list-item">
                    <p className="admin-list-title">
                      {row.name} · {row.count}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="admin-dashboard-columns">
        {/* 9. Sections */}
        <section className="admin-card admin-stack">
          <h3 className="admin-card-title">Engagement par section</h3>
          {data.sections.length === 0 ? (
            <p className="admin-card-copy">
              Aucune section suivie pour le moment. Ouvrez le site public pour
              commencer à collecter.
            </p>
          ) : (
            <ul className="admin-list">
              {data.sections.map((row) => (
                <li key={row.id} className="admin-list-item">
                  <p className="admin-list-title">
                    {sectionLabel(row.id)} · {row.count}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 10. CTAs */}
        <section className="admin-card admin-stack">
          <h3 className="admin-card-title">Clics CTA</h3>
          {data.ctas.length === 0 ? (
            <p className="admin-card-copy">
              Aucun clic CTA enregistré. Les boutons du site public sont
              instrumentés via data-cta.
            </p>
          ) : (
            <ul className="admin-list">
              {data.ctas.map((row) => (
                <li key={row.id} className="admin-list-item">
                  <p className="admin-list-title">
                    {ctaLabel(row.id)} · {row.count}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Module shortcuts */}
      <section className="admin-stack">
        <h3 className="admin-card-title">Modules</h3>
        <div className="admin-grid">
          {modules.map((module) => (
            <article key={module.title} className="admin-card">
              <h4 className="admin-card-title">{module.title}</h4>
              <p className="admin-card-copy">{module.description}</p>
              <div className="admin-card-actions">
                <Link href={module.href} className="admin-btn-ghost">
                  Ouvrir
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
