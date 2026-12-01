import { escapeHtml, HELLO_ADDRESS } from "./email";
import type { LocalizedString } from "./i18n";

export type EmailLocale = "en" | "fr";

export type EmailTemplateKey =
  | "contact_auto_reply"
  | "contact_admin_notify"
  | "inbound_forward"
  | "reply_signature";

export type TemplateVars = Record<string, string>;

export const EMAIL_TEMPLATE_KEYS: EmailTemplateKey[] = [
  "contact_auto_reply",
  "contact_admin_notify",
  "inbound_forward",
  "reply_signature",
];

export const DEFAULT_EMAIL_TEMPLATES: Array<{
  key: EmailTemplateKey;
  label: string;
  description: string;
  subject: LocalizedString;
  body: LocalizedString;
}> = [
  {
    key: "contact_auto_reply",
    label: "Accusé de réception (visiteur)",
    description:
      "Envoyé automatiquement au visiteur après le formulaire de contact. Langue = langue du portfolio.",
    subject: {
      fr: "Merci pour votre message",
      en: "Thanks for your message",
    },
    body: {
      fr: [
        "Bonjour {{name}},",
        "",
        "Merci pour votre message. Je l'ai bien reçu et je vous répondrai rapidement.",
        "",
        "Cordialement,",
        "{{toName}}",
        "{{hello}}",
      ].join("\n"),
      en: [
        "Hi {{name}},",
        "",
        "Thanks for your message. I received it and will get back to you soon.",
        "",
        "Best,",
        "{{toName}}",
        "{{hello}}",
      ].join("\n"),
    },
  },
  {
    key: "contact_admin_notify",
    label: "Notification formulaire (admin)",
    description:
      "Copie envoyée sur ton email admin. Toujours en français. Le message du visiteur ({{message}}) reste tel qu'écrit. Un bouton Voir le message est ajouté automatiquement.",
    subject: {
      fr: "Nouveau message de {{name}}",
      en: "Nouveau message de {{name}}",
    },
    body: {
      fr: [
        "Nouveau message depuis le site.",
        "",
        "Nom: {{name}}",
        "Email: {{email}}",
        "",
        "{{message}}",
      ].join("\n"),
      en: [
        "Nouveau message depuis le site.",
        "",
        "Nom: {{name}}",
        "Email: {{email}}",
        "",
        "{{message}}",
      ].join("\n"),
    },
  },
  {
    key: "inbound_forward",
    label: "Transfert email hello@ (admin)",
    description:
      "Transfert vers Gmail quand un email arrive sur hello@. Toujours en français. Le contenu reçu reste inchangé. Un bouton Voir le message est ajouté automatiquement.",
    subject: {
      fr: "[hello] {{subject}}",
      en: "[hello] {{subject}}",
    },
    body: {
      fr: [
        "Message reçu sur {{hello}}",
        "De: {{email}}",
        "À: {{to}}",
        "Sujet: {{subject}}",
        "",
        "{{message}}",
      ].join("\n"),
      en: [
        "Message reçu sur {{hello}}",
        "De: {{email}}",
        "À: {{to}}",
        "Sujet: {{subject}}",
        "",
        "{{message}}",
      ].join("\n"),
    },
  },
  {
    key: "reply_signature",
    label: "Signature des réponses manuelles",
    description:
      "Ajoutée à la fin de tes réponses manuelles. Langue = locale du message si connue, sinon français.",
    subject: {
      fr: "",
      en: "",
    },
    body: {
      fr: ["", "Cordialement,", "{{toName}}", "{{hello}}"].join("\n"),
      en: ["", "Best,", "{{toName}}", "{{hello}}"].join("\n"),
    },
  },
];

export function pickLocalized(
  value: LocalizedString,
  locale: EmailLocale,
): string {
  const preferred = value[locale]?.trim();
  if (preferred) return preferred;
  return value.fr?.trim() || value.en?.trim() || "";
}

export function renderTemplate(
  template: string,
  vars: TemplateVars,
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    return vars[key] ?? "";
  });
}

export function textToHtml(text: string): string {
  return escapeHtml(text).replaceAll("\n", "<br/>");
}

function appendMessageCta(args: {
  text: string;
  html: string;
  messageUrl?: string;
}): { text: string; html: string } {
  const messageUrl = args.messageUrl?.trim();
  if (!messageUrl) {
    return { text: args.text, html: args.html };
  }

  const text = `${args.text}\n\nVoir le message et y répondre:\n${messageUrl}`;
  const safeUrl = escapeHtml(messageUrl);
  const html = `${args.html}
<p style="margin:28px 0 8px;">
  <a href="${safeUrl}"
     style="display:inline-block;padding:12px 18px;background:#0e0e10;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
    Voir le message
  </a>
</p>
<p style="margin:0;font-size:12px;color:#5b6170;">
  Ou ouvre ce lien:<br/>
  <a href="${safeUrl}" style="color:#5b6170;">${safeUrl}</a>
</p>`;

  return { text, html };
}

export function renderEmailContent(args: {
  subjectTemplate: string;
  bodyTemplate: string;
  vars: TemplateVars;
}): { subject: string; text: string; html: string } {
  const subject = renderTemplate(args.subjectTemplate, args.vars)
    .replace(/[\r\n]+/g, " ")
    .trim();
  const text = renderTemplate(args.bodyTemplate, args.vars).trim();
  const withCta = appendMessageCta({
    text,
    html: textToHtml(text),
    messageUrl: args.vars.messageUrl,
  });
  return {
    subject: subject || "(sans objet)",
    text: withCta.text,
    html: withCta.html,
  };
}

export function baseTemplateVars(extra: TemplateVars = {}): TemplateVars {
  return {
    hello: HELLO_ADDRESS,
    toName: "Odilson Italis",
    name: "",
    email: "",
    message: "",
    subject: "",
    to: "",
    messageUrl: "",
    ...extra,
  };
}
