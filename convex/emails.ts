import { v } from "convex/values";
import {
  action,
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { requireAdmin } from "./lib/auth";
import { logActivity } from "./lib/activity";
import {
  CONTACT_COOLDOWN_MS,
  FORWARD_ADDRESS,
  HELLO_ADDRESS,
  HELLO_FROM,
  MAX_EMAIL_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  addressesIncludeHello,
  escapeHtml,
  isValidEmail,
  normalizeAddress,
  parseFromHeader,
  uniqueNormalizedAddresses,
} from "./lib/email";
import { renderStoredTemplate } from "./emailTemplates";
import { env } from "./_generated/server";
import { resend } from "./sendEmails";

function inboxMessageUrl(
  messageId: string,
  source: "contact_form" | "inbound" | "outbound",
): string {
  const base = (env.SITE_URL ?? "https://odilsonitalis.com").replace(/\/$/, "");
  const path =
    source === "contact_form" ? "/admin/messages" : "/admin/emails";
  return `${base}${path}?id=${encodeURIComponent(messageId)}`;
}

export const submitContact = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    message: v.string(),
    locale: v.union(v.literal("en"), v.literal("fr")),
  },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    const message = args.message.trim();

    if (!name || name.length > MAX_NAME_LENGTH) {
      throw new Error("Nom invalide");
    }
    if (!isValidEmail(email) || email.length > MAX_EMAIL_LENGTH) {
      throw new Error("Email invalide");
    }
    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      throw new Error("Message invalide");
    }

    const recent = await ctx.db
      .query("inboxMessages")
      .withIndex("by_fromEmail_and_receivedAt", (q) => q.eq("fromEmail", email))
      .order("desc")
      .take(1);
    const last = recent[0];
    if (
      last &&
      last.source === "contact_form" &&
      Date.now() - last.receivedAt < CONTACT_COOLDOWN_MS
    ) {
      throw new Error("Veuillez patienter avant de renvoyer un message");
    }

    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const toName = settings?.contactToName ?? "Odilson Italis";
    const notifyTo = settings?.contactEmail?.trim() || FORWARD_ADDRESS;

    const now = Date.now();
    const inboxId = await ctx.db.insert("inboxMessages", {
      source: "contact_form",
      fromName: name,
      fromEmail: email,
      toEmails: [HELLO_ADDRESS],
      subject: `Contact: ${name}`,
      text: message,
      locale: args.locale,
      read: false,
      forwarded: false,
      receivedAt: now,
      updatedAt: now,
    });
    await logActivity(ctx, {
      action: "received",
      entityType: "inboxMessages",
      entityId: inboxId,
      label: `Contact: ${name}`,
      href: `/admin/messages?id=${inboxId}`,
    });

    const notify = await renderStoredTemplate(ctx, {
      key: "contact_admin_notify",
      locale: "fr",
      vars: {
        name,
        email,
        message,
        toName,
        messageUrl: inboxMessageUrl(inboxId, "contact_form"),
      },
    });
    await resend.sendEmail(ctx, {
      from: HELLO_FROM,
      to: notifyTo,
      replyTo: [email],
      subject: notify.subject,
      text: notify.text,
      html: notify.html,
      idempotencyKey: `contact-notify:${email}:${now}`,
    });

    const reply = await renderStoredTemplate(ctx, {
      key: "contact_auto_reply",
      locale: args.locale,
      vars: { name, email, message, toName },
    });
    await resend.sendEmail(ctx, {
      from: HELLO_FROM,
      to: email,
      subject: reply.subject,
      text: reply.text,
      html: reply.html,
      idempotencyKey: `contact-reply:${email}:${now}`,
    });

    return { ok: true as const };
  },
});

export const listInbox = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const messages = await ctx.db
      .query("inboxMessages")
      .withIndex("by_receivedAt")
      .order("desc")
      .take(100);
    return messages;
  },
});

/** Unread counts for admin sidebar badges. */
export const unreadCounts = query({
  args: {},
  returns: v.object({
    messages: v.number(),
    emails: v.number(),
  }),
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const contactForm = await ctx.db
      .query("inboxMessages")
      .withIndex("by_source_and_receivedAt", (q) =>
        q.eq("source", "contact_form"),
      )
      .order("desc")
      .take(200);
    const inbound = await ctx.db
      .query("inboxMessages")
      .withIndex("by_source_and_receivedAt", (q) => q.eq("source", "inbound"))
      .order("desc")
      .take(200);

    return {
      messages: contactForm.filter((message) => !message.read).length,
      emails: inbound.filter((message) => !message.read).length,
    };
  },
});

export const getInboxMessage = query({
  args: { id: v.id("inboxMessages") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db.get(args.id);
  },
});

export const markRead = mutation({
  args: {
    id: v.id("inboxMessages"),
    read: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const message = await ctx.db.get(args.id);
    if (!message) {
      throw new Error("Message introuvable");
    }
    await ctx.db.patch(args.id, {
      read: args.read,
      updatedAt: Date.now(),
    });
    return null;
  },
});

function replySubject(subject: string): string {
  const trimmed = subject.trim() || "(sans objet)";
  return /^re\s*:/i.test(trimmed) ? trimmed : `Re: ${trimmed}`;
}

function replyBodies(args: {
  body: string;
  originalFrom: string;
  originalText?: string;
  originalReceivedAt: number;
}) {
  const when = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(args.originalReceivedAt);

  const quoted =
    args.originalText?.trim() ||
    "(message d'origine sans texte brut)";

  const text = [
    args.body.trim(),
    ``,
    `---`,
    `Le ${when} UTC, ${args.originalFrom} a écrit :`,
    ...quoted.split("\n").map((line) => `> ${line}`),
  ].join("\n");

  const html = `
    <div>${escapeHtml(args.body.trim()).replaceAll("\n", "<br/>")}</div>
    <hr/>
    <p style="color:#5b6170;font-size:13px;">
      Le ${escapeHtml(when)} UTC, ${escapeHtml(args.originalFrom)} a écrit :
    </p>
    <blockquote style="margin:0;padding-left:12px;border-left:3px solid #d0d4dc;color:#5b6170;">
      ${escapeHtml(quoted).replaceAll("\n", "<br/>")}
    </blockquote>
  `.trim();

  return { text, html };
}

/** Reply from hello@ to the original sender of an inbox message. */
export const replyToMessage = mutation({
  args: {
    id: v.id("inboxMessages"),
    body: v.string(),
  },
  returns: v.object({ ok: v.literal(true) }),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const message = await ctx.db.get(args.id);
    if (!message) {
      throw new Error("Message introuvable");
    }

    const body = args.body.trim();
    if (!body || body.length > MAX_MESSAGE_LENGTH) {
      throw new Error("Réponse invalide");
    }
    if (!isValidEmail(message.fromEmail)) {
      throw new Error("Adresse destinataire invalide");
    }
    if (normalizeAddress(message.fromEmail) === HELLO_ADDRESS) {
      throw new Error("Impossible de répondre à hello@");
    }

    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const toName = settings?.contactToName ?? "Odilson Italis";
    const signatureLocale =
      message.locale === "en" || message.locale === "fr"
        ? message.locale
        : "fr";
    const signature = await renderStoredTemplate(ctx, {
      key: "reply_signature",
      locale: signatureLocale,
      vars: { toName },
    });

    const now = Date.now();
    const subject = replySubject(message.subject);
    const bodyWithSignature = signature.text
      ? `${body}\n${signature.text}`
      : body;
    const content = replyBodies({
      body: bodyWithSignature,
      originalFrom: message.fromName
        ? `${message.fromName} <${message.fromEmail}>`
        : message.fromEmail,
      originalText: message.text,
      originalReceivedAt: message.receivedAt,
    });

    await resend.sendEmail(ctx, {
      from: HELLO_FROM,
      to: message.fromEmail,
      replyTo: [HELLO_ADDRESS],
      subject,
      text: content.text,
      html: content.html,
      idempotencyKey: `inbox-reply:${args.id}:${now}`,
    });

    await ctx.db.patch(args.id, {
      read: true,
      repliedAt: now,
      lastReplyText: bodyWithSignature,
      updatedAt: now,
    });

    const outboundId = await ctx.db.insert("inboxMessages", {
      source: "outbound",
      fromName: toName,
      fromEmail: HELLO_ADDRESS,
      toEmails: [normalizeAddress(message.fromEmail)],
      subject,
      text: content.text,
      html: content.html,
      locale: signatureLocale,
      inReplyToId: args.id,
      read: true,
      forwarded: false,
      receivedAt: now,
      updatedAt: now,
    });

    await logActivity(ctx, {
      action: "updated",
      entityType: "inboxMessages",
      entityId: outboundId,
      label: `Réponse: ${subject}`,
      href: `/admin/emails?id=${outboundId}`,
    });

    return { ok: true as const };
  },
});

/** Compose and send a new email from hello@. */
export const composeEmail = mutation({
  args: {
    to: v.string(),
    subject: v.string(),
    body: v.string(),
  },
  returns: v.object({
    ok: v.literal(true),
    id: v.id("inboxMessages"),
  }),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const to = normalizeAddress(args.to);
    const subject = args.subject.trim();
    const body = args.body.trim();

    if (!isValidEmail(to)) {
      throw new Error("Adresse destinataire invalide");
    }
    if (to === HELLO_ADDRESS) {
      throw new Error("Impossible d'envoyer un email à hello@");
    }
    if (!subject || subject.length > 300) {
      throw new Error("Objet invalide");
    }
    if (!body || body.length > MAX_MESSAGE_LENGTH) {
      throw new Error("Message invalide");
    }

    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    const toName = settings?.contactToName ?? "Odilson Italis";
    const signature = await renderStoredTemplate(ctx, {
      key: "reply_signature",
      locale: "fr",
      vars: { toName },
    });
    const bodyWithSignature = signature.text
      ? `${body}\n${signature.text}`
      : body;
    const html = `<div>${escapeHtml(bodyWithSignature).replaceAll("\n", "<br/>")}</div>`;

    const now = Date.now();
    await resend.sendEmail(ctx, {
      from: HELLO_FROM,
      to,
      replyTo: [HELLO_ADDRESS],
      subject,
      text: bodyWithSignature,
      html,
      idempotencyKey: `inbox-compose:${to}:${now}`,
    });

    const outboundId = await ctx.db.insert("inboxMessages", {
      source: "outbound",
      fromName: toName,
      fromEmail: HELLO_ADDRESS,
      toEmails: [to],
      subject,
      text: bodyWithSignature,
      html,
      locale: "fr",
      read: true,
      forwarded: false,
      receivedAt: now,
      updatedAt: now,
    });

    await logActivity(ctx, {
      action: "created",
      entityType: "inboxMessages",
      entityId: outboundId,
      label: `Email: ${subject}`,
      href: `/admin/emails?id=${outboundId}`,
    });

    return { ok: true as const, id: outboundId };
  },
});

export const storeInbound = internalMutation({
  args: {
    resendEmailId: v.string(),
    fromEmail: v.string(),
    fromName: v.optional(v.string()),
    toEmails: v.array(v.string()),
    subject: v.string(),
    text: v.optional(v.string()),
    html: v.optional(v.string()),
  },
  returns: v.union(
    v.object({
      id: v.id("inboxMessages"),
      created: v.literal(true),
    }),
    v.object({
      id: v.id("inboxMessages"),
      created: v.literal(false),
    }),
  ),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("inboxMessages")
      .withIndex("by_resendEmailId", (q) =>
        q.eq("resendEmailId", args.resendEmailId),
      )
      .unique();
    if (existing) {
      return { id: existing._id, created: false as const };
    }

    const now = Date.now();
    const id = await ctx.db.insert("inboxMessages", {
      source: "inbound",
      resendEmailId: args.resendEmailId,
      fromName: args.fromName,
      fromEmail: normalizeAddress(args.fromEmail),
      toEmails: args.toEmails.map(normalizeAddress),
      subject: args.subject || "(sans objet)",
      text: args.text,
      html: args.html,
      read: false,
      forwarded: false,
      receivedAt: now,
      updatedAt: now,
    });
    await logActivity(ctx, {
      action: "received",
      entityType: "inboxMessages",
      entityId: id,
      label: args.subject || "(sans objet)",
      href: `/admin/emails?id=${id}`,
    });
    return { id, created: true as const };
  },
});

export const markForwarded = internalMutation({
  args: { id: v.id("inboxMessages") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      forwarded: true,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const processInbound = internalAction({
  args: {
    resendEmailId: v.string(),
    from: v.string(),
    to: v.array(v.string()),
    subject: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not set");
    }

    const { Resend: ResendSdk } = await import("resend");
    const client = new ResendSdk(apiKey);

    let fromRaw = args.from;
    let toRaw = args.to;
    let subject = args.subject?.trim() || "";
    let text: string | undefined;
    let html: string | undefined;
    let fromName: string | undefined;

    try {
      const { data, error } = await client.emails.receiving.get(
        args.resendEmailId,
      );
      if (error) {
        console.error("receiving.get error", error);
      } else if (data) {
        fromRaw = data.from || fromRaw;
        toRaw = uniqueNormalizedAddresses([
          ...(data.to ?? []),
          ...(data.cc ?? []),
          ...(data.bcc ?? []),
          ...(data.received_for ?? []),
          ...args.to,
        ]);
        subject = (data.subject || subject || "").trim();
        text = data.text ?? undefined;
        html = data.html ?? undefined;
      }
    } catch (err) {
      console.error("receiving.get threw", err);
    }

    const parsedFrom = parseFromHeader(fromRaw || "");
    const fromEmail = parsedFrom.email;
    fromName = parsedFrom.name;

    // Avoid loops: ignore mail we ourselves sent from hello@
    if (!fromEmail || fromEmail === HELLO_ADDRESS) {
      return null;
    }

    const toEmails = uniqueNormalizedAddresses(
      toRaw.length ? toRaw : args.to,
    );
    const shouldNotify = addressesIncludeHello(toEmails);

    const stored = await ctx.runMutation(internal.emails.storeInbound, {
      resendEmailId: args.resendEmailId,
      fromEmail,
      fromName,
      toEmails: toEmails.length ? toEmails : [HELLO_ADDRESS],
      subject: subject || "(sans objet)",
      text,
      html,
    });

    if (!shouldNotify) {
      return null;
    }

    const message = await ctx.runQuery(internal.emails.getInboundInternal, {
      id: stored.id,
    });
    if (!message || message.forwarded) {
      return null;
    }

    const originalBody =
      message.text?.trim() ||
      (message.html
        ? "(contenu HTML reçu, voir la version texte si disponible)"
        : "(pas de texte brut)");

    const forward = await ctx.runQuery(internal.emailTemplates.renderInternal, {
      key: "inbound_forward",
      locale: "fr",
      vars: {
        email: fromEmail,
        to: message.toEmails.join(", "),
        subject: message.subject,
        message: originalBody,
        hello: HELLO_ADDRESS,
        messageUrl: inboxMessageUrl(stored.id, "inbound"),
      },
    });

    await resend.sendEmail(ctx, {
      from: HELLO_FROM,
      to: FORWARD_ADDRESS,
      replyTo: [fromEmail],
      subject: forward.subject,
      text: forward.text,
      html: forward.html,
      idempotencyKey: `inbound-forward:${args.resendEmailId}`,
    });

    await ctx.runMutation(internal.emails.markForwarded, { id: stored.id });
    return null;
  },
});

/** Pull recent Resend inbound mail that the webhook may have missed. */
export const syncInboundFromResend = action({
  args: {},
  returns: v.object({
    imported: v.number(),
    checked: v.number(),
  }),
  handler: async (ctx) => {
    await ctx.runMutation(internal.emails.requireAdminInternal, {});

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not set");
    }

    const { Resend: ResendSdk } = await import("resend");
    const client = new ResendSdk(apiKey);
    const { data, error } = await client.emails.receiving.list({ limit: 20 });
    if (error || !data) {
      throw new Error(
        `Impossible de lister les emails reçus: ${error?.message ?? "inconnu"}`,
      );
    }

    let imported = 0;
    for (const item of data.data) {
      const existed = await ctx.runQuery(internal.emails.hasResendEmail, {
        resendEmailId: item.id,
      });
      if (existed) continue;

      await ctx.runAction(internal.emails.processInbound, {
        resendEmailId: item.id,
        from: item.from,
        to: uniqueNormalizedAddresses([
          ...(item.to ?? []),
          ...(item.cc ?? []),
          ...(item.bcc ?? []),
          ...(item.received_for ?? []),
        ]),
        subject: item.subject || undefined,
      });
      imported += 1;
    }

    return { imported, checked: data.data.length };
  },
});

export const requireAdminInternal = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return null;
  },
});

export const hasResendEmail = internalQuery({
  args: { resendEmailId: v.string() },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("inboxMessages")
      .withIndex("by_resendEmailId", (q) =>
        q.eq("resendEmailId", args.resendEmailId),
      )
      .unique();
    return existing !== null;
  },
});

export const getInboundInternal = internalQuery({
  args: { id: v.id("inboxMessages") },
  returns: v.union(
    v.object({
      _id: v.id("inboxMessages"),
      subject: v.string(),
      text: v.optional(v.string()),
      html: v.optional(v.string()),
      toEmails: v.array(v.string()),
      forwarded: v.boolean(),
    }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.id);
    if (!message) return null;
    return {
      _id: message._id,
      subject: message.subject,
      text: message.text,
      html: message.html,
      toEmails: message.toEmails,
      forwarded: message.forwarded,
    };
  },
});

/** Dev helper: send a test email from hello@ once domain + API key are ready. */
export const sendTestHelloEmail = action({
  args: { to: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.emails.enqueueTestEmail, {
      to: args.to.trim().toLowerCase(),
    });
    return null;
  },
});

export const enqueueTestEmail = internalMutation({
  args: { to: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (!isValidEmail(args.to)) {
      throw new Error("Email invalide");
    }
    await resend.sendEmail(ctx, {
      from: HELLO_FROM,
      to: args.to,
      subject: "Test Resend odilsonitalis.com",
      text: "Si vous lisez ceci, l'envoi via Resend fonctionne.",
      html: "<p>Si vous lisez ceci, l'envoi via Resend fonctionne.</p>",
    });
    return null;
  },
});
