import { getAuthUserId } from "@convex-dev/auth/server";
import { query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { components } from "./_generated/api";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import {
  analyticsSummaryValidator,
  dayKeyUtc,
  loadDailyRange,
  summarizeDaily,
} from "./analytics";

const severityValidator = v.union(
  v.literal("high"),
  v.literal("medium"),
  v.literal("low"),
);

const inventoryItemValidator = v.object({
  key: v.string(),
  label: v.string(),
  href: v.string(),
  published: v.number(),
  draft: v.number(),
  total: v.number(),
});

const attentionItemValidator = v.object({
  severity: severityValidator,
  code: v.string(),
  message: v.string(),
  href: v.string(),
});

const activityItemValidator = v.object({
  at: v.number(),
  label: v.string(),
  entityType: v.string(),
  href: v.optional(v.string()),
  action: v.string(),
});

const funnelBucketValidator = v.object({
  total: v.number(),
  contact_form: v.number(),
  inbound: v.number(),
});

const checklistItemValidator = v.object({
  id: v.string(),
  label: v.string(),
  ok: v.boolean(),
  href: v.optional(v.string()),
});

type Localized = { en: string; fr: string };

function isBlank(value: string | undefined | null): boolean {
  return !value || !value.trim();
}

function hasEmptyLocale(value: Localized): boolean {
  return isBlank(value.en) || isBlank(value.fr);
}

function hasImage(
  imageStorageId: string | undefined,
  imageUrl: string | undefined,
): boolean {
  return Boolean(imageStorageId) || Boolean(imageUrl?.trim());
}

function looksFilledLocalized(value: Localized): boolean {
  return Boolean(value.en.trim() || value.fr.trim());
}

function inventoryCounts(
  items: Array<{ published: boolean }>,
): { published: number; draft: number; total: number } {
  let published = 0;
  let draft = 0;
  for (const item of items) {
    if (item.published) published += 1;
    else draft += 1;
  }
  return { published, draft, total: items.length };
}

function projectCountHint(
  publishedProjects: number,
  counters: Array<{ labelFr: string; value: number; suffix: string }>,
): string | null {
  for (const counter of counters) {
    const label = counter.labelFr.toLowerCase();
    const looksLikeProjects =
      label.includes("projet") || label.includes("project");
    if (looksLikeProjects && counter.value !== publishedProjects) {
      return `Le compteur "${counter.labelFr}" affiche ${counter.value}${counter.suffix} alors que ${publishedProjects} projet(s) sont publié(s).`;
    }
  }
  return null;
}

async function recoveryEmailLinked(ctx: QueryCtx): Promise<boolean> {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return false;
  const emails = await ctx.runQuery(
    components.authEmail.verifiedEmails.getEmails,
    { userId },
  );
  return emails.length > 0;
}

type ActivityCandidate = {
  at: number;
  label: string;
  entityType: string;
  href?: string;
  action: string;
};

function pushUpdated(
  into: ActivityCandidate[],
  rows: Array<{ updatedAt: number; label: string; href?: string }>,
  entityType: string,
) {
  for (const row of rows) {
    into.push({
      at: row.updatedAt,
      label: row.label,
      entityType,
      href: row.href,
      action: "updated",
    });
  }
}

export const getOverview = query({
  args: { now: v.number() },
  returns: v.object({
    inbox: v.object({
      unread: v.number(),
      total: v.number(),
      lastReceivedAt: v.union(v.number(), v.null()),
      lastSubject: v.union(v.string(), v.null()),
      lastFromEmail: v.union(v.string(), v.null()),
    }),
    inventory: v.array(inventoryItemValidator),
    attention: v.array(attentionItemValidator),
    recentActivity: v.array(activityItemValidator),
    contactFunnel: v.object({
      week: funnelBucketValidator,
      month: funnelBucketValidator,
      unread: v.number(),
    }),
    statsSync: v.object({
      publishedProjects: v.number(),
      counterItems: v.array(
        v.object({
          labelFr: v.string(),
          value: v.number(),
          suffix: v.string(),
        }),
      ),
      hint: v.union(v.string(), v.null()),
    }),
    checklist: v.array(checklistItemValidator),
    visits: analyticsSummaryValidator.fields.visits,
    sections: analyticsSummaryValidator.fields.sections,
    ctas: analyticsSummaryValidator.fields.ctas,
  }),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const [
      projects,
      experiences,
      testimonials,
      certifications,
      skills,
      abilities,
      communityPhotos,
      counterItems,
      heroWords,
      socialLinks,
      about,
      settings,
      recentInbox,
      adminActivityRows,
    ] = await Promise.all([
      ctx.db.query("projects").collect(),
      ctx.db.query("experiences").collect(),
      ctx.db.query("testimonials").collect(),
      ctx.db.query("certifications").collect(),
      ctx.db.query("skills").collect(),
      ctx.db.query("abilities").collect(),
      ctx.db.query("communityPhotos").collect(),
      ctx.db.query("counterItems").collect(),
      ctx.db.query("heroWords").collect(),
      ctx.db.query("socialLinks").collect(),
      ctx.db
        .query("aboutContent")
        .withIndex("by_key", (q) => q.eq("key", "default"))
        .unique(),
      ctx.db
        .query("siteSettings")
        .withIndex("by_key", (q) => q.eq("key", "default"))
        .unique(),
      ctx.db
        .query("inboxMessages")
        .withIndex("by_receivedAt")
        .order("desc")
        .take(200),
      ctx.db
        .query("adminActivity")
        .withIndex("by_at")
        .order("desc")
        .take(10),
    ]);

    // --- 1. inbox ---
    const unread = recentInbox.filter((m) => !m.read).length;
    const last = recentInbox[0] ?? null;
    const inbox = {
      unread,
      total: recentInbox.length,
      lastReceivedAt: last?.receivedAt ?? null,
      lastSubject: last?.subject ?? null,
      lastFromEmail: last?.fromEmail ?? null,
    };

    // --- 2. inventory ---
    const inventoryDefs = [
      {
        key: "projects",
        label: "Projets",
        href: "/admin/projects",
        items: projects,
      },
      {
        key: "experiences",
        label: "Expérience",
        href: "/admin/experience",
        items: experiences,
      },
      {
        key: "testimonials",
        label: "Témoignages",
        href: "/admin/testimonials",
        items: testimonials,
      },
      {
        key: "certifications",
        label: "Certifications",
        href: "/admin/certifications",
        items: certifications,
      },
      {
        key: "skills",
        label: "Compétences",
        href: "/admin/skills",
        items: skills,
      },
      {
        key: "abilities",
        label: "Atouts",
        href: "/admin/skills",
        items: abilities,
      },
      {
        key: "communityPhotos",
        label: "Galerie",
        href: "/admin/galery",
        items: communityPhotos,
      },
      {
        key: "counterItems",
        label: "Compteurs",
        href: "/admin/stats",
        items: counterItems,
      },
      {
        key: "heroWords",
        label: "Mots hero",
        href: "/admin/hero",
        items: heroWords,
      },
      {
        key: "socialLinks",
        label: "Réseaux",
        href: "/admin/settings",
        items: socialLinks,
      },
    ] as const;

    const inventory = inventoryDefs.map((def) => ({
      key: def.key,
      label: def.label,
      href: def.href,
      ...inventoryCounts(def.items),
    }));

    // --- 3. attention ---
    type Attention = {
      severity: "high" | "medium" | "low";
      code: string;
      message: string;
      href: string;
    };
    const attention: Attention[] = [];

    if (unread > 0) {
      attention.push({
        severity: "high",
        code: "unread_messages",
        message:
          unread === 1
            ? "1 message non lu"
            : `${unread} messages non lus`,
        href: "/admin/messages",
      });
    }

    const missingImage = (
      label: string,
      href: string,
      ok: boolean,
    ) => {
      if (!ok) {
        attention.push({
          severity: "medium",
          code: "missing_image",
          message: `Image manquante: ${label}`,
          href,
        });
      }
    };

    for (const project of projects) {
      missingImage(
        project.title.fr || project.title.en || project.slug,
        `/admin/projects/${project._id}`,
        hasImage(project.imageStorageId, project.imageUrl),
      );
      if (project.published) {
        if (hasEmptyLocale(project.title) || hasEmptyLocale(project.description)) {
          attention.push({
            severity: "medium",
            code: "empty_locale",
            message: `Texte FR/EN incomplet: ${project.title.fr || project.slug}`,
            href: `/admin/projects/${project._id}`,
          });
        }
      } else if (
        looksFilledLocalized(project.title) &&
        looksFilledLocalized(project.description)
      ) {
        attention.push({
          severity: "low",
          code: "draft_ready",
          message: `Brouillon prêt à publier: ${project.title.fr || project.title.en}`,
          href: `/admin/projects/${project._id}`,
        });
      }
    }

    for (const item of experiences) {
      if (item.published) {
        if (
          hasEmptyLocale(item.title) ||
          hasEmptyLocale(item.date) ||
          hasEmptyLocale(item.review)
        ) {
          attention.push({
            severity: "medium",
            code: "empty_locale",
            message: `Texte FR/EN incomplet: ${item.title.fr || item.slug}`,
            href: `/admin/experience/${item._id}`,
          });
        }
      } else if (looksFilledLocalized(item.title) && looksFilledLocalized(item.review)) {
        attention.push({
          severity: "low",
          code: "draft_ready",
          message: `Brouillon prêt à publier: ${item.title.fr || item.title.en}`,
          href: `/admin/experience/${item._id}`,
        });
      }
    }

    for (const item of testimonials) {
      missingImage(
        item.name,
        `/admin/testimonials/${item._id}`,
        hasImage(item.imageStorageId, item.imageUrl),
      );
      if (item.published) {
        if (hasEmptyLocale(item.role) || hasEmptyLocale(item.review)) {
          attention.push({
            severity: "medium",
            code: "empty_locale",
            message: `Texte FR/EN incomplet: ${item.name}`,
            href: `/admin/testimonials/${item._id}`,
          });
        }
      } else if (item.name.trim() && looksFilledLocalized(item.review)) {
        attention.push({
          severity: "low",
          code: "draft_ready",
          message: `Brouillon prêt à publier: ${item.name}`,
          href: `/admin/testimonials/${item._id}`,
        });
      }
    }

    for (const item of certifications) {
      missingImage(
        item.title.fr || item.title.en || item.slug,
        `/admin/certifications/${item._id}`,
        hasImage(item.imageStorageId, item.imageUrl),
      );
      if (item.published && (hasEmptyLocale(item.title) || hasEmptyLocale(item.issuer))) {
        attention.push({
          severity: "medium",
          code: "empty_locale",
          message: `Texte FR/EN incomplet: ${item.title.fr || item.slug}`,
          href: `/admin/certifications/${item._id}`,
        });
      } else if (!item.published && looksFilledLocalized(item.title)) {
        attention.push({
          severity: "low",
          code: "draft_ready",
          message: `Brouillon prêt à publier: ${item.title.fr || item.title.en}`,
          href: `/admin/certifications/${item._id}`,
        });
      }
    }

    for (const item of skills) {
      missingImage(
        item.name.fr || item.name.en || item.slug,
        `/admin/skills/${item._id}`,
        hasImage(item.imageStorageId, item.imageUrl),
      );
      if (item.published && hasEmptyLocale(item.name)) {
        attention.push({
          severity: "medium",
          code: "empty_locale",
          message: `Texte FR/EN incomplet: ${item.name.fr || item.slug}`,
          href: `/admin/skills/${item._id}`,
        });
      } else if (!item.published && looksFilledLocalized(item.name)) {
        attention.push({
          severity: "low",
          code: "draft_ready",
          message: `Brouillon prêt à publier: ${item.name.fr || item.name.en}`,
          href: `/admin/skills/${item._id}`,
        });
      }
    }

    for (const item of abilities) {
      if (item.published) {
        if (hasEmptyLocale(item.title) || hasEmptyLocale(item.description)) {
          attention.push({
            severity: "medium",
            code: "empty_locale",
            message: `Texte FR/EN incomplet: ${item.title.fr || item.slug}`,
            href: `/admin/skills/abilities/${item._id}`,
          });
        }
      } else if (
        looksFilledLocalized(item.title) &&
        looksFilledLocalized(item.description)
      ) {
        attention.push({
          severity: "low",
          code: "draft_ready",
          message: `Brouillon prêt à publier: ${item.title.fr || item.title.en}`,
          href: `/admin/skills/abilities/${item._id}`,
        });
      }
    }

    for (const photo of communityPhotos) {
      missingImage(
        photo.caption.fr || photo.caption.en || "photo",
        `/admin/galery/photos/${photo._id}`,
        hasImage(photo.imageStorageId, photo.imageUrl),
      );
      if (photo.published && (hasEmptyLocale(photo.alt) || hasEmptyLocale(photo.caption))) {
        attention.push({
          severity: "medium",
          code: "empty_locale",
          message: `Texte FR/EN incomplet: photo galerie`,
          href: `/admin/galery/photos/${photo._id}`,
        });
      }
    }

    if (about && !hasImage(about.imageStorageId, about.imageUrl)) {
      attention.push({
        severity: "medium",
        code: "missing_image",
        message: "Image manquante: À propos",
        href: "/admin/about",
      });
    }

    const recoveryLinked = await recoveryEmailLinked(ctx);
    if (!recoveryLinked) {
      attention.push({
        severity: "high",
        code: "recovery_email",
        message: "Email de récupération non lié",
        href: "/admin/settings",
      });
    }

    for (const link of socialLinks) {
      if (!link.published) {
        attention.push({
          severity: "low",
          code: "unpublished_social",
          message: `Lien social non publié: ${link.label}`,
          href: "/admin/settings",
        });
      }
    }

    // Cap attention noise
    const severityRank = { high: 0, medium: 1, low: 2 } as const;
    attention.sort(
      (a, b) =>
        severityRank[a.severity] - severityRank[b.severity] ||
        a.message.localeCompare(b.message),
    );
    const cappedAttention = attention.slice(0, 40);

    // --- 4. recentActivity ---
    const candidates: ActivityCandidate[] = [];

    for (const row of adminActivityRows) {
      candidates.push({
        at: row.at,
        label: row.label,
        entityType: row.entityType,
        href: row.href,
        action: row.action,
      });
    }

    pushUpdated(
      candidates,
      projects.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.title.fr || p.title.en || p.slug,
        href: `/admin/projects/${p._id}`,
      })),
      "projects",
    );
    pushUpdated(
      candidates,
      experiences.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.title.fr || p.title.en || p.slug,
        href: `/admin/experience/${p._id}`,
      })),
      "experiences",
    );
    pushUpdated(
      candidates,
      testimonials.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.name,
        href: `/admin/testimonials/${p._id}`,
      })),
      "testimonials",
    );
    pushUpdated(
      candidates,
      certifications.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.title.fr || p.title.en || p.slug,
        href: `/admin/certifications/${p._id}`,
      })),
      "certifications",
    );
    pushUpdated(
      candidates,
      skills.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.name.fr || p.name.en || p.slug,
        href: `/admin/skills/${p._id}`,
      })),
      "skills",
    );
    pushUpdated(
      candidates,
      abilities.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.title.fr || p.title.en || p.slug,
        href: `/admin/skills/abilities/${p._id}`,
      })),
      "abilities",
    );
    pushUpdated(
      candidates,
      communityPhotos.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.caption.fr || p.caption.en || "Photo",
        href: `/admin/galery/photos/${p._id}`,
      })),
      "communityPhotos",
    );
    pushUpdated(
      candidates,
      counterItems.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.label.fr || p.label.en,
        href: "/admin/stats",
      })),
      "counterItems",
    );
    pushUpdated(
      candidates,
      heroWords.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.text.fr || p.text.en,
        href: "/admin/hero",
      })),
      "heroWords",
    );
    pushUpdated(
      candidates,
      socialLinks.map((p) => ({
        updatedAt: p.updatedAt,
        label: p.label,
        href: "/admin/settings",
      })),
      "socialLinks",
    );
    if (settings) {
      candidates.push({
        at: settings.updatedAt,
        label: "Paramètres du site",
        entityType: "siteSettings",
        href: "/admin/settings",
        action: "updated",
      });
    }
    if (about) {
      candidates.push({
        at: about.updatedAt,
        label: "Contenu À propos",
        entityType: "aboutContent",
        href: "/admin/about",
        action: "updated",
      });
    }

    candidates.sort((a, b) => b.at - a.at);
    const recentActivity = candidates.slice(0, 10);

    // --- 5. contactFunnel ---
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const monthMs = 30 * 24 * 60 * 60 * 1000;
    const countFunnel = (since: number) => {
      let total = 0;
      let contact_form = 0;
      let inbound = 0;
      for (const msg of recentInbox) {
        if (msg.receivedAt < since) continue;
        total += 1;
        if (msg.source === "contact_form") contact_form += 1;
        else inbound += 1;
      }
      return { total, contact_form, inbound };
    };
    const contactFunnel = {
      week: countFunnel(args.now - weekMs),
      month: countFunnel(args.now - monthMs),
      unread,
    };

    // --- 6. statsSync ---
    const publishedProjects = projects.filter((p) => p.published).length;
    const counterSummary = counterItems
      .filter((c) => c.published)
      .sort((a, b) => a.order - b.order)
      .map((c) => ({
        labelFr: c.label.fr || c.label.en,
        value: c.value,
        suffix: c.suffix,
      }));
    const statsSync = {
      publishedProjects,
      counterItems: counterSummary,
      hint: projectCountHint(publishedProjects, counterSummary),
    };

    // --- 7. checklist ---
    const publishedPhotos = communityPhotos.filter((p) => p.published).length;
    const publishedTestimonials = testimonials.filter((p) => p.published).length;
    const checklist = [
      {
        id: "resume",
        label: "CV (resumeUrl) renseigné",
        ok: Boolean(settings?.resumeUrl?.trim()),
        href: "/admin/settings",
      },
      {
        id: "profile_image",
        label: "Photo de profil",
        ok: hasImage(
          settings?.profileImageStorageId,
          settings?.profileImageUrl,
        ),
        href: "/admin/settings",
      },
      {
        id: "contact_image",
        label: "Image contact",
        ok: hasImage(
          settings?.contactImageStorageId,
          settings?.contactImageUrl,
        ),
        href: "/admin/settings",
      },
      {
        id: "projects_min",
        label: "Au moins 3 projets publiés",
        ok: publishedProjects >= 3,
        href: "/admin/projects",
      },
      {
        id: "gallery_photo",
        label: "Au moins 1 photo publiée",
        ok: publishedPhotos >= 1,
        href: "/admin/galery",
      },
      {
        id: "recovery_email",
        label: "Email de récupération lié",
        ok: recoveryLinked,
        href: "/admin/settings",
      },
      {
        id: "testimonial",
        label: "Au moins 1 témoignage publié",
        ok: publishedTestimonials >= 1,
        href: "/admin/testimonials",
      },
      {
        id: "contact_email",
        label: "Email de contact renseigné",
        ok: Boolean(settings?.contactEmail?.trim()),
        href: "/admin/settings",
      },
    ];

    // --- 8-10 analytics ---
    const endDay = dayKeyUtc(args.now);
    const startDay = dayKeyUtc(args.now - 29 * 24 * 60 * 60 * 1000);
    const dailyRows = await loadDailyRange(ctx, startDay, endDay);
    const analytics = summarizeDaily(dailyRows, args.now);

    return {
      inbox,
      inventory,
      attention: cappedAttention,
      recentActivity,
      contactFunnel,
      statsSync,
      checklist,
      visits: analytics.visits,
      sections: analytics.sections,
      ctas: analytics.ctas,
    };
  },
});
