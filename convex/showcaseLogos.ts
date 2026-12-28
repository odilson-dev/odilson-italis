import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { logActivity } from "./lib/activity";
import { resolveStorageOrUrl } from "./lib/media";

const showcaseLogoFields = {
  slug: v.string(),
  name: v.string(),
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  order: v.number(),
  published: v.boolean(),
};

async function withResolvedMedia(
  ctx: QueryCtx | MutationCtx,
  logo: Doc<"showcaseLogos">,
) {
  return {
    ...logo,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      logo.imageStorageId,
      logo.imageUrl,
    ),
  };
}

async function assertSlugAvailable(
  ctx: MutationCtx,
  slug: string,
  excludeId?: Id<"showcaseLogos">,
) {
  const existing = await ctx.db
    .query("showcaseLogos")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (existing && existing._id !== excludeId) {
    throw new Error("Ce slug est deja utilise");
  }
}

function assertHasImage(args: {
  imageStorageId?: Id<"_storage">;
  imageUrl?: string;
}) {
  if (!args.imageStorageId && !args.imageUrl) {
    throw new Error("Ajoutez un logo");
  }
}

async function storageUsedElsewhere(
  ctx: MutationCtx,
  storageId: Id<"_storage">,
  excludeLogoId?: Id<"showcaseLogos">,
) {
  const logos = await ctx.db.query("showcaseLogos").take(100);
  if (
    logos.some(
      (logo) =>
        logo._id !== excludeLogoId && logo.imageStorageId === storageId,
    )
  ) {
    return true;
  }

  const experiences = await ctx.db.query("experiences").take(100);
  return experiences.some(
    (experience) =>
      experience.logoStorageId === storageId ||
      experience.imageStorageId === storageId,
  );
}

async function deleteStorageIfUnused(
  ctx: MutationCtx,
  storageId: Id<"_storage"> | undefined,
  excludeLogoId?: Id<"showcaseLogos">,
) {
  if (!storageId) return;
  if (await storageUsedElsewhere(ctx, storageId, excludeLogoId)) return;
  await ctx.storage.delete(storageId);
}

async function readShowColors(ctx: QueryCtx | MutationCtx) {
  const settings = await ctx.db
    .query("showcaseLogoSettings")
    .withIndex("by_key", (q) => q.eq("key", "default"))
    .unique();
  return settings?.showColors ?? true;
}

const showcaseLogoReturn = v.object({
  _id: v.id("showcaseLogos"),
  _creationTime: v.number(),
  slug: v.string(),
  name: v.string(),
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  order: v.number(),
  published: v.boolean(),
  updatedAt: v.number(),
  resolvedImageUrl: v.union(v.string(), v.null()),
});

export const listPublished = query({
  args: {},
  returns: v.object({
    configured: v.boolean(),
    showColors: v.boolean(),
    logos: v.array(showcaseLogoReturn),
  }),
  handler: async (ctx) => {
    const showColors = await readShowColors(ctx);
    const existing = await ctx.db.query("showcaseLogos").take(1);
    if (existing.length === 0) {
      return { configured: false, showColors, logos: [] };
    }

    const all = await ctx.db
      .query("showcaseLogos")
      .withIndex("by_order")
      .take(100);
    const published = all
      .filter((item) => item.published)
      .sort((a, b) => a.order - b.order);

    return {
      configured: true,
      showColors,
      logos: await Promise.all(
        published.map((item) => withResolvedMedia(ctx, item)),
      ),
    };
  },
});

export const getSettings = query({
  args: {},
  returns: v.object({
    showColors: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return { showColors: await readShowColors(ctx) };
  },
});

export const setShowColors = mutation({
  args: { showColors: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { showColors }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("showcaseLogoSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const updatedAt = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { showColors, updatedAt });
    } else {
      await ctx.db.insert("showcaseLogoSettings", {
        key: "default",
        showColors,
        updatedAt,
      });
    }
    await logActivity(ctx, {
      action: "updated",
      entityType: "showcaseLogoSettings",
      label: showColors
        ? "Couleurs des logos activees"
        : "Couleurs des logos desactivees",
      href: "/admin/logos",
    });
    return null;
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const all = await ctx.db
      .query("showcaseLogos")
      .withIndex("by_order")
      .take(100);
    const sorted = all.sort((a, b) => a.order - b.order);
    return await Promise.all(
      sorted.map((item) => withResolvedMedia(ctx, item)),
    );
  },
});

export const get = query({
  args: { id: v.id("showcaseLogos") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const logo = await ctx.db.get(id);
    if (!logo) return null;
    return await withResolvedMedia(ctx, logo);
  },
});

export const create = mutation({
  args: showcaseLogoFields,
  returns: v.id("showcaseLogos"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    assertHasImage(args);
    await assertSlugAvailable(ctx, args.slug);
    const id = await ctx.db.insert("showcaseLogos", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "showcaseLogos",
      entityId: id,
      label: args.name || args.slug,
      href: `/admin/logos/${id}`,
    });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("showcaseLogos"),
    ...showcaseLogoFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    assertHasImage(args);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Logo introuvable");
    }
    await assertSlugAvailable(ctx, args.slug, id);

    if (
      existing.imageStorageId &&
      existing.imageStorageId !== args.imageStorageId
    ) {
      await deleteStorageIfUnused(ctx, existing.imageStorageId, id);
    }

    await ctx.db.patch(id, {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "updated",
      entityType: "showcaseLogos",
      entityId: id,
      label: args.name || args.slug,
      href: `/admin/logos/${id}`,
    });
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("showcaseLogos") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Logo introuvable");
    }
    await ctx.db.delete(id);
    await deleteStorageIfUnused(ctx, existing.imageStorageId, id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "showcaseLogos",
      entityId: id,
      label: existing.name || existing.slug,
      href: "/admin/logos",
    });
    return null;
  },
});

export const reorder = mutation({
  args: {
    orderedIds: v.array(v.id("showcaseLogos")),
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
      entityType: "showcaseLogos",
      label: "Logos reordonnes",
      href: "/admin/logos",
    });
    return null;
  },
});

export const seedFromExperiences = mutation({
  args: {},
  returns: v.object({
    inserted: v.number(),
    skipped: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("showcaseLogos").take(1);
    if (existing.length > 0) {
      return { inserted: 0, skipped: true };
    }

    const experiences = await ctx.db
      .query("experiences")
      .withIndex("by_order")
      .take(100);
    const published = experiences
      .filter((item) => item.published)
      .sort((a, b) => a.order - b.order);

    const now = Date.now();
    let inserted = 0;
    for (const experience of published) {
      if (!experience.logoStorageId && !experience.logoUrl) continue;
      await ctx.db.insert("showcaseLogos", {
        slug: experience.slug,
        name: experience.title.fr || experience.title.en || experience.slug,
        imageStorageId: experience.logoStorageId,
        imageUrl: experience.logoUrl,
        order: inserted,
        published: true,
        updatedAt: now,
      });
      inserted += 1;
    }

    await logActivity(ctx, {
      action: "seeded",
      entityType: "showcaseLogos",
      label: `${inserted} logos importes`,
      href: "/admin/logos",
    });
    return { inserted, skipped: false };
  },
});
