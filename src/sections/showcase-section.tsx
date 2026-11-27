"use client";

import Image from "next/image";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink, GitFork, Github, Star } from "lucide-react";
import { useRef, useState } from "react";
import TitleHeader from "../components/TitleHeader";
import { useLocale } from "../i18n/LocaleContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const AppShowcase = () => {
  const { t } = useLocale();
  const sectionRef = useRef(null);
  const featuredRef = useRef(null);
  const secondRef = useRef(null);
  const thirdRef = useRef(null);

  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  useGSAP(() => {
    gsap.fromTo(
      sectionRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 1.5 },
    );

    const cards = [featuredRef.current, secondRef.current, thirdRef.current];

    cards.forEach((card, index) => {
      gsap.fromTo(
        card,
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          delay: 0.3 * (index + 1),
          scrollTrigger: {
            trigger: card,
            start: "top bottom-=100",
          },
        },
      );
    });
  }, []);

  const handleProjectClick = (projectId: string) => {
    setSelectedProject(selectedProject === projectId ? null : projectId);
  };

  const renderProjectButtons = (projectId: string) => {
    const project = t.projects.find((p) => p.id === projectId);
    if (!project || selectedProject !== projectId) return null;

    return (
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm rounded-xl flex items-center justify-center gap-4 z-10 animate-fadeIn">
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 transition-all duration-300 transform hover:scale-105"
          onClick={(e) => e.stopPropagation()}
        >
          <Github className="w-5 h-5" />
          {t.showcase.github}
        </a>
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-6 py-3 bg-zinc-800 text-white rounded-lg font-semibold hover:bg-zinc-700 transition-all duration-300 transform hover:scale-105"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-5 h-5" />
            {t.showcase.liveView}
          </a>
        ) : null}
      </div>
    );
  };

  const renderStack = (stack: string[], className: string) => (
    <p className={className}>{stack.join(", ")}</p>
  );

  const [first, second, third] = t.projects;

  return (
    <div id="work" ref={sectionRef} className="app-showcase">
      <div className="w-full">
        <TitleHeader title={t.showcase.title} sub={t.showcase.sub} />
        <div className="showcaselayout mt-12">
          <div ref={featuredRef} className="first-project-wrapper">
            <div
              className="image-wrapper relative cursor-pointer"
              onClick={() => handleProjectClick(first.id)}
            >
              <Image src={first.imgPath} alt={first.title} fill sizes="(max-width:1280px) 100vw, 60vw" className="object-cover rounded-xl" />
              {renderProjectButtons(first.id)}
            </div>
            <div className="text-content">
              <h2>{first.title}</h2>

              <p className="text-white-50 md:text-xl">{first.description}</p>
              {renderStack(first.stack, "text-sm text-white-50")}
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1 text-white-50 text-sm">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span>{first.stars}</span>
                </div>
                <div className="flex items-center gap-1 text-white-50 text-sm">
                  <GitFork className="w-4 h-4 text-blue-400" />
                  <span>{first.forks}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="project-list-wrapper overflow-hidden">
            <div
              className="project cursor-pointer"
              ref={secondRef}
              onClick={() => handleProjectClick(second.id)}
            >
              <div
                className="image-wrapper relative"
                style={{ backgroundColor: second.bgColor }}
              >
                <Image src={second.imgPath} alt={second.title} fill sizes="(max-width:1280px) 100vw, 40vw" className="object-contain rounded-xl" />
                {renderProjectButtons(second.id)}
              </div>
              <h2>{second.title}</h2>
              <p className="mt-2 text-sm text-white-50">{second.description}</p>
              {renderStack(second.stack, "mt-2 text-xs text-white-50")}
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center gap-1 text-white-50 text-xs">
                  <Star className="w-3 h-3 text-yellow-500" />
                  <span>{second.stars}</span>
                </div>
                <div className="flex items-center gap-1 text-white-50 text-xs">
                  <GitFork className="w-3 h-3 text-blue-400" />
                  <span>{second.forks}</span>
                </div>
              </div>
            </div>

            <div
              className="project cursor-pointer"
              ref={thirdRef}
              onClick={() => handleProjectClick(third.id)}
            >
              <div
                className="image-wrapper relative"
                style={{ backgroundColor: third.bgColor }}
              >
                <Image src={third.imgPath} alt={third.title} fill sizes="(max-width:1280px) 100vw, 40vw" className="object-contain rounded-xl" />
                {renderProjectButtons(third.id)}
              </div>
              <h2>{third.title}</h2>
              <p className="mt-2 text-sm text-white-50">{third.description}</p>
              {renderStack(third.stack, "mt-2 text-xs text-white-50")}
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center gap-1 text-white-50 text-xs">
                  <Star className="w-3 h-3 text-yellow-500" />
                  <span>{third.stars}</span>
                </div>
                <div className="flex items-center gap-1 text-white-50 text-xs">
                  <GitFork className="w-3 h-3 text-blue-400" />
                  <span>{third.forks}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppShowcase;
