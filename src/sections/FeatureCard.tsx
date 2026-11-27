"use client";

import Image from "next/image";
import { useQuery } from "convex/react";

import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";

const FeatureCards = () => {
  const { t, locale } = useLocale();
  const published = useQuery(api.skills.listPublishedAbilities);

  const items =
    published === undefined
      ? t.abilities
      : published.map((ability) => ({
          imgPath: ability.resolvedImageUrl ?? "/images/seo.png",
          title: ability.title[locale] || ability.title.en,
          desc: ability.description[locale] || ability.description.en,
        }));

  return (
    <div className="w-full padding-x-lg">
      <div className="mx-auto grid-3-cols">
        {items.map(({ imgPath, title, desc }) => (
          <div
            key={title}
            className="card-border rounded-xl p-8 flex flex-col gap-4"
          >
            <div className="size-14 flex items-center justify-center rounded-full">
              <Image
                src={imgPath}
                alt={title}
                width={56}
                height={56}
                className="size-14 object-contain"
                unoptimized={imgPath.startsWith("http")}
              />
            </div>
            <h3 className="text-white text-2xl font-semibold mt-2">{title}</h3>
            <p className="text-white-50 text-lg">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureCards;
