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
    projectUrl: v.optional(v.string()),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),

  showcaseLogos: defineTable({
    slug: v.string(),
    name: v.string(),
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),

  showcaseLogoSettings: defineTable({
    key: v.literal("default"),
    showColors: v.boolean(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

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

  /** Singleton editorial block for the hero headlines/bio/CTA. */
  heroContent: defineTable({
    key: v.literal("default"),
    shaping: vLocalizedString,
    intoRealProjects: vLocalizedString,
    thatDeliverResults: vLocalizedString,
    bio: vLocalizedString,
    cta: vLocalizedString,
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  heroWords: defineTable({
    text: vLocalizedString,
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  }).index("by_order", ["order"]),

  /** Singleton editorial block for the About section. */
  aboutContent: defineTable({
    key: v.literal("default"),
    title: vLocalizedString,
    sub: vLocalizedString,
    paragraphs: vLocalizedStringList,
    communityLink: vLocalizedString,
    communitySuffix: vLocalizedString,
    viewWork: vLocalizedString,
    /** Paragraph index after which the community link is injected (0-based). */
    communityParagraphIndex: v.number(),
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  counterItems: defineTable({
    value: v.number(),
    suffix: v.string(),
    label: vLocalizedString,
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  }).index("by_order", ["order"]),

  certifications: defineTable({
    slug: v.string(),
    title: vLocalizedString,
    issuer: vLocalizedString,
    date: v.string(),
    link: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),

  skills: defineTable({
    slug: v.string(),
    name: vLocalizedString,
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    level: v.optional(v.number()),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),

  abilities: defineTable({
    slug: v.string(),
    title: vLocalizedString,
    description: vLocalizedString,
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),

  communityHighlight: defineTable({
    key: v.literal("default"),
    slug: v.string(),
    title: vLocalizedString,
    subtitle: vLocalizedString,
    organization: vLocalizedString,
    organizationUrl: v.string(),
    memberSince: vLocalizedString,
    location: vLocalizedString,
    description: vLocalizedStringList,
    githubUsername: v.string(),
    githubUrl: v.string(),
    published: v.boolean(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  communityPhotos: defineTable({
    alt: vLocalizedString,
    caption: vLocalizedString,
    imageStorageId: v.optional(v.id("_storage")),
    imageUrl: v.optional(v.string()),
    featured: v.boolean(),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  }).index("by_order", ["order"]),

  siteSettings: defineTable({
    key: v.literal("default"),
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
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  socialLinks: defineTable({
    key: v.string(),
    label: v.string(),
    url: v.string(),
    order: v.number(),
    published: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_key", ["key"]),

  inboxMessages: defineTable({
    source: v.union(
      v.literal("contact_form"),
      v.literal("inbound"),
      v.literal("outbound"),
    ),
    resendEmailId: v.optional(v.string()),
    fromName: v.optional(v.string()),
    fromEmail: v.string(),
    toEmails: v.array(v.string()),
    subject: v.string(),
    text: v.optional(v.string()),
    html: v.optional(v.string()),
    locale: v.optional(v.union(v.literal("en"), v.literal("fr"))),
    inReplyToId: v.optional(v.id("inboxMessages")),
    read: v.boolean(),
    forwarded: v.boolean(),
    repliedAt: v.optional(v.number()),
    lastReplyText: v.optional(v.string()),
    receivedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_receivedAt", ["receivedAt"])
    .index("by_resendEmailId", ["resendEmailId"])
    .index("by_fromEmail_and_receivedAt", ["fromEmail", "receivedAt"])
    .index("by_source_and_receivedAt", ["source", "receivedAt"]),

  /** Editable transactional email templates (FR/EN). */
  emailTemplates: defineTable({
    key: v.union(
      v.literal("contact_auto_reply"),
      v.literal("contact_admin_notify"),
      v.literal("inbound_forward"),
      v.literal("reply_signature"),
    ),
    label: v.string(),
    description: v.string(),
    /** Subject may be empty for signature-only templates. */
    subject: vLocalizedString,
    body: vLocalizedString,
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  adminActivity: defineTable({
    action: v.string(), // created|updated|deleted|seeded|reordered|received
    entityType: v.string(),
    entityId: v.optional(v.string()),
    label: v.string(),
    href: v.optional(v.string()),
    at: v.number(),
  }).index("by_at", ["at"]),

  analyticsDaily: defineTable({
    day: v.string(), // YYYY-MM-DD UTC
    pageviews: v.number(),
    sessions: v.number(),
    referrers: v.record(v.string(), v.number()),
    countries: v.record(v.string(), v.number()),
    devices: v.object({
      mobile: v.number(),
      tablet: v.number(),
      desktop: v.number(),
    }),
    sections: v.record(v.string(), v.number()),
    ctas: v.record(v.string(), v.number()),
  }).index("by_day", ["day"]),

  analyticsSessions: defineTable({
    day: v.string(),
    sessionId: v.string(),
  }).index("by_day_and_sessionId", ["day", "sessionId"]),

  /** Daily traffic mirrored from Cloudflare GraphQL Analytics. */
  cloudflareTrafficDaily: defineTable({
    day: v.string(), // YYYY-MM-DD
    pageViews: v.number(),
    requests: v.number(),
    uniques: v.number(),
    bytes: v.number(),
    threats: v.number(),
    updatedAt: v.number(),
  }).index("by_day", ["day"]),

  /** Country breakdown snapshots by dashboard range (Cloudflare countryMap). */
  cloudflareTrafficByCountry: defineTable({
    range: v.union(
      v.literal("today"),
      v.literal("7d"),
      v.literal("30d"),
      v.literal("6m"),
      v.literal("1y"),
    ),
    countries: v.array(
      v.object({
        country: v.string(),
        requests: v.number(),
        bytes: v.number(),
        threats: v.number(),
      }),
    ),
    updatedAt: v.number(),
  }).index("by_range", ["range"]),

  /** Singleton sync metadata for Cloudflare traffic. */
  cloudflareTrafficMeta: defineTable({
    key: v.literal("default"),
    lastSyncedAt: v.number(),
    lastError: v.union(v.string(), v.null()),
    configured: v.boolean(),
  }).index("by_key", ["key"]),
});
