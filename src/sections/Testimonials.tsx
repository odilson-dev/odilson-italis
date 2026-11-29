"use client";

import Image from "next/image";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useQuery } from "convex/react";
import GlowCard from "../components/GlowCard";
import TitleHeader from "../components/TitleHeader";
import type { Testimonial } from "../constants/types";
import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";

const HOLD_DELAY_MS = 450;
/** Two sets is enough for a seamless CSS loop; higher values explode DOM size. */
const SET_REPEATS = 2;

const splitIntoColumns = (items: Testimonial[], count: number) =>
  Array.from({ length: count }, (_, column) =>
    items.filter((_, index) => index % count === column),
  );

const buildLoopedItems = (items: Testimonial[]) => {
  if (items.length === 0) return [];
  const singleSet = Array.from({ length: SET_REPEATS }, () => items).flat();
  return [...singleSet, ...singleSet];
};

const TestimonialCard = ({
  testimonial,
  index,
  onHoverStart,
  onHoldStart,
  onHoldEnd,
}: {
  testimonial: Testimonial;
  index: number;
  onHoverStart: () => void;
  onHoldStart: (event: PointerEvent<HTMLDivElement>) => void;
  onHoldEnd: (event: PointerEvent<HTMLDivElement>) => void;
}) => (
  <div
    data-testimonial-card
    className="shrink-0 touch-manipulation select-none cursor-pointer"
    onMouseEnter={onHoverStart}
    onPointerDown={onHoldStart}
    onPointerUp={onHoldEnd}
    onPointerCancel={onHoldEnd}
  >
    <GlowCard
      card={testimonial}
      index={index}
      className="pointer-events-none p-6! md:p-8! lg:p-10!"
    >
      <div className="flex items-center gap-3">
        <div className="size-12 shrink-0 overflow-hidden rounded-full border border-white-50/20">
          <Image
            src={testimonial.imgPath}
            alt=""
            width={48}
            height={48}
            draggable={false}
            className="size-full object-cover object-center"
            unoptimized={testimonial.imgPath.startsWith("http")}
          />
        </div>
        <div>
          <p className="font-bold">{testimonial.name}</p>
          <p className="text-white-50">{testimonial.role}</p>
        </div>
      </div>
    </GlowCard>
  </div>
);

const MarqueeColumn = ({
  items,
  direction,
  columnIndex,
}: {
  items: Testimonial[];
  direction: "up" | "down";
  columnIndex: number;
}) => {
  const loopedItems = buildLoopedItems(items);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [holdPaused, setHoldPaused] = useState(false);
  const paused = hoverPaused || holdPaused;
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const resumeHold = () => {
    clearHoldTimer();
    setHoldPaused(false);
  };

  const handleHoverStart = () => setHoverPaused(true);

  const handleColumnMouseLeave = (event: MouseEvent<HTMLDivElement>) => {
    const related = event.relatedTarget;
    if (related instanceof Node && event.currentTarget.contains(related)) return;
    setHoverPaused(false);
  };

  const handleHoldStart = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    if (event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    clearHoldTimer();

    holdTimerRef.current = setTimeout(() => {
      setHoldPaused(true);
    }, HOLD_DELAY_MS);
  };

  const handleHoldEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    resumeHold();
  };

  useEffect(() => () => clearHoldTimer(), []);

  const trackClass =
    direction === "up"
      ? "testimonial-marquee-track-up flex flex-col"
      : "testimonial-marquee-track-down flex flex-col";

  return (
    <div
      className="relative h-full min-h-0 overflow-hidden"
      onMouseLeave={handleColumnMouseLeave}
    >
      <div
        className={`${trackClass}${paused ? " testimonial-marquee-track-paused" : ""}`}
      >
        {loopedItems.map((testimonial, index) => (
          <TestimonialCard
            key={`${columnIndex}-${index}`}
            testimonial={testimonial}
            index={columnIndex * 100 + index}
            onHoverStart={handleHoverStart}
            onHoldStart={handleHoldStart}
            onHoldEnd={handleHoldEnd}
          />
        ))}
      </div>
    </div>
  );
};

function subscribeColumnCount(onStoreChange: () => void) {
  const mqLg = window.matchMedia("(min-width: 1024px)");
  const mqMd = window.matchMedia("(min-width: 768px)");
  mqLg.addEventListener("change", onStoreChange);
  mqMd.addEventListener("change", onStoreChange);
  return () => {
    mqLg.removeEventListener("change", onStoreChange);
    mqMd.removeEventListener("change", onStoreChange);
  };
}

function getColumnCount() {
  if (window.matchMedia("(min-width: 1024px)").matches) return 3;
  if (window.matchMedia("(min-width: 768px)").matches) return 2;
  return 1;
}

function getServerColumnCount() {
  return 1;
}

const Testimonials = () => {
  const { t, locale } = useLocale();
  const published = useQuery(api.testimonials.listPublished);

  const testimonials: Testimonial[] = (published ?? []).map((item) => ({
    name: item.name,
    role: item.role[locale] || item.role.en,
    review: item.review[locale] || item.review.en,
    imgPath: item.resolvedImageUrl ?? "/images/profile-pictures/joberno.jpeg",
  }));

  // SSR and hydration use 1 column; client then upgrades without a mismatch.
  const columnCount = useSyncExternalStore(
    subscribeColumnCount,
    getColumnCount,
    getServerColumnCount,
  );
  const columns = splitIntoColumns(testimonials, columnCount);
  const directions: Array<"up" | "down"> =
    columnCount === 1
      ? ["up"]
      : columnCount === 2
        ? ["up", "down"]
        : ["up", "down", "up"];

  return (
    <section id="testimonials" className="flex-center section-padding">
      <div className="w-full md:px-10 px-5">
        <TitleHeader title={t.testimonials.title} sub={t.testimonials.sub} />

        {published === undefined ? (
          <p className="mt-10 text-white-50 sm:mt-16">...</p>
        ) : testimonials.length === 0 ? null : (
          <div className="mt-10 sm:mt-16">
            <div className="testimonials-marquee-viewport h-[clamp(560px,75vh,960px)] overflow-hidden">
              <div
                className={`h-full min-h-0 ${
                  columnCount === 1
                    ? ""
                    : columnCount === 2
                      ? "grid grid-cols-2 gap-5 *:min-h-0"
                      : "grid grid-cols-3 gap-6 *:min-h-0"
                }`}
              >
                {columns.map((items, index) => (
                  <MarqueeColumn
                    key={index}
                    items={items}
                    direction={directions[index] ?? "up"}
                    columnIndex={index}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
