"use client";

import { useMutation } from "convex/react";
import { useEffect, useRef } from "react";
import { api } from "../../convex/_generated/api";
import {
  TRACKED_SECTION_IDS,
  detectAnalyticsDevice,
  fetchAnalyticsCountry,
  getAnalyticsSessionId,
  normalizeAnalyticsReferrer,
} from "@/lib/siteAnalytics";

/**
 * First-party analytics for the public site:
 * pageviews, section visibility, and clicks on [data-cta].
 */
export default function SiteAnalytics() {
  const track = useMutation(api.analytics.track);
  const pageviewSent = useRef(false);
  const seenSections = useRef(new Set<string>());
  const countryRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;

    const sessionId = getAnalyticsSessionId();
    const device = detectAnalyticsDevice();
    const path = window.location.pathname.slice(0, 200) || "/";
    const referrer = normalizeAnalyticsReferrer(document.referrer);

    void (async () => {
      const country = await fetchAnalyticsCountry();
      if (cancelled) return;
      countryRef.current = country;

      if (!pageviewSent.current) {
        pageviewSent.current = true;
        try {
          await track({
            kind: "pageview",
            path,
            referrer,
            country,
            device,
            sessionId,
          });
        } catch {
          // Analytics must never break the public site.
        }
      }
    })();

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.35) continue;
          const id = entry.target.id;
          if (!id || seenSections.current.has(id)) continue;
          seenSections.current.add(id);
          void track({
            kind: "section",
            path,
            sectionId: id.slice(0, 64),
            device,
            sessionId,
            country: countryRef.current,
            referrer,
          }).catch(() => undefined);
        }
      },
      { threshold: [0.35] },
    );

    for (const id of TRACKED_SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    }

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const cta = target.closest("[data-cta]");
      if (!(cta instanceof HTMLElement)) return;
      const ctaId = cta.dataset.cta?.trim();
      if (!ctaId) return;
      void track({
        kind: "cta",
        path,
        ctaId: ctaId.slice(0, 64),
        device,
        sessionId,
        country: countryRef.current,
        referrer,
      }).catch(() => undefined);
    };

    document.addEventListener("click", onClick, true);

    return () => {
      cancelled = true;
      sectionObserver.disconnect();
      document.removeEventListener("click", onClick, true);
    };
  }, [track]);

  return null;
}
