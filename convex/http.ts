import { httpRouter } from "convex/server";
import { Webhook } from "svix";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { resend } from "./sendEmails";

const http = httpRouter();

type ResendWebhookEvent = {
  type: string;
  data?: {
    email_id?: string;
    from?: string;
    to?: string[];
    cc?: string[];
    bcc?: string[];
    received_for?: string[];
    subject?: string;
  };
};

function uniqueAddresses(values: Array<string | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    if (!value) continue;
    const trimmed = value.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

http.route({
  path: "/resend-webhook",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const secret = process.env.RESEND_WEBHOOK_SECRET;
    if (!secret) {
      return new Response("Webhook secret missing", { status: 500 });
    }

    const raw = await req.text();
    const svixId = req.headers.get("svix-id") ?? "";
    const svixTimestamp = req.headers.get("svix-timestamp") ?? "";
    const svixSignature = req.headers.get("svix-signature") ?? "";

    let event: ResendWebhookEvent;
    try {
      const webhook = new Webhook(secret);
      // Svix 1.x returns the parsed payload. Keep JSON.parse as a fallback
      // in case a future major stops returning it (as Svix 2.x does).
      const verified = webhook.verify(raw, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as unknown;
      event =
        verified && typeof verified === "object"
          ? (verified as ResendWebhookEvent)
          : (JSON.parse(raw) as ResendWebhookEvent);
    } catch {
      return new Response("Invalid signature", { status: 400 });
    }

    if (!event || typeof event.type !== "string") {
      return new Response("Invalid payload", { status: 400 });
    }

    if (event.type === "email.received") {
      const emailId = event.data?.email_id;
      if (!emailId) {
        return new Response("Missing email_id", { status: 400 });
      }

      const to = uniqueAddresses([
        ...(event.data?.to ?? []),
        ...(event.data?.cc ?? []),
        ...(event.data?.bcc ?? []),
        ...(event.data?.received_for ?? []),
      ]);

      await ctx.runAction(internal.emails.processInbound, {
        resendEmailId: emailId,
        from: event.data?.from ?? "",
        to,
        subject: event.data?.subject,
      });

      return new Response(null, { status: 200 });
    }

    // Delivery / engagement events for outbound mail
    return await resend.handleResendEventWebhook(
      ctx,
      new Request(req.url, {
        method: "POST",
        headers: req.headers,
        body: raw,
      }),
    );
  }),
});

export default http;
