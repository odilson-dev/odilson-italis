import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { vLocalizedString, vLocalizedStringList } from "./lib/i18n";

export default defineSchema({
  users: defineTable({
    createdAt: v.number(),
  }),

  projects: defineTable({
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
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),

  experiences: defineTable({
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
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),

  testimonials: defineTable({
    slug: v.string(),
    name: v.string(),
    role: vLocalizedString,
    review: vLocalizedString,
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),
});
