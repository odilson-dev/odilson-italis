import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { logActivity } from "./lib/activity";
import { vLocalizedString } from "./lib/i18n";

const projectFields = {
  slug: v.string(),
  title: vLocalizedString,
  description: vLocalizedString,
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  bgColor: v.optional(v.string()),
  githubUrl: v.string(),
  liveUrl: v.optional(v.string()),
  stars: v.number(),
  forks: v.number(),
  stack: v.array(v.string()),
  order: v.number(),
  published: v.boolean(),
};

async function resolveImageUrl(
  ctx: QueryCtx | MutationCtx,
  project: Doc<"projects">,
): Promise<string | null> {
  if (project.imageStorageId) {
    const url = await ctx.storage.getUrl(project.imageStorageId);
    if (url) return url;
  }
  return project.imageUrl ?? null;
}

async function withResolvedImage(
  ctx: QueryCtx | MutationCtx,
  project: Doc<"projects">,
) {
  return {
    ...project,
    resolvedImageUrl: await resolveImageUrl(ctx, project),
  };
}

async function assertSlugAvailable(
  ctx: MutationCtx,
  slug: string,
  excludeId?: Id<"projects">,
) {
  const existing = await ctx.db
    .query("projects")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (existing && existing._id !== excludeId) {
    throw new Error("Ce slug est deja utilise");
  }
}

const seedData = [
  {
    slug: "not-whatsapp",
    title: {
      en: "Not WhatsApp — Real-Time Messaging with Convex",
      fr: "Not WhatsApp — Messagerie temps réel avec Convex",
    },
    description: {
      en: "A WhatsApp-inspired chat app with 1:1 & group messaging, statuses, read receipts, presence, and an admin moderation panel — built with Next.js 16, Convex, and Clerk.",
      fr: "Une appli de chat inspirée de WhatsApp : messages 1:1 et groupes, statuts, accusés de lecture, présence et panneau d'admin — Next.js 16, Convex et Clerk.",
    },
    imageUrl: "/images/project-not-whatsapp.png",
    githubUrl: "https://github.com/odilson-dev/whatsapp-clone",
    liveUrl: "https://not-whatsapp-three.vercel.app",
    stars: 0,
    forks: 0,
    stack: [
      "Next.js",
      "React",
      "Convex",
      "Clerk",
      "Tailwind CSS",
      "TypeScript",
    ],
    order: 0,
  },
  {
    slug: "rplace-convex",
    title: {
      en: "r/place × Convex — Real-Time Collaborative Pixel Canvas",
      fr: "r/place × Convex — Toile collaborative en temps réel",
    },
    description: {
      en: "A multiplayer r/place-style canvas with instant sync powered by Convex—reactive queries, batched mutations, and optimistic UI on Next.js 16 & React 19.",
      fr: "Une toile collaborative style r/place avec synchronisation instantanée via Convex — requêtes réactives, mutations groupées et UI optimiste sur Next.js 16 & React 19.",
    },
    imageUrl: "/images/project-rplace-convex.png",
    bgColor: "#FFF5E1",
    githubUrl: "https://github.com/odilson-dev/rpkace-convex",
    liveUrl: "https://rplace-convex-lime.vercel.app/",
    stars: 0,
    forks: 0,
    stack: ["Next.js", "React", "Convex", "Tailwind CSS", "TypeScript"],
    order: 1,
  },
  {
    slug: "weather-app",
    title: {
      en: "Weather App",
      fr: "Weather App",
    },
    description: {
      en: "A weather forecast site for any city, using the OpenWeatherMap API: temperature, conditions, humidity, and wind speed.",
      fr: "Un site de prévisions météo pour n'importe quelle ville, via l'API OpenWeatherMap : température, conditions, humidité et vitesse du vent.",
    },
    imageUrl: "/images/project-weather-app.png",
    githubUrl: "https://github.com/odilson-dev/weather-app",
    liveUrl: "https://odilson-dev.github.io/weather-app/",
    stars: 1,
    forks: 0,
    stack: ["JavaScript", "HTML", "CSS", "Webpack", "OpenWeatherMap"],
    order: 2,
  },
] as const;

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("projects").withIndex("by_order").collect();
    const published = all
      .filter((project) => project.published)
      .sort((a, b) => a.order - b.order);
    return await Promise.all(
      published.map((project) => withResolvedImage(ctx, project)),
    );
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const all = await ctx.db.query("projects").withIndex("by_order").collect();
    const sorted = all.sort((a, b) => a.order - b.order);
    return await Promise.all(
      sorted.map((project) => withResolvedImage(ctx, project)),
    );
  },
});

export const get = query({
  args: { id: v.id("projects") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const project = await ctx.db.get(id);
    if (!project) return null;
    return await withResolvedImage(ctx, project);
  },
});

export const create = mutation({
  args: projectFields,
  returns: v.id("projects"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await assertSlugAvailable(ctx, args.slug);
    const id = await ctx.db.insert("projects", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "projects",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/projects/${id}`,
    });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("projects"),
    ...projectFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Projet introuvable");
    }
    await assertSlugAvailable(ctx, args.slug, id);

    const previousStorageId = existing.imageStorageId;
    const nextStorageId = args.imageStorageId;
    if (
      previousStorageId &&
      previousStorageId !== nextStorageId
    ) {
      await ctx.storage.delete(previousStorageId);
    }

    await ctx.db.patch(id, {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "updated",
      entityType: "projects",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/projects/${id}`,
    });
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("projects") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Projet introuvable");
    }
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "projects",
      entityId: id,
      label: existing.title.fr || existing.title.en || existing.slug,
      href: "/admin/projects",
    });
    return null;
  },
});

export const reorder = mutation({
  args: {
    orderedIds: v.array(v.id("projects")),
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
      entityType: "projects",
      label: "Projets reordonnes",
      href: "/admin/projects",
    });
    return null;
  },
});

/**
 * Idempotent seed: inserts the portfolio's current projects if the table is empty.
 */
export const seedFromLocales = mutation({
  args: {},
  returns: v.object({
    inserted: v.number(),
    skipped: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("projects").take(1);
    if (existing.length > 0) {
      return { inserted: 0, skipped: true };
    }

    const now = Date.now();
    for (const project of seedData) {
      await ctx.db.insert("projects", {
        slug: project.slug,
        title: { ...project.title },
        description: { ...project.description },
        imageUrl: project.imageUrl,
        bgColor: "bgColor" in project ? project.bgColor : undefined,
        githubUrl: project.githubUrl,
        liveUrl: project.liveUrl,
        stars: project.stars,
        forks: project.forks,
        stack: [...project.stack],
        order: project.order,
        published: true,
        updatedAt: now,
      });
    }

    await logActivity(ctx, {
      action: "seeded",
      entityType: "projects",
      label: `${seedData.length} projets importes`,
      href: "/admin/projects",
    });
    return { inserted: seedData.length, skipped: false };
  },
});
