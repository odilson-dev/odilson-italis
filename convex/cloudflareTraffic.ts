import {
  internalMutation,
  query,
} from "./_generated/server";
import { v } from "convex/values";
import { env } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

const rangeValidator = v.union(
  v.literal("today"),
  v.literal("7d"),
  v.literal("30d"),
  v.literal("6m"),
  v.literal("1y"),
);

const dayRowValidator = v.object({
  day: v.string(),
  pageViews: v.number(),
  requests: v.number(),
  uniques: v.number(),
  bytes: v.number(),
  threats: v.number(),
});

const countryRowValidator = v.object({
  country: v.string(),
  requests: v.number(),
  bytes: v.number(),
  threats: v.number(),
});

const summaryValidator = v.object({
  configured: v.boolean(),
  lastSyncedAt: v.union(v.number(), v.null()),
  lastError: v.union(v.string(), v.null()),
  range: rangeValidator,
  totals: v.object({
    pageViews: v.number(),
    requests: v.number(),
    uniques: v.number(),
    bytes: v.number(),
    threats: v.number(),
  }),
  series: v.array(dayRowValidator),
  countries: v.array(countryRowValidator),
});

function dayKeyUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function addDaysUtc(day: string, delta: number): string {
  const d = new Date(`${day}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function rangeDayCount(range: "today" | "7d" | "30d" | "6m" | "1y"): number {
  switch (range) {
    case "today":
      return 1;
    case "7d":
      return 7;
    case "30d":
      return 30;
    case "6m":
      return 183;
    case "1y":
      return 365;
  }
}

type CfDay = {
  day: string;
  pageViews: number;
  requests: number;
  uniques: number;
  bytes: number;
  threats: number;
};

export const upsertSync = internalMutation({
  args: {
    days: v.array(dayRowValidator),
    countrySnapshots: v.array(
      v.object({
        range: rangeValidator,
        countries: v.array(countryRowValidator),
      }),
    ),
    syncedAt: v.number(),
    error: v.union(v.string(), v.null()),
    configured: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    for (const day of args.days) {
      const existing = await ctx.db
        .query("cloudflareTrafficDaily")
        .withIndex("by_day", (q) => q.eq("day", day.day))
        .unique();
      if (existing) {
        await ctx.db.patch(existing._id, {
          pageViews: day.pageViews,
          requests: day.requests,
          uniques: day.uniques,
          bytes: day.bytes,
          threats: day.threats,
          updatedAt: args.syncedAt,
        });
      } else {
        await ctx.db.insert("cloudflareTrafficDaily", {
          ...day,
          updatedAt: args.syncedAt,
        });
      }
    }

    for (const snapshot of args.countrySnapshots) {
      const existing = await ctx.db
        .query("cloudflareTrafficByCountry")
        .withIndex("by_range", (q) => q.eq("range", snapshot.range))
        .unique();
      if (existing) {
        await ctx.db.patch(existing._id, {
          countries: snapshot.countries,
          updatedAt: args.syncedAt,
        });
      } else {
        await ctx.db.insert("cloudflareTrafficByCountry", {
          range: snapshot.range,
          countries: snapshot.countries,
          updatedAt: args.syncedAt,
        });
      }
    }

    const meta = await ctx.db
      .query("cloudflareTrafficMeta")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();
    if (meta) {
      await ctx.db.patch(meta._id, {
        lastSyncedAt: args.syncedAt,
        lastError: args.error,
        configured: args.configured,
      });
    } else {
      await ctx.db.insert("cloudflareTrafficMeta", {
        key: "default",
        lastSyncedAt: args.syncedAt,
        lastError: args.error,
        configured: args.configured,
      });
    }
    return null;
  },
});

export const getSummary = query({
  args: {
    now: v.number(),
    range: rangeValidator,
  },
  returns: summaryValidator,
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const meta = await ctx.db
      .query("cloudflareTrafficMeta")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .unique();

    const until = dayKeyUtc(args.now);
    const dayCount = rangeDayCount(args.range);
    const since = addDaysUtc(until, -(dayCount - 1));

    const rows = await ctx.db
      .query("cloudflareTrafficDaily")
      .withIndex("by_day", (q) => q.gte("day", since).lte("day", until))
      .take(400);

    const byDay = new Map(rows.map((row) => [row.day, row]));
    const series: CfDay[] = [];
    for (let i = dayCount - 1; i >= 0; i -= 1) {
      const day = addDaysUtc(until, -i);
      const row = byDay.get(day);
      series.push(
        row
          ? {
              day: row.day,
              pageViews: row.pageViews,
              requests: row.requests,
              uniques: row.uniques,
              bytes: row.bytes,
              threats: row.threats,
            }
          : {
              day,
              pageViews: 0,
              requests: 0,
              uniques: 0,
              bytes: 0,
              threats: 0,
            },
      );
    }

    const totals = series.reduce(
      (acc, row) => ({
        pageViews: acc.pageViews + row.pageViews,
        requests: acc.requests + row.requests,
        uniques: acc.uniques + row.uniques,
        bytes: acc.bytes + row.bytes,
        threats: acc.threats + row.threats,
      }),
      { pageViews: 0, requests: 0, uniques: 0, bytes: 0, threats: 0 },
    );

    const countryDoc = await ctx.db
      .query("cloudflareTrafficByCountry")
      .withIndex("by_range", (q) => q.eq("range", args.range))
      .unique();

    return {
      configured:
        meta?.configured ?? Boolean(env.CLOUDFLARE_API_TOKEN),
      lastSyncedAt: meta?.lastSyncedAt ?? null,
      lastError: meta?.lastError ?? null,
      range: args.range,
      totals,
      series,
      countries: countryDoc?.countries ?? [],
    };
  },
});
