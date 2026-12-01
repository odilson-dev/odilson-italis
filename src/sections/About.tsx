"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useQuery } from "convex/react";
import TitleHeader from "../components/TitleHeader";
import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const About = () => {
  const { t, locale } = useLocale();
  const about = useQuery(api.editorial.getAbout);

  const title = about
    ? about.title[locale] || about.title.en
    : t.about.title;
  const sub = about ? about.sub[locale] || about.sub.en : t.about.sub;
  const paragraphs = about
    ? about.paragraphs[locale]?.length
      ? about.paragraphs[locale]
      : about.paragraphs.en
    : t.about.paragraphs;
  const communityLink = about
    ? about.communityLink[locale] || about.communityLink.en
    : t.about.communityLink;
  const communitySuffix = about
    ? about.communitySuffix[locale] || about.communitySuffix.en
    : t.about.communitySuffix;
  const viewWork = about
    ? about.viewWork[locale] || about.viewWork.en
    : t.about.viewWork;
  const communityParagraphIndex =
    about?.communityParagraphIndex ?? 2;
  const imageSrc =
    about?.resolvedImageUrl || "/images/shooting-1.jpg";

  useGSAP(
    () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reducedMotion) return;

      gsap.fromTo(
        ".about-text",
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power2.inOut",
          stagger: 0.2,
          scrollTrigger: {
            trigger: "#about",
            start: "top 80%",
            toggleActions: "play none none none",
          },
        },
      );

      // Animate position only. Do not animate opacity: a missed ScrollTrigger
      // (common with section layout/containment) would leave the photo invisible.
      gsap.fromTo(
        ".about-image",
        { x: -40 },
        {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: "#about",
            start: "top 80%",
            toggleActions: "play none none none",
          },
        },
      );
    },
    { dependencies: [paragraphs.join("|"), imageSrc] },
  );

  return (
    <section id="about" className="section-padding md:mt-20 mt-10">
      <div className="container mx-auto px-5 md:px-20">
        <TitleHeader title={title} sub={sub} />

        <div className="flex flex-col md:flex-row items-center justify-between gap-10 mt-16">
          <div className="about-image flex w-full shrink-0 justify-center md:w-1/2">
            <div className="relative w-full max-w-md">
              <div className="pointer-events-none absolute inset-0 z-10 rounded-2xl bg-linear-to-t from-black/50 to-transparent" />
              <Image
                src={imageSrc}
                alt="Odilson Profile"
                width={448}
                height={560}
                className="h-auto w-full rounded-2xl border border-white/10 object-cover shadow-lg"
                unoptimized={imageSrc.startsWith("http")}
                onLoadingComplete={() => {
                  ScrollTrigger.refresh();
                }}
              />
            </div>
          </div>

          <div className="flex w-full min-w-0 flex-col gap-6 text-lg leading-relaxed text-white-50 md:w-1/2">
            {paragraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 24)}`} className="about-text">
                {paragraph}
                {index === communityParagraphIndex ? (
                  <>
                    {" "}
                    <a
                      href="#gallery"
                      data-cta="about_community"
                      className="text-white font-bold underline-offset-2 hover:text-white-50 transition-colors"
                    >
                      {communityLink}
                    </a>
                    {communitySuffix}
                  </>
                ) : null}
              </p>
            ))}
            <div className="about-text mt-4">
              <a
                href="#work"
                data-cta="about_view_work"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-all duration-300"
              >
                {viewWork}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
