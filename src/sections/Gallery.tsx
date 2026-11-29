"use client";

import Image from "next/image";
import { useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import ImageLightbox from "../components/ImageLightbox";
import TitleHeader from "../components/TitleHeader";
import type { CommunityPhoto } from "../constants/types";
import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";

type GalleryPhoto = CommunityPhoto & { key: string; index: number };

function GalleryStrip({
  photos,
  isLazy,
  onOpen,
  viewLargerLabel,
}: {
  photos: GalleryPhoto[];
  isLazy: boolean;
  onOpen: (index: number) => void;
  viewLargerLabel: string;
}) {
  return (
    <>
      {photos.map((photo, i) => (
        <div
          key={`${photo.key}-${i}`}
          className="group flex min-w-[50%] justify-center px-5 lg:min-w-[25%]"
        >
          <button
            type="button"
            onClick={() => onOpen(photo.index)}
            aria-label={`${viewLargerLabel}: ${photo.caption}`}
            className={`relative h-auto cursor-zoom-in rounded-2xl transition-transform duration-300 ease-in-out before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-2xl before:opacity-0 before:shadow-lg before:transition-opacity lg:before:shadow-2xl group-hover:before:opacity-100 group-hover:scale-110 ${
              i % 2 === 0
                ? "rotate-2 group-hover:rotate-[-1deg]"
                : "rotate-[-2deg] group-hover:rotate-1"
            }`}
          >
            <div className="relative overflow-clip before:pointer-events-none before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent group-hover:before:animate-[gallery-shimmer_1s_forwards]">
              <Image
                src={photo.src}
                alt={photo.alt}
                width={800}
                height={600}
                loading={isLazy ? "lazy" : "eager"}
                sizes="(max-width:1024px) 50vw, 25vw"
                className="aspect-4/3 h-full w-full rounded-2xl bg-black-50 object-cover"
                unoptimized={photo.src.startsWith("http")}
              />
            </div>
          </button>
        </div>
      ))}
    </>
  );
}

const Gallery = () => {
  const { t, locale } = useLocale();
  const published = useQuery(api.community.getPublished);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [shouldPlay, setShouldPlay] = useState(false);
  const [isLazy, setIsLazy] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);

  const fallbackPhotos = t.community.highlight.photos;

  const sourcePhotos: GalleryPhoto[] = published
    ? published.photos.map((photo, index) => ({
        key: photo._id,
        index,
        src:
          photo.resolvedImageUrl ??
          "/images/coding-club-cayes/certificate.png",
        alt: photo.alt[locale] || photo.alt.en,
        caption: photo.caption[locale] || photo.caption.en,
        featured: photo.featured,
      }))
    : fallbackPhotos.map((photo, index) => ({
        ...photo,
        key: photo.src,
        index,
      }));

  // React.dev keyframes assume 8 slots at 50%/25% width.
  const marqueePhotos: GalleryPhoto[] = (() => {
    if (sourcePhotos.length === 0) return [];
    const slots: GalleryPhoto[] = [];
    while (slots.length < 8) {
      for (const photo of sourcePhotos) {
        slots.push(photo);
        if (slots.length >= 8) break;
      }
    }
    return slots;
  })();

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const playObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setShouldPlay(entry.isIntersecting);
        });
      },
      {
        root: null,
        rootMargin: `${typeof window !== "undefined" ? window.innerHeight : 0}px 0px`,
      },
    );
    playObserver.observe(node);

    return () => playObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!isLazy) return;
    const node = rootRef.current;
    if (!node) return;

    const rootVertical =
      typeof window !== "undefined" ? window.innerHeight * 2.5 : 0;
    const lazyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setIsLazy(false);
        });
      },
      { root: null, rootMargin: `${rootVertical}px 0px` },
    );
    lazyObserver.observe(node);
    return () => lazyObserver.disconnect();
  }, [isLazy]);

  useEffect(() => {
    const timeout = setTimeout(() => setIsLazy(false), 20_000);
    return () => clearTimeout(timeout);
  }, []);

  if (sourcePhotos.length === 0) {
    return null;
  }

  const pauseClass = shouldPlay ? "" : " gallery-marquee-paused";

  return (
    <section id="gallery" className="section-padding !px-0">
      <ImageLightbox
        photos={sourcePhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />

      <div className="container mx-auto px-5 md:px-20">
        <TitleHeader title={t.community.title} sub={t.community.sub} />
      </div>

      <div ref={rootRef} className="relative mt-10 flex w-auto overflow-x-clip">
        <div
          className={`flex w-full flex-row whitespace-nowrap py-12 lg:py-20 gallery-marquee-track${pauseClass}`}
        >
          <GalleryStrip
            photos={marqueePhotos}
            isLazy={isLazy}
            onOpen={setLightboxIndex}
            viewLargerLabel={t.community.viewLarger}
          />
        </div>
        <div
          aria-hidden="true"
          className={`absolute top-0 flex w-full flex-row whitespace-nowrap py-12 lg:py-20 gallery-marquee-track-alt${pauseClass}`}
        >
          <GalleryStrip
            photos={marqueePhotos}
            isLazy={isLazy}
            onOpen={setLightboxIndex}
            viewLargerLabel={t.community.viewLarger}
          />
        </div>
      </div>
    </section>
  );
};

export default Gallery;
