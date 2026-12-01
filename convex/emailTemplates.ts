import {
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { vLocalizedString } from "./lib/i18n";
import {
  DEFAULT_EMAIL_TEMPLATES,
  EMAIL_TEMPLATE_KEYS,
  type EmailTemplateKey,
  pickLocalized,
  renderEmailContent,
  baseTemplateVars,
  type EmailLocale,
  type TemplateVars,
} from "./lib/emailTemplates";

const templateKeyValidator = v.union(
  v.literal("contact_auto_reply"),
  v.literal("contact_admin_notify"),
  v.literal("inbound_forward"),
  v.literal("reply_signature"),
);

async function ensureDefaults(ctx: MutationCtx) {
  const now = Date.now();
  for (const template of DEFAULT_EMAIL_TEMPLATES) {
    const existing = await ctx.db
      .query("emailTemplates")
      .withIndex("by_key", (q) => q.eq("key", template.key))
      .unique();
    if (!existing) {
      await ctx.db.insert("emailTemplates", {
        ...template,
        updatedAt: now,
      });
    }
  }
}

async function getTemplateDoc(
  ctx: QueryCtx | MutationCtx,
  key: EmailTemplateKey,
) {
  const doc = await ctx.db
    .query("emailTemplates")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
  if (doc) return doc;
  const fallback = DEFAULT_EMAIL_TEMPLATES.find((row) => row.key === key);
  if (!fallback) {
    throw new Error(`Modèle email inconnu: ${key}`);
  }
  return {
    ...fallback,
    _id: null,
    updatedAt: 0,
  };
}

export async function renderStoredTemplate(
  ctx: QueryCtx | MutationCtx,
  args: {
    key: EmailTemplateKey;
    locale: EmailLocale;
    vars?: TemplateVars;
  },
) {
  const doc = await getTemplateDoc(ctx, args.key);
  const vars = baseTemplateVars(args.vars);
  return renderEmailContent({
    subjectTemplate: pickLocalized(doc.subject, args.locale),
    bodyTemplate: pickLocalized(doc.body, args.locale),
    vars,
  });
}

export const list = query({
  args: {},
  returns: v.array(
    v.object({
      key: templateKeyValidator,
      label: v.string(),
      description: v.string(),
      subject: vLocalizedString,
      body: vLocalizedString,
      updatedAt: v.number(),
    }),
  ),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("emailTemplates").take(20);
    const byKey = new Map(rows.map((row) => [row.key, row]));
    return EMAIL_TEMPLATE_KEYS.map((key) => {
      const stored = byKey.get(key);
      const fallback = DEFAULT_EMAIL_TEMPLATES.find((row) => row.key === key)!;
      return {
        key,
        label: stored?.label ?? fallback.label,
        description: stored?.description ?? fallback.description,
        subject: stored?.subject ?? fallback.subject,
        body: stored?.body ?? fallback.body,
        updatedAt: stored?.updatedAt ?? 0,
      };
    });
  },
});

export const upsert = mutation({
  args: {
    key: templateKeyValidator,
    subject: vLocalizedString,
    body: vLocalizedString,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ensureDefaults(ctx);

    const fallback = DEFAULT_EMAIL_TEMPLATES.find(
      (row) => row.key === args.key,
    );
    if (!fallback) {
      throw new Error("Modèle introuvable");
    }

    const subject = {
      en: args.subject.en.trim(),
      fr: args.subject.fr.trim(),
    };
    const body = {
      en: args.body.en.trim(),
      fr: args.body.fr.trim(),
    };

    if (args.key !== "reply_signature") {
      if (!subject.fr) {
        throw new Error("Le sujet français est obligatoire");
      }
      if (args.key === "contact_auto_reply" && !subject.en) {
        throw new Error("Le sujet anglais est obligatoire pour l'auto-réponse");
      }
    }
    if (!body.fr) {
      throw new Error("Le corps français est obligatoire");
    }
    if (args.key === "contact_auto_reply" && !body.en) {
      throw new Error("Le corps anglais est obligatoire pour l'auto-réponse");
    }

    const existing = await ctx.db
      .query("emailTemplates")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        subject,
        body,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("emailTemplates", {
        key: args.key,
        label: fallback.label,
        description: fallback.description,
        subject,
        body,
        updatedAt: now,
      });
    }
    return null;
  },
});

export const seedDefaults = mutation({
  args: {},
  returns: v.object({ created: v.number() }),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    let created = 0;
    const now = Date.now();
    for (const template of DEFAULT_EMAIL_TEMPLATES) {
      const existing = await ctx.db
        .query("emailTemplates")
        .withIndex("by_key", (q) => q.eq("key", template.key))
        .unique();
      if (!existing) {
        await ctx.db.insert("emailTemplates", {
          ...template,
          updatedAt: now,
        });
        created += 1;
      }
    }
    return { created };
  },
});

/** Used by actions (inbound forward) that cannot read the DB directly. */
export const renderInternal = internalQuery({
  args: {
    key: templateKeyValidator,
    locale: v.union(v.literal("en"), v.literal("fr")),
    vars: v.record(v.string(), v.string()),
  },
  returns: v.object({
    subject: v.string(),
    text: v.string(),
    html: v.string(),
  }),
  handler: async (ctx, args) => {
    return await renderStoredTemplate(ctx, {
      key: args.key,
      locale: args.locale,
      vars: args.vars,
    });
  },
});
