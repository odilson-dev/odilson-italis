import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { logActivity } from "./lib/activity";
import { vLocalizedString, vLocalizedStringList } from "./lib/i18n";
import {
  deleteStorageIfReplaced,
  resolveStorageOrUrl,
} from "./lib/media";

const heroFields = {
  shaping: vLocalizedString,
  intoRealProjects: vLocalizedString,
  thatDeliverResults: vLocalizedString,
  bio: vLocalizedString,
  cta: vLocalizedString,
};

const aboutFields = {
  title: vLocalizedString,
  sub: vLocalizedString,
  paragraphs: vLocalizedStringList,
  communityLink: vLocalizedString,
  communitySuffix: vLocalizedString,
  viewWork: vLocalizedString,
  communityParagraphIndex: v.number(),
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
};

const heroWordFields = {
  text: vLocalizedString,
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  order: v.number(),
  published: v.boolean(),
};

const counterFields = {
  value: v.number(),
  suffix: v.string(),
  label: vLocalizedString,
  order: v.number(),
  published: v.boolean(),
};

async function withHeroWordMedia(
  ctx: QueryCtx | MutationCtx,
  word: Doc<"heroWords">,
) {
  return {
    ...word,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      word.imageStorageId,
      word.imageUrl,
    ),
  };
}

async function withAboutMedia(
  ctx: QueryCtx | MutationCtx,
  about: Doc<"aboutContent">,
) {
  return {
    ...about,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      about.imageStorageId,
      about.imageUrl,
    ),
  };
}

export const getHero = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("heroContent")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
  },
});

export const listHeroWords = query({
  args: {},
  handler: async (ctx) => {
    const words = await ctx.db.query("heroWords").withIndex("by_order").collect();
    const published = words
      .filter((word) => word.published)
      .sort((a, b) => a.order - b.order);
    return await Promise.all(
      published.map((word) => withHeroWordMedia(ctx, word)),
    );
  },
});

export const listAllHeroWords = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const words = await ctx.db.query("heroWords").withIndex("by_order").collect();
    const sorted = words.sort((a, b) => a.order - b.order);
    return await Promise.all(
      sorted.map((word) => withHeroWordMedia(ctx, word)),
    );
  },
});

export const getAbout = query({
  args: {},
  handler: async (ctx) => {
    const about = await ctx.db
      .query("aboutContent")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (!about) return null;
    return await withAboutMedia(ctx, about);
  },
});

export const listCounters = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db
      .query("counterItems")
      .withIndex("by_order")
      .collect();
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.order - b.order);
  },
});

export const listAllCounters = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const items = await ctx.db
      .query("counterItems")
      .withIndex("by_order")
      .collect();
    return items.sort((a, b) => a.order - b.order);
  },
});

export const upsertHero = mutation({
  args: heroFields,
  returns: v.id("heroContent"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("heroContent")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
      await logActivity(ctx, {
        action: "updated",
        entityType: "heroContent",
        entityId: existing._id,
        label: "Contenu hero",
        href: "/admin/hero",
      });
      return existing._id;
    }
    const id = await ctx.db.insert("heroContent", {
      key: "default",
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "heroContent",
      entityId: id,
      label: "Contenu hero",
      href: "/admin/hero",
    });
    return id;
  },
});

export const upsertAbout = mutation({
  args: aboutFields,
  returns: v.id("aboutContent"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("aboutContent")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (existing) {
      await deleteStorageIfReplaced(
        ctx,
        existing.imageStorageId,
        args.imageStorageId,
      );
      await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
      await logActivity(ctx, {
        action: "updated",
        entityType: "aboutContent",
        entityId: existing._id,
        label: "Contenu A propos",
        href: "/admin/about",
      });
      return existing._id;
    }
    const id = await ctx.db.insert("aboutContent", {
      key: "default",
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "aboutContent",
      entityId: id,
      label: "Contenu A propos",
      href: "/admin/about",
    });
    return id;
  },
});

export const createHeroWord = mutation({
  args: heroWordFields,
  returns: v.id("heroWords"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const id = await ctx.db.insert("heroWords", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "heroWords",
      entityId: id,
      label: args.text.fr || args.text.en,
      href: "/admin/hero",
    });
    return id;
  },
});

export const updateHeroWord = mutation({
  args: {
    id: v.id("heroWords"),
    ...heroWordFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Mot introuvable");
    await deleteStorageIfReplaced(
      ctx,
      existing.imageStorageId,
      args.imageStorageId,
    );
    await ctx.db.patch(id, { ...args, updatedAt: Date.now() });
    await logActivity(ctx, {
      action: "updated",
      entityType: "heroWords",
      entityId: id,
      label: args.text.fr || args.text.en,
      href: "/admin/hero",
    });
    return null;
  },
});

export const removeHeroWord = mutation({
  args: { id: v.id("heroWords") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Mot introuvable");
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "heroWords",
      entityId: id,
      label: existing.text.fr || existing.text.en,
      href: "/admin/hero",
    });
    return null;
  },
});

export const createCounter = mutation({
  args: counterFields,
  returns: v.id("counterItems"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const id = await ctx.db.insert("counterItems", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "counterItems",
      entityId: id,
      label: args.label.fr || args.label.en,
      href: "/admin/stats",
    });
    return id;
  },
});

export const updateCounter = mutation({
  args: {
    id: v.id("counterItems"),
    ...counterFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Compteur introuvable");
    await ctx.db.patch(id, { ...args, updatedAt: Date.now() });
    await logActivity(ctx, {
      action: "updated",
      entityType: "counterItems",
      entityId: id,
      label: args.label.fr || args.label.en,
      href: "/admin/stats",
    });
    return null;
  },
});

export const removeCounter = mutation({
  args: { id: v.id("counterItems") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Compteur introuvable");
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "counterItems",
      entityId: id,
      label: existing.label.fr || existing.label.en,
      href: "/admin/stats",
    });
    return null;
  },
});
/**
 * Idempotent seed for hero, about, rotating words, and counters.
 */
export const seedFromLocales = mutation({
  args: {},
  returns: v.object({
    hero: v.boolean(),
    about: v.boolean(),
    words: v.number(),
    counters: v.number(),
    skipped: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const now = Date.now();

    const existingHero = await ctx.db
      .query("heroContent")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const existingAbout = await ctx.db
      .query("aboutContent")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const existingWord = await ctx.db.query("heroWords").take(1);
    const existingCounter = await ctx.db.query("counterItems").take(1);

    if (
      existingHero &&
      existingAbout &&
      existingWord.length > 0 &&
      existingCounter.length > 0
    ) {
      return {
        hero: false,
        about: false,
        words: 0,
        counters: 0,
        skipped: true,
      };
    }

    let hero = false;
    let about = false;
    let words = 0;
    let counters = 0;

    if (!existingHero) {
      await ctx.db.insert("heroContent", {
        key: "default",
        shaping: { en: "Shaping", fr: "Transformer" },
        intoRealProjects: {
          en: "into Real Projects",
          fr: "en Projets Concrets",
        },
        thatDeliverResults: {
          en: "that Deliver Results",
          fr: "qui Génèrent des Résultats",
        },
        bio: {
          en: "Hi, I'm Odilson, I build digital products that turn visitors into customers.",
          fr: "Salut, je suis Odilson. Je construis des produits digitaux qui change vos visiteurs en clients.",
        },
        cta: { en: "See My Work", fr: "Voir mes projets" },
        updatedAt: now,
      });
      hero = true;
    }

    if (!existingAbout) {
      await ctx.db.insert("aboutContent", {
        key: "default",
        title: { en: "About Me", fr: "À propos de moi" },
        sub: { en: "👨‍💻 Who I Am", fr: "👨‍💻 Qui je suis" },
        paragraphs: {
          en: [
            "I'm Odilson, a full-stack developer from Haiti. I design and build web and mobile products, from the first screen to the system that keeps them running.",
            "I have shipped production work for CreaticsHub, for AGRONOU, a marketplace for Haitian businesses, and for the Chamber of Commerce and Industry of the South. Each project taught me to listen first, then build something people can rely on.",
            "What keeps me here is the moment a product becomes useful for a real person. I like hard problems, new tools, and building with other developers. I'm a member of",
            "Next, I want to take on larger products, keep growing as a full-stack developer, and build tools that open opportunity in Haiti and beyond.",
          ],
          fr: [
            "Je suis Odilson, développeur full-stack en Haïti. Je conçois et je construis des produits web et mobiles, du premier écran jusqu'au système qui les fait tourner.",
            "J'ai livré des produits en production pour CreaticsHub, pour AGRONOU, une marketplace pour les entreprises haïtiennes, et pour la Chambre de Commerce et d'Industrie du Sud. Chaque mission m'a appris à écouter d'abord, puis à construire quelque chose sur lequel les gens peuvent compter.",
            "Ce qui me tient dans ce métier, c'est le moment où un produit devient utile pour quelqu'un de réel. J'aime les problèmes difficiles, les nouveaux outils, et avancer avec d'autres développeurs. Je suis membre du",
            "Pour la suite, je veux porter des produits plus ambitieux, continuer à grandir comme développeur full-stack, et construire des outils qui ouvrent des opportunités en Haïti et au-delà.",
          ],
        },
        communityLink: {
          en: "Coding Club Cayes",
          fr: "Coding Club Cayes",
        },
        communitySuffix: {
          en: ", helping grow Haiti's tech ecosystem in the south.",
          fr: ", contribuant à faire grandir l'écosystème tech haïtien dans le sud.",
        },
        viewWork: { en: "View My Work", fr: "Voir mes projets" },
        communityParagraphIndex: 2,
        imageUrl: "/images/shooting-1.jpg",
        updatedAt: now,
      });
      about = true;
    }

    if (existingWord.length === 0) {
      const wordSeed = [
        {
          text: { en: "Ideas", fr: "Idées" },
          imageUrl: "/images/ideas.svg",
          order: 0,
        },
        {
          text: { en: "Concepts", fr: "Concepts" },
          imageUrl: "/images/concepts.svg",
          order: 1,
        },
        {
          text: { en: "Designs", fr: "Designs" },
          imageUrl: "/images/designs.svg",
          order: 2,
        },
        {
          text: { en: "Code", fr: "Code" },
          imageUrl: "/images/code.svg",
          order: 3,
        },
      ];
      for (const word of wordSeed) {
        await ctx.db.insert("heroWords", {
          text: word.text,
          imageUrl: word.imageUrl,
          order: word.order,
          published: true,
          updatedAt: now,
        });
        words += 1;
      }
    }

    if (existingCounter.length === 0) {
      const counterSeed = [
        {
          value: 3,
          suffix: "+",
          label: { en: "Years of Experience", fr: "Années d'expérience" },
          order: 0,
        },
        {
          value: 6,
          suffix: "+",
          label: { en: "Satisfied Clients", fr: "Clients satisfaits" },
          order: 1,
        },
        {
          value: 10,
          suffix: "+",
          label: { en: "Completed Projects", fr: "Projets réalisés" },
          order: 2,
        },
        {
          value: 100,
          suffix: "%",
          label: { en: "Client Retention Rate", fr: "Taux de fidélisation" },
          order: 3,
        },
      ];
      for (const item of counterSeed) {
        await ctx.db.insert("counterItems", {
          ...item,
          published: true,
          updatedAt: now,
        });
        counters += 1;
      }
    }

    if (hero || about || words > 0 || counters > 0) {
      await logActivity(ctx, {
        action: "seeded",
        entityType: "editorial",
        label: "Contenu editorial importe",
        href: "/admin/hero",
      });
    }
    return { hero, about, words, counters, skipped: false };
  },
});
