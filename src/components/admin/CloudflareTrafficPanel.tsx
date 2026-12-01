"use client";

import { useAction, useQuery } from "convex/react";
import { Cloud, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../../../convex/_generated/api";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type TrafficRange = "today" | "7d" | "30d" | "6m" | "1y";

const RANGES: Array<{ id: TrafficRange; label: string }> = [
  { id: "today", label: "Aujourd'hui" },
  { id: "7d", label: "7 jours" },
  { id: "30d", label: "30 jours" },
  { id: "6m", label: "6 mois" },
  { id: "1y", label: "1 an" },
];

const COUNTRY_LABELS: Record<string, string> = {
  HT: "Haïti",
  US: "États-Unis",
  CA: "Canada",
  FR: "France",
  DO: "République dominicaine",
  CU: "Cuba",
  MX: "Mexique",
  BR: "Brésil",
  GB: "Royaume-Uni",
  DE: "Allemagne",
  ES: "Espagne",
  IT: "Italie",
  NL: "Pays-Bas",
  BE: "Belgique",
  CH: "Suisse",
  PT: "Portugal",
  PL: "Pologne",
  RO: "Roumanie",
  SG: "Singapour",
  AE: "Émirats arabes unis",
  TR: "Turquie",
  CL: "Chili",
  AR: "Argentine",
  CO: "Colombie",
  PE: "Pérou",
  VE: "Venezuela",
  CN: "Chine",
  IN: "Inde",
  JP: "Japon",
  KR: "Corée du Sud",
  AU: "Australie",
  T1: "Tor / anonyme",
  XX: "Inconnu",
};

function formatWhen(ts: number | null) {
  if (!ts) return "Aucune sync";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ts);
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} Go`;
}

function formatCompact(n: number) {
  return new Intl.NumberFormat("fr-FR", {
    notation: n >= 10000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(n);
}

function countryLabel(code: string) {
  return COUNTRY_LABELS[code] ?? code;
}

function formatAxisDay(day: string, range: TrafficRange) {
  const d = new Date(`${day}T00:00:00.000Z`);
  if (range === "today" || range === "7d") {
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "short",
      day: "numeric",
    }).format(d);
  }
  if (range === "30d") {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
    }).format(d);
  }
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    year: range === "1y" ? "2-digit" : undefined,
  }).format(d);
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value?: number; dataKey?: string | number; name?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-popover px-3 py-2 text-popover-foreground shadow-sm">
      <p className="mb-1 text-xs font-medium">{label}</p>
      {payload.map((item) => (
        <p key={String(item.dataKey)} className="text-sm">
          {item.name}:{" "}
          <span className="font-semibold">
            {formatCompact(Number(item.value ?? 0))}
          </span>
        </p>
      ))}
    </div>
  );
}

export default function CloudflareTrafficPanel() {
  const [now] = useState(() => Date.now());
  const [range, setRange] = useState<TrafficRange>("7d");
  const [busy, setBusy] = useState(false);
  const traffic = useQuery(api.cloudflareTraffic.getSummary, { now, range });
  const refresh = useAction(api.cloudflareTrafficActions.refresh);

  const chartData = useMemo(() => {
    if (!traffic) return [];
    return traffic.series.map((row) => ({
      ...row,
      label: formatAxisDay(row.day, range),
    }));
  }, [traffic, range]);

  const countryData = useMemo(() => {
    if (!traffic) return [];
    return traffic.countries.map((row) => ({
      ...row,
      label: countryLabel(row.country),
    }));
  }, [traffic]);

  const historyNote = useMemo(() => {
    if (!traffic || range === "today" || range === "7d") return null;
    const firstLive = traffic.series.find(
      (row) => row.pageViews > 0 || row.requests > 0,
    );
    if (!firstLive) return null;
    if (firstLive.day === traffic.series[0]?.day) return null;
    return `Cloudflare ne fournit que l'historique à partir du ${firstLive.day} pour ce plan.`;
  }, [traffic, range]);

  const tickInterval = useMemo(() => {
    if (range === "today" || range === "7d") return 0;
    if (range === "30d") return 4;
    if (range === "6m") return 20;
    return 30;
  }, [range]);

  const onSync = async () => {
    setBusy(true);
    try {
      const result = await refresh({});
      if (result.ok) {
        adminToastSuccess(`Cloudflare synchronisé (${result.days} jours).`);
      } else {
        adminToastError(
          result.error ?? "Sync Cloudflare impossible",
          "Sync Cloudflare impossible",
        );
      }
    } catch (err) {
      adminToastError(err, "Sync Cloudflare impossible");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 px-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Cloud className="size-4" />
            <CardTitle>Trafic</CardTitle>
            <Badge variant="secondary">odilsonitalis.com</Badge>
            {traffic?.configured ? (
              <Badge variant="success">Connecté</Badge>
            ) : traffic ? (
              <Badge variant="warning">Non configuré</Badge>
            ) : null}
          </div>
          <CardDescription>
            Pages vues et provenance via Cloudflare
            {traffic?.lastSyncedAt
              ? ` · sync ${formatWhen(traffic.lastSyncedAt)}`
              : ""}
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy || traffic === undefined}
          onClick={() => void onSync()}
        >
          <RefreshCw className={busy ? "animate-spin" : undefined} />
          {busy ? "Sync..." : "Synchroniser"}
        </Button>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {RANGES.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={range === item.id ? "default" : "outline"}
              className={cn(range === item.id ? undefined : "bg-background")}
              onClick={() => setRange(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>

        {traffic === undefined ? (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        ) : traffic.lastError &&
          traffic.series.every((row) => row.pageViews === 0) ? (
          <p className="text-sm text-amber-800 dark:text-amber-200">
            {traffic.lastError}
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-muted/60 rounded-lg p-3">
                <p className="text-muted-foreground text-xs font-semibold uppercase">
                  Pages vues
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  {formatCompact(traffic.totals.pageViews)}
                </p>
              </div>
              <div className="bg-muted/60 rounded-lg p-3">
                <p className="text-muted-foreground text-xs font-semibold uppercase">
                  Visiteurs uniques
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  {formatCompact(traffic.totals.uniques)}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Somme des uniques journaliers
                </p>
              </div>
              <div className="bg-muted/60 rounded-lg p-3">
                <p className="text-muted-foreground text-xs font-semibold uppercase">
                  Requêtes
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  {formatCompact(traffic.totals.requests)}
                </p>
              </div>
              <div className="bg-muted/60 rounded-lg p-3">
                <p className="text-muted-foreground text-xs font-semibold uppercase">
                  Bande passante
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  {formatBytes(traffic.totals.bytes)}
                </p>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div className="bg-muted/60 rounded-lg p-3">
                <p className="mb-3 text-sm font-medium">Pages vues</p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="viewsFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="var(--admin-accent)"
                            stopOpacity={0.28}
                          />
                          <stop
                            offset="100%"
                            stopColor="var(--admin-accent)"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        stroke="var(--admin-border)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        minTickGap={16}
                        interval={tickInterval}
                        tick={{ fill: "var(--admin-muted)", fontSize: 11 }}
                      />
                      <YAxis
                        width={40}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--admin-muted)", fontSize: 11 }}
                        tickFormatter={(v: number) => formatCompact(v)}
                      />
                      <Tooltip
                        content={<ChartTooltip />}
                        labelFormatter={(_, items) => {
                          const day = (
                            items?.[0]?.payload as { day?: string } | undefined
                          )?.day;
                          return day ?? "";
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="pageViews"
                        name="Pages vues"
                        stroke="var(--admin-accent)"
                        fill="url(#viewsFill)"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-muted/60 rounded-lg p-3">
                <p className="mb-1 text-sm font-medium">Pays</p>
                <p className="text-muted-foreground mb-3 text-xs">
                  Top destinations par requêtes CDN
                </p>
                {countryData.length === 0 ? (
                  <p className="text-muted-foreground py-10 text-center text-sm">
                    Aucune donnée pays pour cette période.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={countryData}
                        layout="vertical"
                        margin={{ top: 4, right: 12, left: 8, bottom: 4 }}
                      >
                        <CartesianGrid
                          stroke="var(--admin-border)"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "var(--admin-muted)", fontSize: 11 }}
                          tickFormatter={(v: number) => formatCompact(v)}
                        />
                        <YAxis
                          type="category"
                          dataKey="label"
                          width={108}
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "var(--admin-muted)", fontSize: 11 }}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar
                          dataKey="requests"
                          name="Requêtes"
                          fill="var(--admin-accent)"
                          radius={[0, 4, 4, 0]}
                          maxBarSize={18}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {historyNote ? (
              <p className="text-muted-foreground text-xs">{historyNote}</p>
            ) : null}

            {traffic.lastError ? (
              <p className="text-sm text-amber-800 dark:text-amber-200">
                {traffic.lastError}
              </p>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
