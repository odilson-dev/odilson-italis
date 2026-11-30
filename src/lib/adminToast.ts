import { toast } from "sonner";

export function adminToastSuccess(message: string) {
  toast.success(message);
}

export function adminToastError(err: unknown, fallback: string) {
  toast.error(err instanceof Error ? err.message : fallback);
}
