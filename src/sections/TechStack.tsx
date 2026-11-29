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

const TechStack = () => {
  const { t, locale } = useLocale();
  const published = useQuery(api.skills.listPublishedSkills);

  const items =
    published === undefined
      ? t.techStackImgs
      : published.map((skill) => ({
          name: skill.name[locale] || skill.name.en,
          imgPath: skill.resolvedImageUrl ?? "/images/logos/react.png",
          level: skill.level,
        }));

  useGSAP(
    () => {
      gsap.fromTo(
        ".tech-card",
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power2.inOut",
          stagger: 0.2,
          scrollTrigger: {
            trigger: "#skills",
            start: "top center",
          },
        },
      );
    },
    { dependencies: [items.map((item) => item.name).join("|")] },
  );

  return (
    <div id="skills" className="flex-center section-padding">
      <div className="w-full h-full md:px-10 px-5">
        <TitleHeader title={t.techStack.title} sub={t.techStack.sub} />
        <div className="tech-grid">
          {items.map((techStackIcon, index) => (
            <div
              key={`${techStackIcon.name}-${index}`}
              className="card-border tech-card overflow-hidden group xl:rounded-full rounded-lg"
            >
              <div className="tech-card-animated-bg" />
              <div className="tech-card-content">
                <div className="tech-icon-wrapper">
                  <Image
                    src={techStackIcon.imgPath}
                    alt={techStackIcon.name}
                    width={120}
                    height={120}
                    className="object-contain"
                    unoptimized={techStackIcon.imgPath.startsWith("http")}
                  />
                </div>
                <div className="padding-x w-full">
                  <p>{techStackIcon.name}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TechStack;
