"use client";

import Image from "next/image";

import { useGSAP } from "@gsap/react";
import { useQuery } from "convex/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { api } from "../../convex/_generated/api";
import GlowCard from "../components/GlowCard";
import TitleHeader from "../components/TitleHeader";
import { useLocale } from "../i18n/LocaleContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const isHttpUrl = (value: string | undefined): value is string => {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const Experience = () => {
  const { t, locale } = useLocale();
  const published = useQuery(api.experiences.listPublished);

  const cards = (published ?? []).map((item) => ({
    id: item.slug,
    review: item.review[locale] || item.review.en,
    title: item.title[locale] || item.title.en,
    date: item.date[locale] || item.date.en,
    responsibilities: item.responsibilities[locale]?.length
      ? item.responsibilities[locale]
      : item.responsibilities.en,
    imgPath: item.resolvedImageUrl ?? "/images/logos/creaticshub_2.png",
    logoPath: item.resolvedLogoUrl ?? "/images/logos/creaticshub_1.png",
    logoBgColor: item.logoBgColor,
    projectUrl: isHttpUrl(item.projectUrl) ? item.projectUrl : undefined,
  }));

  useGSAP(
    () => {
      if (cards.length === 0) return;

      (gsap.utils.toArray(".timeline-card") as gsap.DOMTarget[]).forEach(
        (card) => {
          gsap.from(card, {
            xPercent: -100,
            opacity: 0,
            transformOrigin: "left left",
            duration: 1,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: card,
              start: "top 80%",
            },
          });
        },
      );

      gsap.to(".timeline", {
        transformOrigin: "bottom bottom",
        ease: "power1.inOut",
        scrollTrigger: {
          trigger: ".timeline",
          start: "top center",
          end: "70% center",
          onUpdate: (self) => {
            gsap.to(".timeline", {
              scaleY: 1 - self.progress,
            });
          },
        },
      });

      (gsap.utils.toArray(".expText") as gsap.DOMTarget[]).forEach((text) => {
        gsap.from(text, {
          opacity: 0,
          xPercent: 0,
          duration: 1,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: text,
            start: "top 60%",
          },
        });
      });
    },
    { dependencies: [cards.map((card) => card.id).join("|")] },
  );

  const isRemote = (src: string) => src.startsWith("http");

  return (
    <section
      id="experience"
      className="flex-center md:mt-40 mt-20 section-padding xl:px-0"
    >
      <div className="w-full h-full md:px-20 px-5">
        <TitleHeader title={t.experience.title} sub={t.experience.sub} />
        {published === undefined ? (
          <p className="mt-32 text-white-50">...</p>
        ) : cards.length === 0 ? null : (
          <div className="mt-32 relative">
            <div className="relative z-50 xl:space-y-32 space-y-10">
              {cards.map((card, index) => (
                <div key={card.id} className="exp-card-wrapper">
                  <div className="xl:w-2/6">
                    <GlowCard card={card} index={index}>
                      <div>
                        <Image
                          src={card.imgPath}
                          alt=""
                          width={640}
                          height={360}
                          className="h-auto w-full"
                          unoptimized={isRemote(card.imgPath)}
                        />
                      </div>
                    </GlowCard>
                  </div>
                  <div className="xl:w-4/6">
                    <div className="flex items-start">
                      <div className="timeline-wrapper">
                        <div className="timeline" />
                        <div className="gradient-line w-1 h-full" />
                      </div>
                      <div className="expText flex xl:gap-20 md:gap-10 gap-5 relative z-40">
                        <div
                          className="timeline-logo"
                          style={
                            card.logoBgColor
                              ? { backgroundColor: card.logoBgColor }
                              : undefined
                          }
                        >
                          <Image
                            src={card.logoPath}
                            alt=""
                            width={64}
                            height={64}
                            className="max-h-[85%] max-w-[85%] object-contain"
                            unoptimized={isRemote(card.logoPath)}
                          />
                        </div>
                        <div>
                          <h1 className="font-semibold text-3xl">
                            {card.title}
                          </h1>
                          <p className="my-5 text-white-50">
                            🗓️&nbsp;{card.date}
                          </p>

                          <p className="text-[#839CB5] italic">
                            {t.experience.responsibilities}
                          </p>
                          <ul className="list-disc ms-5 mt-5 flex flex-col gap-5 text-white-50">
                            {card.responsibilities.map((responsibility) => (
                              <li key={responsibility} className="text-lg">
                                {responsibility}
                              </li>
                            ))}
                          </ul>
                          {card.projectUrl ? (
                            <a
                              href={card.projectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-5 inline-block break-all text-lg font-bold text-white underline underline-offset-4 hover:text-white-50"
                            >
                              {card.projectUrl}
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Experience;
