"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useQuery } from "convex/react";

import Button from "../components/Button";
import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";

const HeroExperience = dynamic(
  () => import("../components/models/hero_models/HeroExperience"),
  { ssr: false },
);

const Hero = () => {
  const { t, locale } = useLocale();
  const hero = useQuery(api.editorial.getHero);
  const words = useQuery(api.editorial.listHeroWords);

  const copy = hero
    ? {
        shaping: hero.shaping[locale] || hero.shaping.en,
        intoRealProjects:
          hero.intoRealProjects[locale] || hero.intoRealProjects.en,
        thatDeliverResults:
          hero.thatDeliverResults[locale] || hero.thatDeliverResults.en,
        bio: hero.bio[locale] || hero.bio.en,
        cta: hero.cta[locale] || hero.cta.en,
      }
    : t.hero;

  const uniqueWords =
    words && words.length > 0
      ? words.map((word) => ({
          text: word.text[locale] || word.text.en,
          imgPath: word.resolvedImageUrl ?? "/images/ideas.svg",
        }))
      : t.words.slice(0, 4);

  // Duplicate for the CSS slide loop (same as the old wordCycle helper).
  const slideWords = [...uniqueWords, ...uniqueWords];

  useGSAP(() => {
    gsap.fromTo(
      ".hero-text h1",
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.2, duration: 1, ease: "power2.inOut" },
    );
  });

  return (
    <section id="hero" className="relative overflow-hidden">
      <div className="absolute top-0 left-0 z-10">
        <Image
          src="/images/bg.png"
          alt=""
          width={960}
          height={540}
          priority
          className="h-auto w-auto"
        />
      </div>

      <div className="hero-layout">
        <header className="flex flex-col justify-center md:w-full w-screen md:px-20 px-5">
          <div className="flex flex-col gap-7">
            <div className="hero-text">
              <h1>
                {copy.shaping}
                <span className="slide">
                  <span className="wrapper">
                    {slideWords.map((word, index) => (
                      <span
                        key={`${word.text}-${index}`}
                        className="flex items-center md:gap-3 gap-1 pb-2"
                      >
                        <Image
                          src={word.imgPath}
                          alt=""
                          width={48}
                          height={48}
                          className="xl:size-12 md:size-10 size-7 md:p-2 p-1 rounded-full bg-white-50"
                          unoptimized
                        />
                        <span>{word.text}</span>
                      </span>
                    ))}
                  </span>
                </span>
              </h1>
              <h1>{copy.intoRealProjects}</h1>
              <h1>{copy.thatDeliverResults}</h1>
            </div>
            <p className="text-white-50 md:text-xl relative z-10 pointer-events-none">
              {copy.bio}
            </p>

            <Button
              text={copy.cta}
              className="md:w-80 md:h-16 w-60 h-12"
              id="counter"
            />
          </div>
        </header>

        <figure>
          <div className="hero-3d-layout">
            <HeroExperience />
          </div>
        </figure>
      </div>
    </section>
  );
};

export default Hero;
