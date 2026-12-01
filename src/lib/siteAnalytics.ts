const SESSION_KEY = "oi-analytics-session";

export type AnalyticsDevice = "mobile" | "tablet" | "desktop";

export function getAnalyticsSessionId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length <= 64) return existing;
    const next =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, next.slice(0, 64));
    return next.slice(0, 64);
  } catch {
    return `s-${Date.now()}`;
  }
}

export function detectAnalyticsDevice(): AnalyticsDevice {
  if (typeof window === "undefined") return "desktop";
  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

export function normalizeAnalyticsReferrer(raw: string | null): string | undefined {
  if (!raw) return undefined;
  try {
    return new URL(raw).hostname.slice(0, 200);
  } catch {
    return raw.slice(0, 200);
  }
}

export async function fetchAnalyticsCountry(): Promise<string | undefined> {
  try {
    const res = await fetch("/api/geo", { cache: "no-store" });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { country?: string };
    const country = data.country?.trim().toUpperCase();
    if (!country || country === "XX" || country === "T1") return undefined;
    return country.slice(0, 8);
  } catch {
    return undefined;
  }
}

/** Sections observed for engagement on the public homepage. */
export const TRACKED_SECTION_IDS = [
  "hero",
  "about",
  "counter",
  "work",
  "experience",
  "skills",
  "testimonials",
  "certifications",
  "gallery",
  "github",
  "contact",
] as const;
