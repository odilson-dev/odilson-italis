import type { Id } from "../../convex/_generated/dataModel";

/**
 * Upload a file to Convex storage via a short-lived upload URL.
 * Returns the new storage id.
 */
export async function uploadImage(
  generateUploadUrl: () => Promise<string>,
  file: File,
): Promise<Id<"_storage">> {
  const uploadUrl = await generateUploadUrl();
  const result = await fetch(uploadUrl, {
    method: "POST",
    headers: file.type ? { "Content-Type": file.type } : undefined,
    body: file,
  });

  if (!result.ok) {
    throw new Error("Echec du televersement de l'image");
  }

  const { storageId } = (await result.json()) as {
    storageId: Id<"_storage">;
  };
  return storageId;
}
