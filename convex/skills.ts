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

const skillFields = {
  slug: v.string(),
  name: vLocalizedString,
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  level: v.optional(v.number()),
  order: v.number(),
  published: v.boolean(),
};

const abilityFields = {
  slug: v.string(),
  title: vLocalizedString,
  description: vLocalizedString,
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  order: v.number(),
  published: v.boolean(),
};

async function withSkillMedia(
  ctx: QueryCtx | MutationCtx,
  skill: Doc<"skills">,
) {
  return {
    ...skill,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      skill.imageStorageId,
      skill.imageUrl,
    ),
  };
}

async function withAbilityMedia(
  ctx: QueryCtx | MutationCtx,
  ability: Doc<"abilities">,
) {
  return {
    ...ability,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      ability.imageStorageId,
      ability.imageUrl,
    ),
  };
}

async function assertSkillSlug(
  ctx: MutationCtx,
  slug: string,
  excludeId?: Id<"skills">,
) {
  const existing = await ctx.db
    .query("skills")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (existing && existing._id !== excludeId) {
    throw new Error("Ce slug est deja utilise");
  }
}

async function assertAbilitySlug(
  ctx: MutationCtx,
  slug: string,
  excludeId?: Id<"abilities">,
) {
  const existing = await ctx.db
    .query("abilities")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (existing && existing._id !== excludeId) {
    throw new Error("Ce slug est deja utilise");
  }
}

const skillSeed = [
  {
    slug: "react",
    name: { en: "React Developer", fr: "Développeur React" },
    imageUrl: "/images/logos/react.png",
    level: 95,
    order: 0,
  },
  {
    slug: "nextjs",
    name: { en: "Next.js Developer", fr: "Développeur Next.js" },
    imageUrl: "/images/logos/nextjs-logo.png",
    level: 90,
    order: 1,
  },
  {
    slug: "backend",
    name: { en: "Backend Developer", fr: "Développeur Backend" },
    imageUrl: "/images/logos/node.png",
    level: 85,
    order: 2,
  },
  {
    slug: "expo",
    name: { en: "Expo Developer", fr: "Développeur Expo" },
    imageUrl: "/images/logos/expo.jpeg",
    level: 80,
    order: 3,
  },
  {
    slug: "project-manager",
    name: { en: "Project Manager", fr: "Chef de projet" },
    imageUrl: "/images/logos/git.svg",
    level: 85,
    order: 4,
  },
] as const;

const abilitySeed = [
  {
    slug: "quality",
    title: { en: "Quality Focus", fr: "Focus qualité" },
    description: {
      en: "Delivering high-quality results while maintaining attention to every detail.",
      fr: "Des résultats de haute qualité avec une attention portée à chaque détail.",
    },
    imageUrl: "/images/seo.png",
    order: 0,
  },
  {
    slug: "communication",
    title: { en: "Reliable Communication", fr: "Communication fiable" },
    description: {
      en: "Keeping you updated at every step to ensure transparency and clarity.",
      fr: "Vous tenir informé à chaque étape pour garantir transparence et clarté.",
    },
    imageUrl: "/images/chat.png",
    order: 1,
  },
  {
    slug: "delivery",
    title: { en: "On-Time Delivery", fr: "Livraison dans les délais" },
    description: {
      en: "Making sure projects are completed on schedule, with quality & attention to detail.",
      fr: "Des projets livrés à temps, avec qualité et souci du détail.",
    },
    imageUrl: "/images/time.png",
    order: 2,
  },
] as const;

export const listPublishedSkills = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("skills").withIndex("by_order").collect();
    const published = all
      .filter((item) => item.published)
      .sort((a, b) => a.order - b.order);
    return await Promise.all(published.map((item) => withSkillMedia(ctx, item)));
  },
});

export const listAllSkills = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const all = await ctx.db.query("skills").withIndex("by_order").collect();
    const sorted = all.sort((a, b) => a.order - b.order);
    return await Promise.all(sorted.map((item) => withSkillMedia(ctx, item)));
  },
});

export const getSkill = query({
  args: { id: v.id("skills") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const skill = await ctx.db.get(id);
    if (!skill) return null;
    return await withSkillMedia(ctx, skill);
  },
});

export const createSkill = mutation({
  args: skillFields,
  returns: v.id("skills"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await assertSkillSlug(ctx, args.slug);
    const id = await ctx.db.insert("skills", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "skills",
      entityId: id,
      label: args.name.fr || args.name.en || args.slug,
      href: `/admin/skills/${id}`,
    });
    return id;
  },
});

export const updateSkill = mutation({
  args: { id: v.id("skills"), ...skillFields },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Competence introuvable");
    await assertSkillSlug(ctx, args.slug, id);
    await deleteStorageIfReplaced(
      ctx,
      existing.imageStorageId,
      args.imageStorageId,
    );
    await ctx.db.patch(id, { ...args, updatedAt: Date.now() });
    await logActivity(ctx, {
      action: "updated",
      entityType: "skills",
      entityId: id,
      label: args.name.fr || args.name.en || args.slug,
      href: `/admin/skills/${id}`,
    });
    return null;
  },
});

export const removeSkill = mutation({
  args: { id: v.id("skills") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Competence introuvable");
    if (existing.imageStorageId) await ctx.storage.delete(existing.imageStorageId);
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "skills",
      entityId: id,
      label: existing.name.fr || existing.name.en || existing.slug,
      href: "/admin/skills",
    });
    return null;
  },
});

export const reorderSkills = mutation({
  args: { orderedIds: v.array(v.id("skills")) },
  returns: v.null(),
  handler: async (ctx, { orderedIds }) => {
    await requireAdmin(ctx);
    for (let i = 0; i < orderedIds.length; i++) {
      const existing = await ctx.db.get(orderedIds[i]);
      if (!existing) continue;
      await ctx.db.patch(orderedIds[i], { order: i, updatedAt: Date.now() });
    }
    await logActivity(ctx, {
      action: "reordered",
      entityType: "skills",
      label: "Competences reordonnees",
      href: "/admin/skills",
    });
    return null;
  },
});

export const listPublishedAbilities = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("abilities").withIndex("by_order").collect();
    const published = all
      .filter((item) => item.published)
      .sort((a, b) => a.order - b.order);
    return await Promise.all(
      published.map((item) => withAbilityMedia(ctx, item)),
    );
  },
});

export const listAllAbilities = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const all = await ctx.db.query("abilities").withIndex("by_order").collect();
    const sorted = all.sort((a, b) => a.order - b.order);
    return await Promise.all(
      sorted.map((item) => withAbilityMedia(ctx, item)),
    );
  },
});

export const getAbility = query({
  args: { id: v.id("abilities") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const ability = await ctx.db.get(id);
    if (!ability) return null;
    return await withAbilityMedia(ctx, ability);
  },
});

export const createAbility = mutation({
  args: abilityFields,
  returns: v.id("abilities"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await assertAbilitySlug(ctx, args.slug);
    const id = await ctx.db.insert("abilities", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "abilities",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/skills/abilities/${id}`,
    });
    return id;
  },
});

export const updateAbility = mutation({
  args: { id: v.id("abilities"), ...abilityFields },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Atout introuvable");
    await assertAbilitySlug(ctx, args.slug, id);
    await deleteStorageIfReplaced(
      ctx,
      existing.imageStorageId,
      args.imageStorageId,
    );
    await ctx.db.patch(id, { ...args, updatedAt: Date.now() });
    await logActivity(ctx, {
      action: "updated",
      entityType: "abilities",
      entityId: id,
      label: args.title.fr || args.title.en || args.slug,
      href: `/admin/skills/abilities/${id}`,
    });
    return null;
  },
});

export const removeAbility = mutation({
  args: { id: v.id("abilities") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Atout introuvable");
    if (existing.imageStorageId) await ctx.storage.delete(existing.imageStorageId);
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "abilities",
      entityId: id,
      label: existing.title.fr || existing.title.en || existing.slug,
      href: "/admin/skills",
    });
    return null;
  },
});

export const reorderAbilities = mutation({
  args: { orderedIds: v.array(v.id("abilities")) },
  returns: v.null(),
  handler: async (ctx, { orderedIds }) => {
    await requireAdmin(ctx);
    for (let i = 0; i < orderedIds.length; i++) {
      const existing = await ctx.db.get(orderedIds[i]);
      if (!existing) continue;
      await ctx.db.patch(orderedIds[i], { order: i, updatedAt: Date.now() });
    }
    await logActivity(ctx, {
      action: "reordered",
      entityType: "abilities",
      label: "Atouts reordonnes",
      href: "/admin/skills",
    });
    return null;
  },
});

export const seedFromLocales = mutation({
  args: {},
  returns: v.object({
    skills: v.number(),
    abilities: v.number(),
    skipped: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existingSkill = await ctx.db.query("skills").take(1);
    const existingAbility = await ctx.db.query("abilities").take(1);

    if (existingSkill.length > 0 && existingAbility.length > 0) {
      return { skills: 0, abilities: 0, skipped: true };
    }

    const now = Date.now();
    let skills = 0;
    let abilities = 0;

    if (existingSkill.length === 0) {
      for (const item of skillSeed) {
        await ctx.db.insert("skills", {
          slug: item.slug,
          name: { ...item.name },
          imageUrl: item.imageUrl,
          level: item.level,
          order: item.order,
          published: true,
          updatedAt: now,
        });
        skills += 1;
      }
    }

    if (existingAbility.length === 0) {
      for (const item of abilitySeed) {
        await ctx.db.insert("abilities", {
          slug: item.slug,
          title: { ...item.title },
          description: { ...item.description },
          imageUrl: item.imageUrl,
          order: item.order,
          published: true,
          updatedAt: now,
        });
        abilities += 1;
      }
    }

    if (skills > 0 || abilities > 0) {
      await logActivity(ctx, {
        action: "seeded",
        entityType: "skills",
        label: `${skills} competences, ${abilities} atouts importes`,
        href: "/admin/skills",
      });
    }
    return { skills, abilities, skipped: false };
  },
});