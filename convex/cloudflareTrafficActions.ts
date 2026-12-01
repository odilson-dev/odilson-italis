"use node";

import { action, internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { env } from "./_generated/server";

type SyncResult = {
  ok: boolean;
  days: number;
  error: string | null;
};

const DEFAULT_ZONE_ID = "cd7257b16572c360a60b4cb953d5d8bc"; // odilsonitalis.com

const RANGES = ["today", "7d", "30d", "6m", "1y"] as const;
type TrafficRange = (typeof RANGES)[number];

function dayKeyUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function addDaysUtc(day: string, delta: number): string {
  const d = new Date(`${day}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function rangeStartDay(until: string, range: TrafficRange): string {
  switch (range) {
    case "today":
      return until;
    case "7d":
      return addDaysUtc(until, -6);
    case "30d":
      return addDaysUtc(until, -29);
    case "6m":
      return addDaysUtc(until, -182);
    case "1y":
      return addDaysUtc(until, -364);
  }
}

type CfCountry = {
  country: string;
  requests: number;
  bytes: number;
  threats: number;
};

type CfDay = {
  day: string;
  pageViews: number;
  requests: number;
  uniques: number;
  bytes: number;
  threats: number;
  countries: CfCountry[];
};

async function fetchCloudflareDaily(
  token: string,
  zoneId: string,
  since: string,
  until: string,
): Promise<CfDay[]> {
  const query = `
    query($zoneTag: string, $since: Date, $until: Date) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          httpRequests1dGroups(
            orderBy: [date_ASC]
            limit: 400
            filter: { date_geq: $since, date_leq: $until }
          ) {
            dimensions { date }
            sum {
              requests
              pageViews
              bytes
              threats
              countryMap {
                clientCountryName
                requests
                bytes
                threats
              }
            }
            uniq { uniques }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables: { zoneTag: zoneId, since, until },
    }),
  });

  if (!res.ok) {
    throw new Error(`Cloudflare HTTP ${res.status}`);
  }

  const payload = (await res.json()) as {
    errors?: Array<{ message?: string }> | null;
    data?: {
      viewer?: {
        zones?: Array<{
          httpRequests1dGroups?: Array<{
            dimensions: { date: string };
            sum: {
              requests: number;
              pageViews: number;
              bytes: number;
              threats: number;
              countryMap?: Array<{
                clientCountryName: string;
                requests: number;
                bytes: number;
                threats: number;
              }>;
            };
            uniq: { uniques: number };
          }>;
        }>;
      };
    };
  };

  if (payload.errors?.length) {
    throw new Error(
      payload.errors.map((e) => e.message ?? "GraphQL").join("; "),
    );
  }

  const groups =
    payload.data?.viewer?.zones?.[0]?.httpRequests1dGroups ?? [];

  return groups.map((row) => ({
    day: row.dimensions.date,
    pageViews: row.sum.pageViews ?? 0,
    requests: row.sum.requests ?? 0,
    uniques: row.uniq.uniques ?? 0,
    bytes: row.sum.bytes ?? 0,
    threats: row.sum.threats ?? 0,
    countries: (row.sum.countryMap ?? [])
      .filter((c) => c.clientCountryName)
      .map((c) => ({
        country: c.clientCountryName,
        requests: c.requests ?? 0,
        bytes: c.bytes ?? 0,
        threats: c.threats ?? 0,
      })),
  }));
}

function aggregateCountries(
  days: CfDay[],
  since: string,
  until: string,
  limit = 15,
): CfCountry[] {
  const map = new Map<string, CfCountry>();
  for (const day of days) {
    if (day.day < since || day.day > until) continue;
    for (const row of day.countries) {
      const prev = map.get(row.country);
      if (prev) {
        prev.requests += row.requests;
        prev.bytes += row.bytes;
        prev.threats += row.threats;
      } else {
        map.set(row.country, { ...row });
      }
    }
  }
  return [...map.values()]
    .sort((a, b) => b.requests - a.requests)
    .slice(0, limit);
}

export const syncInternal = internalAction({
  args: {},
  returns: v.object({
    ok: v.boolean(),
    days: v.number(),
    error: v.union(v.string(), v.null()),
  }),
  handler: async (ctx): Promise<SyncResult> => {
    const token = env.CLOUDFLARE_API_TOKEN;
    const zoneId = env.CLOUDFLARE_ZONE_ID ?? DEFAULT_ZONE_ID;
    const syncedAt = Date.now();

    if (!token) {
      await ctx.runMutation(internal.cloudflareTraffic.upsertSync, {
        days: [],
        countrySnapshots: [],
        syncedAt,
        error:
          "CLOUDFLARE_API_TOKEN manquant. Configurez le secret Convex.",
        configured: false,
      });
      return {
        ok: false,
        days: 0,
        error: "CLOUDFLARE_API_TOKEN manquant",
      };
    }

    try {
      const until = dayKeyUtc(syncedAt);
      const since = addDaysUtc(until, -364);
      const days = await fetchCloudflareDaily(token, zoneId, since, until);
      const countrySnapshots = RANGES.map((range) => {
        const start = rangeStartDay(until, range);
        return {
          range,
          countries: aggregateCountries(days, start, until),
        };
      });

      await ctx.runMutation(internal.cloudflareTraffic.upsertSync, {
        days: days.map(({ countries: _countries, ...day }) => day),
        countrySnapshots,
        syncedAt,
        error: null,
        configured: true,
      });
      return { ok: true, days: days.length, error: null };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Sync Cloudflare impossible";
      await ctx.runMutation(internal.cloudflareTraffic.upsertSync, {
        days: [],
        countrySnapshots: [],
        syncedAt,
        error: message,
        configured: true,
      });
      return { ok: false, days: 0, error: message };
    }
  },
});

/** Admin-triggered refresh from the dashboard. */
export const refresh = action({
  args: {},
  returns: v.object({
    ok: v.boolean(),
    days: v.number(),
    error: v.union(v.string(), v.null()),
  }),
  handler: async (ctx): Promise<SyncResult> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Non autorisé");
    }
    const result: SyncResult = await ctx.runAction(
      internal.cloudflareTrafficActions.syncInternal,
      {},
    );
    return result;
  },
});
