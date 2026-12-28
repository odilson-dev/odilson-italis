import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { logActivity } from "./lib/activity";
import { vLocalizedString, vLocalizedStringList } from "./lib/i18n";
import {
  deleteStorageIfReplaced,
  resolveStorageOrUrl,
} from "./lib/media";

const experienceFields = {
  slug: v.string(),
  title: vLocalizedString,
  date: vLocalizedString,
  review: vLocalizedString,
  responsibilities: vLocalizedStringList,
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  logoStorageId: v.optional(v.id("_storage")),
  logoUrl: v.optional(v.string()),
  logoBgColor: v.optional(v.string()),
  projectUrl: v.optional(v.string()),
  order: v.number(),
  published: v.boolean(),
};

function normalizeProjectUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("URL du projet invalide");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("URL du projet invalide");
  }

  return parsed.href.replace(/\/+$/, "");
}

async function withResolvedMedia(
  ctx: QueryCtx | MutationCtx,
  experience: Doc<"experiences">,
) {
  return {
    ...experience,
    projectUrl: experience.projectUrl?.replace(/\/+$/, ""),
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      experience.imageStorageId,
      experience.imageUrl,
    ),
    resolvedLogoUrl: await resolveStorageOrUrl(
      ctx,
      experience.logoStorageId,
      experience.logoUrl,
    ),
  };
}

async function assertSlugAvailable(
  ctx: MutationCtx,
  slug: string,
  excludeId?: Id<"experiences">,
) {
  const existing = await ctx.db
    .query("experiences")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (existing && existing._id !== excludeId) {
    throw new Error("Ce slug est deja utilise");
  }
}

const seedData = [
  {
    slug: "creaticshub",
    title: {
      en: "Frontend Developer",
      fr: "Développeur Frontend",
    },
    date: {
      en: "November 2024 - Present",
      fr: "Novembre 2024 - Présent",
    },
    review: {
      en: "Odilson brought creativity and technical expertise to the team, significantly improving our frontend performance. His work has been invaluable in delivering faster experiences.",
      fr: "Odilson a apporté créativité et expertise technique à l'équipe, améliorant significativement les performances front-end. Son travail a été inestimable pour offrir des expériences plus rapides.",
    },
    responsibilities: {
      en: [
        "Developed and maintained user-facing features for the CreaticsHub WebApp.",
        "Collaborated closely with UI/UX designers to ensure seamless user experiences.",
        "Optimized web applications for maximum speed and scalability.",
      ],
      fr: [
        "Développement et maintenance des fonctionnalités de l'application web CreaticsHub.",
        "Collaboration étroite avec les designers UI/UX pour des expériences utilisateur fluides.",
        "Optimisation des applications web pour une vitesse et une évolutivité maximales.",
      ],
    },
    imageUrl: "/images/logos/creaticshub_2.png",
    logoUrl: "/images/logos/creaticshub_1.png",
    order: 0,
  },
  {
    slug: "agronou",
    title: {
      en: "Full-Stack Developer · AGRONOU (NOU Marketplace)",
      fr: "Développeur Full-Stack · AGRONOU (NOU Marketplace)",
    },
    date: {
      en: "May 2026 - Present",
      fr: "Juin 2026 - Présent",
    },
    review: {
      en: "On AGRONOU, Odilson has been a genuine asset. His sense of ownership stands out—he owns outcomes, not just tasks. He digs into the why, asks sharp questions about real-world challenges in Haiti and the Caribbean, and builds for users' real needs.",
      fr: "Sur AGRONOU, Odilson a été un véritable atout. Son sens des responsabilités ressort : il vise les résultats, pas seulement les tâches. Il creuse le pourquoi, pose des questions pertinentes sur les défis en Haïti et dans les Caraïbes, et construit pour les vrais besoins des utilisateurs.",
    },
    responsibilities: {
      en: [
        "Built admin and seller dashboards for NOU — multi-vendor marketplace for Haitian SMEs (Next.js, Convex, Clerk).",
        "Shipped product management, business verification, and multi-currency storefront flows across web and Expo mobile.",
        "Integrated transactional email (Resend), auth sync, and payment-related marketplace workflows (Stripe, MonCash, PayPal).",
      ],
      fr: [
        "Conception des tableaux de bord admin et vendeur pour NOU — marketplace multi-vendeurs pour les PME haïtiennes (Next.js, Convex, Clerk).",
        "Livraison de la gestion produits, de la vérification des entreprises et des parcours multi-devises sur le web et l'app Expo.",
        "Intégration des e-mails transactionnels (Resend), de la sync auth et des flux marketplace liés aux paiements (Stripe, MonCash, PayPal).",
      ],
    },
    imageUrl: "/images/logos/nou-logo.svg",
    logoUrl: "/images/logos/nou-logo.svg",
    logoBgColor: "#F7F3EB",
    order: 1,
  },
  {
    slug: "cci-sud",
    title: {
      en: "Full-Stack Developer · CCI Sud Haïti",
      fr: "Développeur Full-Stack · CCI Sud Haïti",
    },
    date: {
      en: "September 2026 - Present",
      fr: "Septembre 2026 - Présent",
    },
    review: {
      en: "CCI Sud Haïti now has a public site for the chamber: members, publications, events, gallery, and membership, in French, Haitian Creole, and English.",
      fr: "La CCI Sud Haïti dispose d'un site public pour la chambre : membres, publications, événements, galerie et adhésion, en français, en kreyòl et en anglais.",
    },
    responsibilities: {
      en: [
        "Built the public website for the Chambre de Commerce et d'Industrie du Sud (Next.js, Convex, Tailwind).",
        "Shipped membership, publications, events, gallery, and forms for contact, applications, and the newsletter.",
        "Localized the site in French, Haitian Creole, and English, with SEO and a sitemap.",
      ],
      fr: [
        "Conception du site public de la Chambre de Commerce et d'Industrie du Sud (Next.js, Convex, Tailwind).",
        "Livraison des parcours adhésion, publications, événements et galerie, plus les formulaires de contact, de candidature et d'infolettre.",
        "Site en français, kreyòl et anglais, avec SEO et sitemap.",
      ],
    },
    imageUrl: "/images/logos/ccis-wordmark.png",
    logoUrl: "/images/logos/ccis-mark.png",
    order: 2,
  },
] as const;

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db
      .query("experiences")
      .withIndex("by_order")
      .collect();
    const published = all
      .filter((item) => item.published)
      .sort((a, b) => a.order - b.order);
    return await Promise.all(
      published.map((item) => withResolvedMedia(ctx, item)),
    );
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const all = await ctx.db
      .query("experiences")
      .withIndex("by_order")
      .collect();
    const sorted = all.sort((a, b) => a.order - b.order);
    return await Promise.all(
      sorted.map((item) => withResolvedMedia(ctx, item)),
    );
  },
});

export const get = query({
  args: { id: v.id("experiences") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const experience = await ctx.db.get(id);
    if (!experience) return null;
    return await withResolvedMedia(ctx, experience);
  },
});

export const create = mutation({
  args: experienceFields,
  returns: v.id("experiences"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await assertSlugAvailable(ctx, args.slug);
    const id = await ctx.db.insert("experiences", {
      ...args,
      projectUrl: normalizeProjectUrl(args.projectUrl),
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "experiences",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/experience/${id}`,
    });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("experiences"),
    ...experienceFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Experience introuvable");
    }
    await assertSlugAvailable(ctx, args.slug, id);

    await deleteStorageIfReplaced(
      ctx,
      existing.imageStorageId,
      args.imageStorageId,
    );
    await deleteStorageIfReplaced(
      ctx,
      existing.logoStorageId,
      args.logoStorageId,
    );

    await ctx.db.patch(id, {
      ...args,
      projectUrl: normalizeProjectUrl(args.projectUrl),
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "updated",
      entityType: "experiences",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/experience/${id}`,
    });
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("experiences") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Experience introuvable");
    }
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    if (existing.logoStorageId) {
      await ctx.storage.delete(existing.logoStorageId);
    }
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "experiences",
      entityId: id,
      label: existing.title.fr || existing.title.en || existing.slug,
      href: "/admin/experience",
    });
    return null;
  },
});

export const reorder = mutation({
  args: {
    orderedIds: v.array(v.id("experiences")),
  },
  returns: v.null(),
  handler: async (ctx, { orderedIds }) => {
    await requireAdmin(ctx);
    for (let i = 0; i < orderedIds.length; i++) {
      const id = orderedIds[i];
      const existing = await ctx.db.get(id);
      if (!existing) continue;
      await ctx.db.patch(id, { order: i, updatedAt: Date.now() });
    }
    await logActivity(ctx, {
      action: "reordered",
      entityType: "experiences",
      label: "Experiences reordonnees",
      href: "/admin/experience",
    });
    return null;
  },
});

export const seedFromLocales = mutation({
  args: {},
  returns: v.object({
    inserted: v.number(),
    skipped: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("experiences").take(1);
    if (existing.length > 0) {
      return { inserted: 0, skipped: true };
    }

    const now = Date.now();
    for (const item of seedData) {
      await ctx.db.insert("experiences", {
        slug: item.slug,
        title: { ...item.title },
        date: { ...item.date },
        review: { ...item.review },
        responsibilities: {
          en: [...item.responsibilities.en],
          fr: [...item.responsibilities.fr],
        },
        imageUrl: item.imageUrl,
        logoUrl: item.logoUrl,
        logoBgColor: "logoBgColor" in item ? item.logoBgColor : undefined,
        order: item.order,
        published: true,
        updatedAt: now,
      });
    }

    await logActivity(ctx, {
      action: "seeded",
      entityType: "experiences",
      label: `${seedData.length} experiences importees`,
      href: "/admin/experience",
    });
    return { inserted: seedData.length, skipped: false };
  },
});
