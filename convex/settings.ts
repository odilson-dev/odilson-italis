import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { logActivity } from "./lib/activity";
import { vLocalizedString } from "./lib/i18n";
import {
  deleteStorageIfReplaced,
  resolveStorageOrUrl,
} from "./lib/media";

const settingsFields = {
  displayName: v.string(),
  legalName: v.string(),
  role: vLocalizedString,
  profileImageStorageId: v.optional(v.id("_storage")),
  profileImageUrl: v.optional(v.string()),
  contactImageStorageId: v.optional(v.id("_storage")),
  contactImageUrl: v.optional(v.string()),
  resumeUrl: v.string(),
  contactEmail: v.string(),
  contactToName: v.string(),
};

const socialFields = {
  key: v.string(),
  label: v.string(),
  url: v.string(),
  order: v.number(),
  published: v.boolean(),
};

async function withSettingsMedia(
  ctx: QueryCtx | MutationCtx,
  settings: Doc<"siteSettings">,
) {
  return {
    ...settings,
    resolvedProfileImageUrl: await resolveStorageOrUrl(
      ctx,
      settings.profileImageStorageId,
      settings.profileImageUrl,
    ),
    resolvedContactImageUrl: await resolveStorageOrUrl(
      ctx,
      settings.contactImageStorageId,
      settings.contactImageUrl,
    ),
  };
}

export const get = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (!settings) return null;
    return await withSettingsMedia(ctx, settings);
  },
});

export const listSocials = query({
  args: {},
  handler: async (ctx) => {
    const links = await ctx.db
      .query("socialLinks")
      .withIndex("by_order")
      .collect();
    return links
      .filter((link) => link.published)
      .sort((a, b) => a.order - b.order);
  },
});

export const listAllSocials = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const links = await ctx.db
      .query("socialLinks")
      .withIndex("by_order")
      .collect();
    return links.sort((a, b) => a.order - b.order);
  },
});

export const upsert = mutation({
  args: settingsFields,
  returns: v.id("siteSettings"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (existing) {
      await deleteStorageIfReplaced(
        ctx,
        existing.profileImageStorageId,
        args.profileImageStorageId,
      );
      await deleteStorageIfReplaced(
        ctx,
        existing.contactImageStorageId,
        args.contactImageStorageId,
      );
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
      await logActivity(ctx, {
        action: "updated",
        entityType: "siteSettings",
        entityId: existing._id,
        label: "Parametres du site",
        href: "/admin/settings",
      });
      return existing._id;
    }
    const id = await ctx.db.insert("siteSettings", {
      key: "default",
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "siteSettings",
      entityId: id,
      label: "Parametres du site",
      href: "/admin/settings",
    });
    return id;
  },
});

export const createSocial = mutation({
  args: socialFields,
  returns: v.id("socialLinks"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("socialLinks")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
    if (existing) {
      throw new Error("Cette cle de reseau existe deja");
    }
    const id = await ctx.db.insert("socialLinks", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "socialLinks",
      entityId: id,
      label: args.label,
      href: "/admin/settings",
    });
    return id;
  },
});

export const updateSocial = mutation({
  args: {
    id: v.id("socialLinks"),
    ...socialFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Lien social introuvable");
    const conflict = await ctx.db
      .query("socialLinks")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
    if (conflict && conflict._id !== id) {
      throw new Error("Cette cle de reseau existe deja");
    }
    await ctx.db.patch(id, { ...args, updatedAt: Date.now() });
    await logActivity(ctx, {
      action: "updated",
      entityType: "socialLinks",
      entityId: id,
      label: args.label,
      href: "/admin/settings",
    });
    return null;
  },
});

export const removeSocial = mutation({
  args: { id: v.id("socialLinks") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Lien social introuvable");
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "socialLinks",
      entityId: id,
      label: existing.label,
      href: "/admin/settings",
    });
    return null;
  },
});
export const seedFromLocales = mutation({
  args: {},
  returns: v.object({
    settings: v.boolean(),
    socials: v.number(),
    skipped: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const existingSocial = await ctx.db.query("socialLinks").take(1);

    if (existing && existingSocial.length > 0) {
      return { settings: false, socials: 0, skipped: true };
    }

    const now = Date.now();
    let settings = false;
    let socials = 0;

    if (!existing) {
      await ctx.db.insert("siteSettings", {
        key: "default",
        displayName: "Odilson Italis",
        legalName: "Odilson W. Italis",
        role: {
          en: "FullStack Developer",
          fr: "Développeur FullStack",
        },
        profileImageUrl: "/images/profile.png",
        contactImageUrl: "/images/shooting-2.png",
        resumeUrl: "https://rxresu.me/odilson-dev/odilson-italis-resume",
        contactEmail: "italisodilsonwoodly@gmail.com", // notify destination (Gmail); public from-address is hello@odilsonitalis.com
        contactToName: "Odilson Italis",
        updatedAt: now,
      });
      settings = true;
    }

    if (existingSocial.length === 0) {
      const socialSeed = [
        {
          key: "instagram",
          label: "Instagram",
          url: "https://instagram.com/odilson.dev",
          order: 0,
        },
        {
          key: "github",
          label: "GitHub",
          url: "https://github.com/odilson-dev",
          order: 1,
        },
        {
          key: "twitter",
          label: "Twitter",
          url: "https://twitter.com/odilsonDev",
          order: 2,
        },
        {
          key: "linkedin",
          label: "LinkedIn",
          url: "https://linkedin.com/in/odilson-dev",
          order: 3,
        },
      ];
      for (const link of socialSeed) {
        await ctx.db.insert("socialLinks", {
          ...link,
          published: true,
          updatedAt: now,
        });
        socials += 1;
      }
    }

    if (settings || socials > 0) {
      await logActivity(ctx, {
        action: "seeded",
        entityType: "siteSettings",
        label: "Parametres et reseaux importes",
        href: "/admin/settings",
      });
    }
    return { settings, socials, skipped: false };
  },
});
