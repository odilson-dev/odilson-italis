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

const testimonialFields = {
  slug: v.string(),
  name: v.string(),
  role: vLocalizedString,
  review: vLocalizedString,
  imageStorageId: v.optional(v.id("_storage")),
  imageUrl: v.optional(v.string()),
  order: v.number(),
  published: v.boolean(),
};

async function withResolvedMedia(
  ctx: QueryCtx | MutationCtx,
  testimonial: Doc<"testimonials">,
) {
  return {
    ...testimonial,
    resolvedImageUrl: await resolveStorageOrUrl(
      ctx,
      testimonial.imageStorageId,
      testimonial.imageUrl,
    ),
  };
}

async function assertSlugAvailable(
  ctx: MutationCtx,
  slug: string,
  excludeId?: Id<"testimonials">,
) {
  const existing = await ctx.db
    .query("testimonials")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (existing && existing._id !== excludeId) {
    throw new Error("Ce slug est deja utilise");
  }
}

const seedData = [
  {
    slug: "joberno",
    name: "Joberno Birlado Joseph",
    role: {
      en: "CEO of CreaticsHub | Lead Full-Stack Developer",
      fr: "Développeur Full-Stack senior | PDG de CreaticsHub",
    },
    review: {
      en: "I had the pleasure of working with Odilson at CreaticsHub on several development projects. He is a dedicated, self-motivated developer who is deeply committed to his work. He quickly understands requirements, proposes relevant solutions, and always ensures that the code he produces is clean, maintainable, and scalable. I also appreciated his ability to quickly learn new technologies and adapt to the challenges he faces. He is a professional you can count on, and I highly recommend him  with confidence.",
      fr: "J'ai eu le plaisir de collaborer avec Odilson chez CreaticsHub sur plusieurs projets de développement. C'est un développeur sérieux, autonome et très investi dans son travail. Il comprend rapidement les besoins, propose des solutions pertinentes et veille toujours à produire un code propre, maintenable et évolutif. J'ai également apprécié sa capacité à apprendre rapidement de nouvelles technologies et à s'adapter aux défis rencontrés. C'est un professionnel sur qui l'on peut compter et que je recommande avec confiance.",
    },
    imageUrl: "/images/profile-pictures/joberno.jpeg",
    order: 0,
  },
  {
    slug: "yuri",
    name: "Yuri G",
    role: {
      en: "Full-Stack Developer | Cybersecurity & Robotics Enthusiast",
      fr: "Développeur Backend",
    },
    review: {
      en: "At CreaticsHub, I had the opportunity to work with Odilson on several technical aspects of our projects. He is a developer who strives to understand problems in depth before proposing a solution. He is thorough, communicates effectively with his team, and constantly seeks to improve his skills. His collaborative attitude and desire to grow make him an excellent teammate.",
      fr: "Chez CreaticsHub, j'ai eu l'occasion de travailler avec Odilson sur plusieurs aspects techniques de nos projets. C'est un développeur qui cherche à comprendre les problèmes en profondeur avant de proposer une solution. Il fait preuve de rigueur, communique efficacement avec son équipe et cherche constamment à améliorer ses compétences. Son état d'esprit collaboratif et sa volonté de progresser font de lui un excellent coéquipier.",
    },
    imageUrl: "/images/profile-pictures/yuri.jpeg",
    order: 1,
  },
  {
    slug: "sylainx",
    name: "Mario Sylainx S. Gauthier",
    role: {
      en: "Software Engineer | IoT and Cybersecurity Specialist",
      fr: "Ingénieur logiciel (Spécialiste IoT et Cybersécurité)",
    },
    review: {
      en: "I met Odilson early in his career. He told me he wanted to take on new challenges, particularly with React and Ruby on Rails. Shortly thereafter, we brought him on board to strengthen the team working on the CreaticsHub project, where he quickly earned our trust. Professional, attentive, curious, and passionate, he doesn’t hesitate to propose relevant solutions. Today, he’s capable of working on large projects with rigor and efficiency. He’s someone I really appreciate working with...",
      fr: "J’ai rencontré Odilson à ses débuts. Il m’a confié qu’il souhaitait relever de nouveaux défis, notamment sur React et Ruby on Rails. Peu de temps après, nous avons fait appel à lui pour renforcer l’équipe sur le projet CreaticsHub, où il a rapidement gagné notre confiance. Professionnel, à l’écoute, curieux et passionné, il n’hésite pas à proposer des solutions pertinentes. Aujourd’hui, il est capable de travailler sur de gros projets avec rigueur et efficacité. C’est une personne avec qui j’apprécie collaborer.",
    },
    imageUrl: "/images/profile-pictures/sylainx.jpeg",
    order: 2,
  },
  {
    slug: "cosy",
    name: "Cosy Joseph",
    role: {
      en: "President of CCIS | Vice President of CCIH",
      fr: "Présidente de la CCIS | Vice Présidente de la CCIH ",
    },
    review: {
      en: "Odilson built the public website of the Chamber of Commerce and Industry of the South. He took the time to understand how the chamber serves businesses in southern Haiti, then delivered a site our members and partners can actually use: who we are, our members, publications, events, and how to join. The site is available in French, Haitian Creole, and English. He is serious, attentive, and he delivers.",
      fr: "Odilson a réalisé le site public de la Chambre de Commerce et d'Industrie du Sud. Il a pris le temps de comprendre comment la chambre accompagne les entreprises du Grand Sud, puis il a livré un site que nos membres et partenaires peuvent vraiment utiliser : qui nous sommes, nos membres, les publications, les événements et comment adhérer. Le site est disponible en français, en créole haïtien et en anglais. Il est sérieux, attentif, et il livre.",
    },
    imageUrl: "/images/profile-pictures/cosy.jpg",
    order: 3,
  },
  {
    slug: "samandina",
    name: "Samandina Jerome",
    role: {
      en: "UI/UX Designer | Front-End Developer",
      fr: "UI/UX Designer | Développeuse Front-End",
    },
    review: {
      en: "Working with Odilson on CreaticsHub projects has been a very pleasant experience. He places real importance on the quality of the user experience and makes sure to follow the mockups while offering relevant suggestions when necessary. Communication with him is smooth, and he’s always open to feedback to improve the product. He’s a conscientious developer who facilitates collaboration between the design and development teams.",
      fr: "Collaborer avec Odilson sur les projets de CreaticsHub a été une expérience très agréable. Il accorde une réelle importance à la qualité de l'expérience utilisateur et veille à respecter les maquettes tout en apportant des propositions pertinentes lorsque cela est nécessaire. La communication avec lui est fluide et il est toujours ouvert aux retours afin d'améliorer le produit. C'est un développeur consciencieux qui facilite le travail entre les équipes design et développement.",
    },
    imageUrl: "/images/profile-pictures/samandina.jpg",
    order: 4,
  },
  {
    slug: "mythel",
    name: "Simeus Mythel",
    role: {
      en: "Founder and CEO of FinansIA",
      fr: "Fondateur et PDG de FinansIA",
    },
    review: {
      en: "Odilson was a pleasure to work with. He understood our requirements perfectly and delivered a website that exceeded our expectations. His skills in both frontend and backend dev are top-notch.",
      fr: "Odilson a été un plaisir à travailler. Il a parfaitement compris nos besoins et livré un site qui a dépassé nos attentes. Ses compétences en front-end et back-end sont excellentes.",
    },
    imageUrl: "/images/profile-pictures/mythel.png",
    order: 5,
  },
] as const;

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db
      .query("testimonials")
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
      .query("testimonials")
      .withIndex("by_order")
      .collect();
    const sorted = all.sort((a, b) => a.order - b.order);
    return await Promise.all(
      sorted.map((item) => withResolvedMedia(ctx, item)),
    );
  },
});

export const get = query({
  args: { id: v.id("testimonials") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const testimonial = await ctx.db.get(id);
    if (!testimonial) return null;
    return await withResolvedMedia(ctx, testimonial);
  },
});

export const create = mutation({
  args: testimonialFields,
  returns: v.id("testimonials"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await assertSlugAvailable(ctx, args.slug);
    const id = await ctx.db.insert("testimonials", {
      ...args,
      updatedAt: Date.now(),
    });
    await logActivity(ctx, {
      action: "created",
      entityType: "testimonials",
      entityId: id,
      label: args.name,
      href: `/admin/testimonials/${id}`,
    });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("testimonials"),
    ...testimonialFields,
  },
  returns: v.null(),
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Temoignage introuvable");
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
      entityType: "testimonials",
      entityId: id,
      label: args.name,
      href: `/admin/testimonials/${id}`,
    });
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("testimonials") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Temoignage introuvable");
    }
    if (existing.imageStorageId) {
      await ctx.storage.delete(existing.imageStorageId);
    }
    await ctx.db.delete(id);
    await logActivity(ctx, {
      action: "deleted",
      entityType: "testimonials",
      entityId: id,
      label: existing.name,
      href: "/admin/testimonials",
    });
    return null;
  },
});

export const reorder = mutation({
  args: {
    orderedIds: v.array(v.id("testimonials")),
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
      entityType: "testimonials",
      label: "Temoignages reordonnes",
      href: "/admin/testimonials",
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
    const existing = await ctx.db.query("testimonials").take(1);
    if (existing.length > 0) {
      return { inserted: 0, skipped: true };
    }

    const now = Date.now();
    for (const item of seedData) {
      await ctx.db.insert("testimonials", {
        slug: item.slug,
        name: item.name,
        role: { ...item.role },
        review: { ...item.review },
        imageUrl: item.imageUrl,
        order: item.order,
        published: true,
        updatedAt: now,
      });
    }

    await logActivity(ctx, {
      action: "seeded",
      entityType: "testimonials",
      label: `${seedData.length} temoignages importes`,
      href: "/admin/testimonials",
    });
    return { inserted: seedData.length, skipped: false };
  },
});
