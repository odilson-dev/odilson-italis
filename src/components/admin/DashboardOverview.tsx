"use client";

import { useQuery } from "convex/react";
import { Inbox, Mail } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "../../../convex/_generated/api";
import CloudflareTrafficPanel from "@/components/admin/CloudflareTrafficPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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
    title: "Emails",
    description: "Boîte hello@odilsonitalis.com (reçus et envoyés).",
    href: "/admin/emails",
  },
  {
    title: "Modèles d'emails",
    description: "Textes automatiques et signature des réponses.",
    href: "/admin/email-templates",
  },
  {
    title: "Paramètres",
    description: "Identité, contact, images et réseaux sociaux.",
    href: "/admin/settings",
  },
];

function MetricCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="gap-3 py-4">
      <CardHeader className="flex flex-row items-start justify-between gap-2 px-4 pb-0">
        <CardDescription className="text-xs font-semibold tracking-wide uppercase">
          {label}
        </CardDescription>
        {icon ? <span className="text-muted-foreground">{icon}</span> : null}
      </CardHeader>
      <CardContent className="px-4 pt-0">
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        {hint ? (
          <p className="text-muted-foreground mt-1 text-sm">{hint}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function DashboardOverview() {
  const [now] = useState(() => Date.now());
  const data = useQuery(api.dashboard.getOverview, { now });

  const checklistScore = useMemo(() => {
    if (!data) return null;
    const ok = data.checklist.filter((item) => item.ok).length;
    return { ok, total: data.checklist.length };
  }, [data]);

  if (data === undefined) {
    return (
      <div className="admin-stack">
        <CloudflareTrafficPanel />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="mt-2 h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Tableau de bord
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Trafic Cloudflare et activité du portfolio en un coup d&apos;œil.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/admin/messages">
              Messages
              {data.inbox.unread > 0 ? ` (${data.inbox.unread})` : ""}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/" target="_blank">
              Site public
            </Link>
          </Button>
        </div>
      </div>

      <CloudflareTrafficPanel />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-2">
        <MetricCard
          label="Messages non lus"
          value={data.inbox.unread}
          hint={
            data.inbox.lastSubject
              ? `Dernier: ${data.inbox.lastSubject}`
              : "Aucun message"
          }
          icon={<Inbox className="size-4" />}
        />
        <MetricCard
          label="Contact (7 j)"
          value={data.contactFunnel.week.total}
          hint={`Formulaire ${data.contactFunnel.week.contact_form} · Email ${data.contactFunnel.week.inbound}`}
          icon={<Mail className="size-4" />}
        />
      </div>

      {/* Attention + checklist */}
      <div className="admin-dashboard-columns">
        <Card>
          <CardHeader>
            <CardTitle>À traiter</CardTitle>
            <CardDescription>
              Points qui demandent une action rapide.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.attention.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Rien d&apos;urgent pour le moment.
              </p>
            ) : (
              <ul className="admin-list">
                {data.attention.slice(0, 12).map((item) => (
                  <li
                    key={`${item.code}-${item.message}`}
                    className="admin-list-item"
                  >
                    <Badge
                      variant={
                        item.severity === "high"
                          ? "destructive"
                          : item.severity === "medium"
                            ? "warning"
                            : "secondary"
                      }
                    >
                      {item.severity === "high"
                        ? "Élevé"
                        : item.severity === "medium"
                          ? "Moyen"
                          : "Faible"}
                    </Badge>
                    <div className="min-w-0 flex-1">
                      <p className="admin-list-title">{item.message}</p>
                      <Button asChild variant="link" className="h-auto px-0">
                        <Link href={item.href}>Corriger</Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Checklist du site</CardTitle>
              <CardDescription>État de publication du portfolio.</CardDescription>
            </div>
            {checklistScore ? (
              <Badge variant="outline">
                {checklistScore.ok}/{checklistScore.total}
              </Badge>
            ) : null}
          </CardHeader>
          <CardContent>
            <ul className="admin-list">
              {data.checklist.map((item) => (
                <li key={item.id} className="admin-list-item">
                  <Badge variant={item.ok ? "success" : "destructive"}>
                    {item.ok ? "OK" : "!"}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <p className="admin-list-title">{item.label}</p>
                    {item.href && !item.ok ? (
                      <Button asChild variant="link" className="h-auto px-0">
                        <Link href={item.href}>Compléter</Link>
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Inventory */}
      <Card>
        <CardHeader>
          <CardTitle>Inventaire du contenu</CardTitle>
          <CardDescription>
            Publiés, brouillons et totaux par module.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                      <Button asChild variant="link" className="h-auto px-0">
                        <Link href={row.href}>{row.label}</Link>
                      </Button>
                    </td>
                    <td>{row.published}</td>
                    <td>{row.draft}</td>
                    <td>{row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="admin-dashboard-columns">
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentActivity.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Aucune activité récente.
              </p>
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
                      <p className="text-muted-foreground text-sm">
                        {item.entityType} · {formatWhen(item.at)}
                      </p>
                      {item.href ? (
                        <Button asChild variant="link" className="h-auto px-0">
                          <Link href={item.href}>Voir</Link>
                        </Button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="admin-stack">
          <Card>
            <CardHeader>
              <CardTitle>Entonnoir contact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="admin-mini-grid">
                <div>
                  <p className="text-muted-foreground text-xs font-semibold uppercase">
                    7 jours
                  </p>
                  <p className="text-2xl font-bold">
                    {data.contactFunnel.week.total}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Formulaire {data.contactFunnel.week.contact_form} · Email{" "}
                    {data.contactFunnel.week.inbound}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold uppercase">
                    30 jours
                  </p>
                  <p className="text-2xl font-bold">
                    {data.contactFunnel.month.total}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Formulaire {data.contactFunnel.month.contact_form} · Email{" "}
                    {data.contactFunnel.month.inbound}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sync des statistiques publiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Projets publiés: {data.statsSync.publishedProjects}
              </p>
              {data.statsSync.counterItems.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Aucun compteur publié.
                </p>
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
                <p className="text-muted-foreground text-sm">
                  Aucun écart détecté entre compteurs et projets publiés.
                </p>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/stats">Modifier les stats</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Trafic site (suivi interne, 30 jours)</CardTitle>
          <CardDescription>
            Analytics first-party (pages, sessions, CTA, sections).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="bg-muted/60 rounded-lg p-3">
              <p className="text-muted-foreground text-xs font-semibold uppercase">
                Pages vues
              </p>
              <p className="mt-1 text-2xl font-bold">
                {data.visits.pageviews30d}
              </p>
            </div>
            <div className="bg-muted/60 rounded-lg p-3">
              <p className="text-muted-foreground text-xs font-semibold uppercase">
                Sessions
              </p>
              <p className="mt-1 text-2xl font-bold">
                {data.visits.sessions30d}
              </p>
            </div>
            <div className="bg-muted/60 rounded-lg p-3">
              <p className="text-muted-foreground text-xs font-semibold uppercase">
                Appareils
              </p>
              <p className="text-muted-foreground mt-2 text-sm">
                Mobile {data.visits.devices.mobile} · Tablette{" "}
                {data.visits.devices.tablet} · Desktop{" "}
                {data.visits.devices.desktop}
              </p>
            </div>
          </div>
          <div className="admin-dashboard-columns">
            <div>
              <p className="mb-2 text-sm font-medium">Top référents</p>
              {data.visits.topReferrers.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Pas encore de données.
                </p>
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
              <p className="mb-2 text-sm font-medium">Top pays</p>
              {data.visits.topCountries.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Pas encore de données. En local le pays est souvent ZZ.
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
        </CardContent>
      </Card>

      <div className="admin-dashboard-columns">
        <Card>
          <CardHeader>
            <CardTitle>Engagement par section</CardTitle>
          </CardHeader>
          <CardContent>
            {data.sections.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Aucune section suivie pour le moment.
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Clics CTA</CardTitle>
          </CardHeader>
          <CardContent>
            {data.ctas.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Aucun clic CTA enregistré.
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
          </CardContent>
        </Card>
      </div>

      <section className="admin-stack">
        <h3 className="text-lg font-semibold">Modules</h3>
        <div className="admin-grid">
          {modules.map((module) => (
            <Card key={module.title}>
              <CardHeader>
                <CardTitle>{module.title}</CardTitle>
                <CardDescription>{module.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" size="sm">
                  <Link href={module.href}>Ouvrir</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
