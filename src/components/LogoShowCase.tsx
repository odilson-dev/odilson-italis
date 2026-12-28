"use client";

import Image from "next/image";
import { useQuery } from "convex/react";

import { api } from "../../convex/_generated/api";

const LogoShowcase = () => {
  const showcase = useQuery(api.showcaseLogos.listPublished);
  const experiences = useQuery(api.experiences.listPublished);

  const logos =
    showcase === undefined
      ? []
      : showcase.configured
        ? showcase.logos.flatMap((item) => {
            if (!item.resolvedImageUrl) return [];
            return [
              {
                id: item.slug,
                name: item.name,
                imgPath: item.resolvedImageUrl,
              },
            ];
          })
        : (experiences ?? []).flatMap((item) => {
            if (!item.resolvedLogoUrl) return [];
            return [
              {
                id: item.slug,
                name: item.title.en || item.slug,
                imgPath: item.resolvedLogoUrl,
              },
            ];
          });

  if (
    showcase === undefined ||
    (!showcase.configured && experiences === undefined)
  ) {
    return null;
  }

  if (logos.length === 0) return null;

  const showColors = showcase.showColors;
  const logoClassName = showColors
    ? "max-h-16 w-auto object-contain"
    : "max-h-16 w-auto object-contain grayscale brightness-150";

  const copies = Math.max(2, Math.ceil(10 / logos.length));
  const half = Array.from({ length: copies }, (_, copy) =>
    logos.map((logo) => ({ ...logo, key: `${logo.id}-${copy}` })),
  ).flat();
  const track = [
    ...half,
    ...half.map((logo) => ({ ...logo, key: `${logo.key}-loop` })),
  ];

  return (
    <div className="md:my-20 my-10 relative">
      <div className="gradient-edge" />
      <div className="gradient-edge" />

      <div className="marquee h-52">
        <div className="marquee-box md:gap-12 gap-5">
          {track.map((logo) => (
            <div key={logo.key} className="flex-none flex-center marquee-item">
              <Image
                src={logo.imgPath}
                alt={logo.name}
                width={160}
                height={80}
                className={logoClassName}
                unoptimized={
                  logo.imgPath.startsWith("http") ||
                  logo.imgPath.endsWith(".svg")
                }
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LogoShowcase;
