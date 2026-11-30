import { createFunctionHandle } from "convex/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { components } from "./_generated/api";
import { env, mutation } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import { RECOVERY_EMAIL } from "./lib/email";

export { RECOVERY_EMAIL };

async function resendSenderConfig() {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set");
  }
  const fromEmail = env.SENDER_EMAIL ?? "hello@odilsonitalis.com";
  const fromName = env.SENDER_NAME ?? "Odilson Italis";
  return {
    kind: "resend" as const,
    apiKey,
    sendEmailHandle: await createFunctionHandle(components.resend.lib.sendEmail),
    from: `${fromName} <${fromEmail}>`,
    initialBackoffMs: 30_000,
    retryAttempts: 5,
  };
}

function siteUrl() {
  return env.SITE_URL ?? "https://odilsonitalis.com";
}

const startLinkResult = v.union(
  v.object({
    success: v.literal(true),
    browserSecret: v.string(),
    sentTo: v.string(),
  }),
  v.object({
    success: v.literal(false),
    userError: v.union(
      v.object({ error: v.literal("NOT_LOGGED_IN") }),
      v.object({ error: v.literal("INVALID_EMAIL") }),
      v.object({ error: v.literal("EMAIL_TAKEN") }),
      v.object({ error: v.literal("ALREADY_LINKED"), email: v.string() }),
      v.object({ error: v.literal("RATE_LIMITED"), retryAfterMs: v.number() }),
    ),
  }),
);

/**
 * Start linking the fixed recovery email to the signed-in admin.
 * Completes via /admin/confirm-recovery-email with the emailed code.
 */
export const startLinkRecoveryEmail = mutation({
  args: {},
  returns: startLinkResult,
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return { success: false as const, userError: { error: "NOT_LOGGED_IN" as const } };
    }

    const existing = await ctx.runQuery(
      components.authEmail.verifiedEmails.getEmails,
      { userId },
    );
    if (existing.length > 0) {
      const email =
        existing.find((row) => row.isPrimary)?.email ?? existing[0].email;
      return {
        success: false as const,
        userError: { error: "ALREADY_LINKED" as const, email },
      };
    }

    const start = await ctx.runMutation(
      components.authEmail.challenge.addEmail._internal_dangerous_start,
      {
        email: RECOVERY_EMAIL,
        userId,
        url: `${siteUrl()}/admin/confirm-recovery-email`,
        emailSender: await resendSenderConfig(),
      },
    );

    if (!start.success) {
      return { success: false as const, userError: start.userError };
    }

    return {
      success: true as const,
      browserSecret: start.browserSecret,
      sentTo: RECOVERY_EMAIL,
    };
  },
});

const completeLinkResult = v.union(
  v.object({
    success: v.literal(true),
    email: v.string(),
  }),
  v.object({
    success: v.literal(false),
    userError: v.union(
      v.object({ error: v.literal("NOT_LOGGED_IN") }),
      v.object({ error: v.literal("INVALID_CHALLENGE") }),
      v.object({ error: v.literal("INCORRECT_CODE") }),
      v.object({ error: v.literal("EMAIL_TAKEN") }),
      v.object({ error: v.literal("WRONG_USER") }),
    ),
  }),
);

/**
 * Complete recovery-email linking after the admin opens the emailed link
 * in the same browser (and while still signed in).
 */
export const completeLinkRecoveryEmail = mutation({
  args: {
    emailCode: v.string(),
    browserSecret: v.string(),
  },
  returns: completeLinkResult,
  handler: async (ctx, args) => {
    const userId = await requireAdmin(ctx);

    const complete = await ctx.runMutation(
      components.authEmail.challenge.addEmail.complete,
      {
        emailCode: args.emailCode,
        browserSecret: args.browserSecret,
        userId,
      },
    );

    if (!complete.success) {
      return { success: false as const, userError: complete.userError };
    }

    return { success: true as const, email: complete.email };
  },
});
