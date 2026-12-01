import { getAuthUserId } from "@convex-dev/auth/server";
import { internalMutation, query } from "./_generated/server";
import { components } from "./_generated/api";
import { v } from "convex/values";

/**
 * Public check used by the login page: signup is only offered
 * when no admin account exists yet.
 */
export const hasAdmin = query({
  args: {},
  returns: v.boolean(),
  handler: async (ctx) => {
    const existing = await ctx.db.query("users").take(1);
    return existing.length > 0;
  },
});

/**
 * Creates the single admin user row for a new username/password account.
 * Only one user is allowed for this portfolio CMS.
 */
export const createUserUsernamePassword = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    const existing = await ctx.db.query("users").take(1);
    if (existing.length > 0) {
      throw new Error("Un compte administrateur existe deja");
    }

    return await ctx.db.insert("users", {
      createdAt: Date.now(),
    });
  },
});

/**
 * Email/password sign-up is disabled: this CMS keeps a single username account.
 * Required as the createUser callback when mounting setupEmailPassword for recovery.
 */
export const rejectEmailPasswordSignUp = internalMutation({
  args: {
    method: v.object({
      name: v.literal("emailPassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async () => {
    throw new Error("Inscription par email desactivee");
  },
});

/**
 * Recovery email status for the signed-in admin (from authEmail verifiedEmails).
 */
export const getRecoveryEmailStatus = query({
  args: {},
  returns: v.object({
    linked: v.boolean(),
    email: v.union(v.string(), v.null()),
  }),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return { linked: false, email: null };
    }
    const emails = await ctx.runQuery(
      components.authEmail.verifiedEmails.getEmails,
      { userId },
    );
    const primary =
      emails.find((row) => row.isPrimary)?.email ?? emails[0]?.email ?? null;
    return { linked: primary !== null, email: primary };
  },
});

