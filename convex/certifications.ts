import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { logActivity } from "./lib/activity";
import { vLocalizedString } from "./lib/i18n";
import {
  deleteStorageIfReplaced,
  resolveStorageOrUrl,
} from "./lib/media";

const certificationFields = {
  slug: v.string(),
  title: vLocalizedString,
  issuer: vLocalizedString,
  date: v.string(),
  link: v.optional(v.string()),
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  order: v.number(),
  published: v.boolean(),
};

async function withResolvedMedia(
  ctx: QueryCtx | MutationCtx,
  cert: Doc<"certifications">,
) {
  return {
    ...cert,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      cert.imageStorageId,
      cert.imageUrl,
    ),
  };
}

async function assertSlugAvailable(
  ctx: MutationCtx,
  slug: string,
  excludeId?: Id<"certifications">,
) {
  const existing = await ctx.db
    .query("certifications")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (existing && existing._id !== excludeId) {
    throw new Error("Ce slug est deja utilise");
  }
}

const seedData = [
  {
    slug: "meta-frontend",
    title: {
      en: "Introduction to Front-End Development",
      fr: "Introduction to Front-End Development",
    },
    issuer: {
      en: "Meta · Coursera",
      fr: "Meta · Coursera",
    },
    date: "2026",
    link: "https://www.coursera.org/account/accomplishments/records/ATRC28J9OATE",
    imageUrl: "/images/cert_3.png",
    order: 0,
  },
  {
    slug: "award-winning-websites",
    title: {
      en: "Award-Winning Marketing Websites",
      fr: "Award-Winning Marketing Websites",
    },
    issuer: {
      en: "Master.dev (Formerly Frontend Masters)",
      fr: "Master.dev (Formerly Frontend Masters)",
    },
    date: "2026",
    link: "https://static.frontendmasters.com/ud/c/6766641c13/SzzjuMETMd/winning-websites-masterdev.pdf",
    imageUrl: "/images/cert_1.png",
    order: 1,
  },
  {
    slug: "aws-deploying-v3",
    title: {
      en: "Deploying Web Applications on AWS, v3",
      fr: "Deploying Web Applications on AWS, v3",
    },
    issuer: {
      en: "Master.dev (Formerly Frontend Masters)",
      fr: "Master.dev (Formerly Frontend Masters)",
    },
    date: "2026",
    link: "https://static.frontendmasters.com/ud/c/6766641c13/QVoCclqyWg/aws-v3-masterdev.pdf",
    imageUrl: "/images/cert_2.png",
    order: 2,
  },
] as const;

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db
      .query("certifications")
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
      .query("certifications")
      .withIndex("by_order")
      .collect();
    const sorted = all.sort((a, b) => a.order - b.order);
    return await Promise.all(
      sorted.map((item) => withResolvedMedia(ctx, item)),
    );
  },
});

export const get = query({
  args: { id: v.id("certifications") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const cert = await ctx.db.get(id);
    if (!cert) return null;
    return await withResolvedMedia(ctx, cert);
  },
});

export const create = mutation({
  args: certificationFields,
  returns: v.id("certifications"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await assertSlugAvailable(ctx, args.slug);
    const id = await ctx.db.insert("certifications", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "certifications",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/certifications/${id}`,
    });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("certifications"),
    ...certificationFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Certification introuvable");
    }
    await assertSlugAvailable(ctx, args.slug, id);
    await deleteStorageIfReplaced(
      ctx,
      existing.imageStorageId,
      args.imageStorageId,
    );
    await ctx.db.patch(id, {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "updated",
      entityType: "certifications",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/certifications/${id}`,
    });
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("certifications") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Certification introuvable");
    }
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "certifications",
      entityId: id,
      label: existing.title.fr || existing.title.en || existing.slug,
      href: "/admin/certifications",
    });
    return null;
  },
});

export const reorder = mutation({
  args: {
    orderedIds: v.array(v.id("certifications")),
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
      entityType: "certifications",
      label: "Certifications reordonnees",
      href: "/admin/certifications",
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
    const existing = await ctx.db.query("certifications").take(1);
    if (existing.length > 0) {
      return { inserted: 0, skipped: true };
    }

    const now = Date.now();
    for (const item of seedData) {
      await ctx.db.insert("certifications", {
        slug: item.slug,
        title: { ...item.title },
        issuer: { ...item.issuer },
        date: item.date,
        link: item.link,
        imageUrl: item.imageUrl,
        order: item.order,
        published: true,
        updatedAt: now,
      });
    }

    await logActivity(ctx, {
      action: "seeded",
      entityType: "certifications",
      label: `${seedData.length} certifications importees`,
      href: "/admin/certifications",
    });
    return { inserted: seedData.length, skipped: false };
  },
});