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

const photoFields = {
  alt: vLocalizedString,
  caption: vLocalizedString,
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  featured: v.boolean(),
  order: v.number(),
  published: v.boolean(),
};

async function withPhotoMedia(
  ctx: QueryCtx | MutationCtx,
  photo: Doc<"communityPhotos">,
) {
  return {
    ...photo,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      photo.imageStorageId,
      photo.imageUrl,
    ),
  };
}

async function withHighlight(
  ctx: QueryCtx | MutationCtx,
  highlight: Doc<"communityHighlight">,
) {
  const photos = await ctx.db
    .query("communityPhotos")
    .withIndex("by_order")
    .collect();
  const publishedPhotos = photos
    .filter((photo) => photo.published)
    .sort((a, b) => a.order - b.order);
  return {
    ...highlight,
    photos: await Promise.all(
      publishedPhotos.map((photo) => withPhotoMedia(ctx, photo)),
    ),
  };
}

export const getPublished = query({
  args: {},
  handler: async (ctx) => {
    const highlight = await ctx.db
      .query("communityHighlight")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (!highlight || !highlight.published) return null;
    return await withHighlight(ctx, highlight);
  },
});

export const getAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const highlight = await ctx.db
      .query("communityHighlight")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (!highlight) return null;
    const photos = await ctx.db
      .query("communityPhotos")
      .withIndex("by_order")
      .collect();
    const sorted = photos.sort((a, b) => a.order - b.order);
    return {
      ...highlight,
      photos: await Promise.all(
        sorted.map((photo) => withPhotoMedia(ctx, photo)),
      ),
    };
  },
});

export const getPhoto = query({
  args: { id: v.id("communityPhotos") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const photo = await ctx.db.get(id);
    if (!photo) return null;
    return await withPhotoMedia(ctx, photo);
  },
});

export const createPhoto = mutation({
  args: photoFields,
  returns: v.id("communityPhotos"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    if (args.featured) {
      const all = await ctx.db.query("communityPhotos").collect();
      for (const photo of all) {
        if (photo.featured) {
          await ctx.db.patch(photo._id, { featured: false });
        }
      }
    }
    const id = await ctx.db.insert("communityPhotos", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "communityPhotos",
      entityId: id,
      label: args.caption.fr || args.caption.en || "Photo",
      href: `/admin/galery/photos/${id}`,
    });
    return id;
  },
});

const batchPhotoItem = v.object({
  alt: vLocalizedString,
  caption: vLocalizedString,
  imageStorageId: v.id("_storage"),
  featured: v.boolean(),
  published: v.boolean(),
});

/** Create several gallery photos in one mutation (orders auto-assigned). */
export const createPhotos = mutation({
  args: {
    photos: v.array(batchPhotoItem),
  },
  returns: v.object({
    count: v.number(),
    ids: v.array(v.id("communityPhotos")),
  }),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    if (args.photos.length === 0) {
      throw new Error("Aucune photo à ajouter");
    }
    if (args.photos.length > 20) {
      throw new Error("Maximum 20 photos par lot");
    }

    const existing = await ctx.db.query("communityPhotos").collect();
    let nextOrder = existing.reduce(
      (max, photo) => Math.max(max, photo.order),
      -1,
    ) + 1;

    const anyFeatured = args.photos.some((photo) => photo.featured);
    if (anyFeatured) {
      for (const photo of existing) {
        if (photo.featured) {
          await ctx.db.patch(photo._id, { featured: false });
        }
      }
    }

    const now = Date.now();
    const ids: Id<"communityPhotos">[] = [];
    let featuredAssigned = false;

    for (const photo of args.photos) {
      const featured = photo.featured && !featuredAssigned;
      if (featured) featuredAssigned = true;

      const id = await ctx.db.insert("communityPhotos", {
        alt: photo.alt,
        caption: photo.caption,
        imageStorageId: photo.imageStorageId,
        featured,
        order: nextOrder,
        published: photo.published,
        updatedAt: now,
      });
      nextOrder += 1;
      ids.push(id);
    }

    await logActivity(ctx, {
      action: "created",
      entityType: "communityPhotos",
      entityId: ids[0],
      label:
        ids.length === 1
          ? args.photos[0].caption.fr ||
            args.photos[0].caption.en ||
            "Photo"
          : `${ids.length} photos ajoutées`,
      href: "/admin/galery",
    });

    return { count: ids.length, ids };
  },
});

export const updatePhoto = mutation({
  args: {
    id: v.id("communityPhotos"),
    ...photoFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Photo introuvable");
    if (args.featured) {
      const all = await ctx.db.query("communityPhotos").collect();
      for (const photo of all) {
        if (photo._id !== id && photo.featured) {
          await ctx.db.patch(photo._id, { featured: false });
        }
      }
    }
    await deleteStorageIfReplaced(
      ctx,
      existing.imageStorageId,
      args.imageStorageId,
    );
    await ctx.db.patch(id, { ...args, updatedAt: Date.now() });
    await logActivity(ctx, {
      action: "updated",
      entityType: "communityPhotos",
      entityId: id,
      label: args.caption.fr || args.caption.en || "Photo",
      href: `/admin/galery/photos/${id}`,
    });
    return null;
  },
});

export const removePhoto = mutation({
  args: { id: v.id("communityPhotos") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Photo introuvable");
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "communityPhotos",
      entityId: id,
      label: existing.caption.fr || existing.caption.en || "Photo",
      href: "/admin/galery",
    });
    return null;
  },
});

export const reorderPhotos = mutation({
  args: { orderedIds: v.array(v.id("communityPhotos")) },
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
      entityType: "communityPhotos",
      label: "Photos reordonnees",
      href: "/admin/galery",
    });
    return null;
  },
});
export const seedFromLocales = mutation({
  args: {},
  returns: v.object({
    highlight: v.boolean(),
    photos: v.number(),
    skipped: v.boolean(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("communityHighlight")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const existingPhoto = await ctx.db.query("communityPhotos").take(1);

    if (existing && existingPhoto.length > 0) {
      return { highlight: false, photos: 0, skipped: true };
    }

    const now = Date.now();
    let highlight = false;
    let photos = 0;

    if (!existing) {
      await ctx.db.insert("communityHighlight", {
        key: "default",
        slug: "coding-club-cayes",
        title: {
          en: "Coding Club Cayes",
          fr: "Coding Club Cayes",
        },
        subtitle: {
          en: "Integration Ceremony, Les Cayes, Haiti",
          fr: "Cérémonie d'intégration, Les Cayes, Haïti",
        },
        organization: {
          en: "Coding Club Haïti",
          fr: "Coding Club Haïti",
        },
        organizationUrl: "https://codingclubhaiti.com",
        memberSince: {
          en: "June 27, 2026",
          fr: "27 juin 2026",
        },
        location: {
          en: "Les Cayes, Sud, Haiti",
          fr: "Les Cayes, Sud, Haïti",
        },
        description: {
          en: [
            "In June 2026, I was officially integrated as a member of Coding Club Cayes, the newest branch of Coding Club Haïti in the south of the country. The integration ceremony brought together passionate young developers united by a shared mission: learn, create, innovate, and impact.",
            "Coding Club Haïti is a national nonprofit community launched in 2022 to democratize digital skills across Haiti. With hubs in Carrefour, Cap-Haïtien, and now Les Cayes, the movement trains the next generation of Haitian developers through workshops, hackathons, and inclusive programs like NUMECO and Women TechUp.",
            "Being part of Coding Club Cayes means contributing to a local tech ecosystem from the ground up: collaborating with fellow members, growing as a developer, and helping expand access to technology in the southern region of Haiti.",
          ],
          fr: [
            "En juin 2026, j'ai été officiellement intégré comme membre du Coding Club Cayes, la plus récente antenne du Coding Club Haïti dans le sud du pays. La cérémonie d'intégration a réuni de jeunes développeurs passionnés unis par une mission commune : apprendre, créer, innover et impacter.",
            "Coding Club Haïti est une communauté nationale à but non lucratif lancée en 2022 pour démocratiser les compétences numériques à travers Haïti. Avec des hubs à Carrefour, Cap-Haïtien et maintenant Les Cayes, le mouvement forme la prochaine génération de développeurs haïtiens via des ateliers, hackathons et programmes inclusifs comme NUMECO et Women TechUp.",
            "Faire partie du Coding Club Cayes, c'est contribuer à un écosystème tech local dès le départ : collaborer avec les autres membres, grandir en tant que développeur et aider à élargir l'accès à la technologie dans la région sud d'Haïti.",
          ],
        },
        githubUsername: "odilson-dev",
        githubUrl: "https://github.com/odilson-dev",
        published: true,
        updatedAt: now,
      });
      highlight = true;
    }

    if (existingPhoto.length === 0) {
      const photoSeed = [
        {
          imageUrl: "/images/coding-club-cayes/certificate.png",
          alt: {
            en: "Certificate of membership for Italis Odilson Woody, Coding Club Cayes",
            fr: "Certificat d'adhésion pour Italis Odilson Woody, Coding Club Cayes",
          },
          caption: {
            en: "My official membership certificate",
            fr: "Mon certificat officiel d'adhésion",
          },
          featured: true,
          order: 0,
        },
        {
          imageUrl: "/images/coding-club-cayes/group-on-stage.png",
          alt: {
            en: "Coding Club Cayes members on stage during the integration ceremony",
            fr: "Membres du Coding Club Cayes sur scène lors de la cérémonie d'intégration",
          },
          caption: {
            en: "Members on stage at the ceremony",
            fr: "Les membres sur scène lors de la cérémonie",
          },
          featured: false,
          order: 1,
        },
        {
          imageUrl: "/images/coding-club-cayes/banner.png",
          alt: {
            en: "Coding Club Haïti banner: Learn, Create, Innovate, Impact",
            fr: "Bannière Coding Club Haïti: Apprendre, Créer, Innover, Impacter",
          },
          caption: {
            en: "Coding Club Haïti: Learn, Create, Innovate, Impact",
            fr: "Coding Club Haïti: Apprendre, Créer, Innover, Impacter",
          },
          featured: false,
          order: 2,
        },
        {
          imageUrl: "/images/coding-club-cayes/certificate-presentation.png",
          alt: {
            en: "Presentation of membership certificates during the integration ceremony",
            fr: "Remise des certificats d'adhésion lors de la cérémonie d'intégration",
          },
          caption: {
            en: "Certificate presentation moment",
            fr: "Moment de remise des certificats",
          },
          featured: false,
          order: 3,
        },
        {
          imageUrl: "/images/coding-club-cayes/audience-listening.png",
          alt: {
            en: "Coding Club Cayes members attending the integration ceremony",
            fr: "Membres du Coding Club Cayes assistant à la cérémonie d'intégration",
          },
          caption: {
            en: "Members at the integration ceremony",
            fr: "Les membres à la cérémonie d'intégration",
          },
          featured: false,
          order: 4,
        },
      ];

      for (const photo of photoSeed) {
        await ctx.db.insert("communityPhotos", {
          alt: { ...photo.alt },
          caption: { ...photo.caption },
          imageUrl: photo.imageUrl,
          featured: photo.featured,
          order: photo.order,
          published: true,
          updatedAt: now,
        });
        photos += 1;
      }
    }

    if (highlight || photos > 0) {
      await logActivity(ctx, {
        action: "seeded",
        entityType: "communityPhotos",
        label: `Galerie: ${photos} photos importees`,
        href: "/admin/galery",
      });
    }
    return { highlight, photos, skipped: false };
  },
});
