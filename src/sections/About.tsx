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
    about?.resolvedImageUrl ?? "/images/shooting-1.jpg";

  useGSAP(
    () => {
      gsap.from(".about-text", {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: "power2.inOut",
        stagger: 0.2,
        scrollTrigger: {
          trigger: "#about",
          start: "top 80%",
        },
      });

      gsap.from(".about-image", {
        opacity: 0,
        x: -50,
        duration: 1,
        ease: "power2.inOut",
        scrollTrigger: {
          trigger: "#about",
          start: "top 80%",
        },
      });
    },
    { dependencies: [paragraphs.join("|"), imageSrc] },
  );

  return (
    <section id="about" className="section-padding md:mt-20 mt-10">
      <div className="container mx-auto px-5 md:px-20">
        <TitleHeader title={title} sub={sub} />

        <div className="flex flex-col md:flex-row items-center justify-between gap-10 mt-16">
          <div className="w-full md:w-1/2 flex justify-center about-image">
            <div className="relative">
              <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent rounded-2xl z-10" />
              <Image
                src={imageSrc}
                alt="Odilson Profile"
                width={448}
                height={560}
                className="rounded-2xl shadow-lg w-full max-w-md object-cover border border-white/10"
                unoptimized={imageSrc.startsWith("http")}
              />
            </div>
          </div>

          <div className="w-full md:w-1/2 flex flex-col gap-6 text-white-50 text-lg leading-relaxed">
            {paragraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 24)}`} className="about-text">
                {paragraph}
                {index === communityParagraphIndex ? (
                  <>
                    {" "}
                    <a
                      href="#community"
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
