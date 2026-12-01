import type { MutationCtx } from "../_generated/server";

export type ActivityAction =
  | "created"
  | "updated"
  | "deleted"
  | "seeded"
  | "reordered"
  | "received";

/**
 * Appends a row to adminActivity for the admin dashboard feed.
 */
export async function logActivity(
  ctx: MutationCtx,
  args: {
    action: ActivityAction | string;
    entityType: string;
    entityId?: string;
    label: string;
    href?: string;
  },
): Promise<void> {
  await ctx.db.insert("adminActivity", {
    action: args.action,
    entityType: args.entityType,
    entityId: args.entityId,
    label: args.label,
    href: args.href,
    at: Date.now(),
  });
}
