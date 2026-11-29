import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

type StorageCtx = QueryCtx | MutationCtx;

export async function resolveStorageOrUrl(
  ctx: StorageCtx,
  storageId: Id<"_storage"> | undefined,
  fallbackUrl: string | undefined,
): Promise<string | null> {
  if (storageId) {
    const url = await ctx.storage.getUrl(storageId);
    if (url) return url;
  }
  return fallbackUrl ?? null;
}

export async function deleteStorageIfReplaced(
  ctx: MutationCtx,
  previousId: Id<"_storage"> | undefined,
  nextId: Id<"_storage"> | undefined,
) {
  if (previousId && previousId !== nextId) {
    await ctx.storage.delete(previousId);
  }
}
