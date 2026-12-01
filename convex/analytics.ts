import { mutation, query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";

const MAX_RECORD_KEYS = 40;
const MAX_SESSION_ID = 64;
const MAX_PATH = 200;
const MAX_SECTION_ID = 64;
const MAX_CTA_ID = 64;
const MAX_REFERRER = 200;
const MAX_COUNTRY = 8;

const deviceValidator = v.union(
  v.literal("mobile"),
  v.literal("tablet"),
  v.literal("desktop"),
);

const kindValidator = v.union(
  v.literal("pageview"),
  v.literal("section"),
  v.literal("cta"),
);

const namedCountValidator = v.object({
  name: v.string(),
  count: v.number(),
});

const idCountValidator = v.object({
  id: v.string(),
  count: v.number(),
});

const devicesSummaryValidator = v.object({
  mobile: v.number(),
  tablet: v.number(),
  desktop: v.number(),
});

export const analyticsSummaryValidator = v.object({
  visits: v.object({
    pageviews30d: v.number(),
    pageviews7d: v.number(),
    sessions30d: v.number(),
    sessions7d: v.number(),
    topReferrers: v.array(namedCountValidator),
    topCountries: v.array(namedCountValidator),
    devices: devicesSummaryValidator,
  }),
  sections: v.array(idCountValidator),
  ctas: v.array(idCountValidator),
});

export type AnalyticsSummary = {
  visits: {
    pageviews30d: number;
    pageviews7d: number;
    sessions30d: number;
    sessions7d: number;
    topReferrers: Array<{ name: string; count: number }>;
    topCountries: Array<{ name: string; count: number }>;
    devices: { mobile: number; tablet: number; desktop: number };
  };
  sections: Array<{ id: string; count: number }>;
  ctas: Array<{ id: string; count: number }>;
};

/** UTC calendar day key YYYY-MM-DD. */
export function dayKeyUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Inclusive list of day keys from `startDay` through `endDay`. */
export function eachDayInclusive(startDay: string, endDay: string): string[] {
  const days: string[] = [];
  const cursor = new Date(`${startDay}T00:00:00.000Z`);
  const end = new Date(`${endDay}T00:00:00.000Z`);
  while (cursor.getTime() <= end.getTime()) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

export function emptyDaily(day: string) {
  return {
    day,
    pageviews: 0,
    sessions: 0,
    referrers: {} as Record<string, number>,
    countries: {} as Record<string, number>,
    devices: { mobile: 0, tablet: 0, desktop: 0 },
    sections: {} as Record<string, number>,
    ctas: {} as Record<string, number>,
  };
}

/** Normalize referrer to host or "(direct)". */
export function normalizeReferrer(referrer: string | undefined): string {
  if (!referrer || !referrer.trim()) return "(direct)";
  const trimmed = referrer.trim().slice(0, MAX_REFERRER);
  try {
    const url = new URL(trimmed);
    return url.host || "(direct)";
  } catch {
    // bare host or path-like value
    const host = trimmed.replace(/^https?:\/\//i, "").split("/")[0];
    return host || "(direct)";
  }
}

export function normalizeCountry(country: string | undefined): string {
  if (!country || !country.trim()) return "ZZ";
  const code = country.trim().toUpperCase().slice(0, MAX_COUNTRY);
  return code || "ZZ";
}

/**
 * Increment a dynamic-key counter map, capping at MAX_RECORD_KEYS.
 * New keys at capacity replace the current smallest count.
 */
export function bumpRecord(
  record: Record<string, number>,
  key: string,
  maxKeys = MAX_RECORD_KEYS,
): Record<string, number> {
  const next = { ...record };
  if (key in next) {
    next[key] += 1;
    return next;
  }
  if (Object.keys(next).length < maxKeys) {
    next[key] = 1;
    return next;
  }
  let smallestKey: string | null = null;
  let smallestCount = Infinity;
  for (const [k, count] of Object.entries(next)) {
    if (count < smallestCount) {
      smallestCount = count;
      smallestKey = k;
    }
  }
  if (smallestKey !== null && smallestCount <= 1) {
    delete next[smallestKey];
    next[key] = 1;
  }
  return next;
}

export function mergeRecords(
  into: Record<string, number>,
  from: Record<string, number>,
): Record<string, number> {
  const next = { ...into };
  for (const [key, count] of Object.entries(from)) {
    next[key] = (next[key] ?? 0) + count;
  }
  return next;
}

export function topEntries(
  record: Record<string, number>,
  limit: number,
): Array<{ name: string; count: number }> {
  return Object.entries(record)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function topIdEntries(
  record: Record<string, number>,
  limit: number,
): Array<{ id: string; count: number }> {
  return Object.entries(record)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
    .slice(0, limit);
}

export async function loadDailyRange(
  ctx: QueryCtx,
  startDay: string,
  endDay: string,
): Promise<Doc<"analyticsDaily">[]> {
  return await ctx.db
    .query("analyticsDaily")
    .withIndex("by_day", (q) => q.gte("day", startDay).lte("day", endDay))
    .take(40);
}

export function summarizeDaily(
  rows: Doc<"analyticsDaily">[],
  now: number,
): AnalyticsSummary {
  const endDay = dayKeyUtc(now);
  const start30 = dayKeyUtc(now - 29 * 24 * 60 * 60 * 1000);
  const start7 = dayKeyUtc(now - 6 * 24 * 60 * 60 * 1000);

  let pageviews30d = 0;
  let pageviews7d = 0;
  let sessions30d = 0;
  let sessions7d = 0;
  let referrers: Record<string, number> = {};
  let countries: Record<string, number> = {};
  let sections: Record<string, number> = {};
  let ctas: Record<string, number> = {};
  const devices = { mobile: 0, tablet: 0, desktop: 0 };

  for (const row of rows) {
    if (row.day < start30 || row.day > endDay) continue;
    pageviews30d += row.pageviews;
    sessions30d += row.sessions;
    referrers = mergeRecords(referrers, row.referrers);
    countries = mergeRecords(countries, row.countries);
    sections = mergeRecords(sections, row.sections);
    ctas = mergeRecords(ctas, row.ctas);
    devices.mobile += row.devices.mobile;
    devices.tablet += row.devices.tablet;
    devices.desktop += row.devices.desktop;
    if (row.day >= start7) {
      pageviews7d += row.pageviews;
      sessions7d += row.sessions;
    }
  }

  return {
    visits: {
      pageviews30d,
      pageviews7d,
      sessions30d,
      sessions7d,
      topReferrers: topEntries(referrers, 10),
      topCountries: topEntries(countries, 10),
      devices,
    },
    sections: topIdEntries(sections, 10),
    ctas: topIdEntries(ctas, 10),
  };
}

/**
 * Public site beacon. No auth. Client should debounce.
 */
export const track = mutation({
  args: {
    kind: kindValidator,
    path: v.string(),
    sectionId: v.optional(v.string()),
    ctaId: v.optional(v.string()),
    referrer: v.optional(v.string()),
    country: v.optional(v.string()),
    device: deviceValidator,
    sessionId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (!args.sessionId || args.sessionId.length > MAX_SESSION_ID) {
      throw new Error("sessionId invalide");
    }
    if (!args.path || args.path.length > MAX_PATH) {
      throw new Error("path invalide");
    }
    if (args.sectionId !== undefined && args.sectionId.length > MAX_SECTION_ID) {
      throw new Error("sectionId invalide");
    }
    if (args.ctaId !== undefined && args.ctaId.length > MAX_CTA_ID) {
      throw new Error("ctaId invalide");
    }
    if (args.kind === "section" && !args.sectionId) {
      throw new Error("sectionId requis");
    }
    if (args.kind === "cta" && !args.ctaId) {
      throw new Error("ctaId requis");
    }

    const now = Date.now();
    const day = dayKeyUtc(now);

    const existing = await ctx.db
      .query("analyticsDaily")
      .withIndex("by_day", (q) => q.eq("day", day))
      .unique();

    const doc = existing
      ? {
          pageviews: existing.pageviews,
          sessions: existing.sessions,
          referrers: { ...existing.referrers },
          countries: { ...existing.countries },
          devices: { ...existing.devices },
          sections: { ...existing.sections },
          ctas: { ...existing.ctas },
        }
      : emptyDaily(day);

    if (args.kind === "pageview") {
      doc.pageviews += 1;
      doc.devices[args.device] += 1;
      doc.referrers = bumpRecord(
        doc.referrers,
        normalizeReferrer(args.referrer),
      );
      doc.countries = bumpRecord(
        doc.countries,
        normalizeCountry(args.country),
      );

      const seen = await ctx.db
        .query("analyticsSessions")
        .withIndex("by_day_and_sessionId", (q) =>
          q.eq("day", day).eq("sessionId", args.sessionId),
        )
        .unique();
      if (!seen) {
        await ctx.db.insert("analyticsSessions", {
          day,
          sessionId: args.sessionId,
        });
        doc.sessions += 1;
      }
    } else if (args.kind === "section" && args.sectionId) {
      doc.sections = bumpRecord(doc.sections, args.sectionId);
    } else if (args.kind === "cta" && args.ctaId) {
      doc.ctas = bumpRecord(doc.ctas, args.ctaId);
    }

    if (existing) {
      await ctx.db.patch(existing._id, {
        pageviews: doc.pageviews,
        sessions: doc.sessions,
        referrers: doc.referrers,
        countries: doc.countries,
        devices: doc.devices,
        sections: doc.sections,
        ctas: doc.ctas,
      });
    } else {
      await ctx.db.insert("analyticsDaily", {
        day,
        pageviews: doc.pageviews,
        sessions: doc.sessions,
        referrers: doc.referrers,
        countries: doc.countries,
        devices: doc.devices,
        sections: doc.sections,
        ctas: doc.ctas,
      });
    }

    return null;
  },
});

/**
 * Admin analytics summary for the last 30 days.
 * Pass `now` from the client (queries must not read the wall clock).
 */
export const getAnalytics = query({
  args: { now: v.number() },
  returns: analyticsSummaryValidator,
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const endDay = dayKeyUtc(args.now);
    const startDay = dayKeyUtc(args.now - 29 * 24 * 60 * 60 * 1000);
    const rows = await loadDailyRange(ctx, startDay, endDay);
    return summarizeDaily(rows, args.now);
  },
});
