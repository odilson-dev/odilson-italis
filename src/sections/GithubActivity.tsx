"use client";

import Image from "next/image";
import { useQuery } from "convex/react";
import TitleHeader from "../components/TitleHeader";
import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";

const GithubActivity = () => {
  const { t } = useLocale();
  const published = useQuery(api.community.getPublished);

  const githubUsername = published?.githubUsername ?? "odilson-dev";
  const githubUrl = published?.githubUrl ?? "https://github.com/odilson-dev";

  return (
    <section id="github" className="section-padding">
      <div className="container mx-auto px-5 md:px-20">
        <TitleHeader
          title={t.community.githubActivity}
          sub={t.community.githubContributions}
        />

        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-12 block"
        >
          <div className="card-border rounded-2xl bg-black-100/50 p-6 backdrop-blur-sm md:p-10">
            <div className="mb-6 flex items-center gap-2">
              <Image
                src="/images/code.svg"
                width={24}
                height={24}
                className="h-6 w-6"
                alt=""
                unoptimized
              />
              <span className="text-lg font-semibold">@{githubUsername}</span>
            </div>
            <div className="overflow-x-auto">
              <Image
                src={`https://ghchart.rshah.org/${githubUsername}`}
                alt={`${githubUsername} GitHub Contributions`}
                className="w-full min-w-[700px] opacity-80 invert transition-opacity duration-300 hover:opacity-100"
                width={800}
                height={120}
                unoptimized
              />
            </div>
            <p className="mt-4 text-center text-sm text-white-50">
              {t.community.githubContributions}
            </p>
          </div>
        </a>
      </div>
    </section>
  );
};

export default GithubActivity;
