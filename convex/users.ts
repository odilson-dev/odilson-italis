import { internalMutation, query } from "./_generated/server";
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
