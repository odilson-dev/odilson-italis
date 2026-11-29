"use client";

import Image from "next/image";

import { ArrowUp } from "lucide-react";
import { useQuery } from "convex/react";
import { socialImgs } from "../constants";
import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";
import { getSocialIcon } from "../lib/socialIcons";

const Footer = () => {
  const { t } = useLocale();
  const settings = useQuery(api.settings.get);
  const socials = useQuery(api.settings.listSocials);

  const displayName = settings?.displayName ?? "Odilson Italis";
  const legalName = settings?.legalName ?? "Odilson W. Italis";
  const profileImage =
    settings?.resolvedProfileImageUrl ?? "/images/profile.png";

  const links =
    socials === undefined
      ? socialImgs.map((item) => ({
          key: item.name,
          label: item.name,
          url: item.url,
          Icon: item.icon,
        }))
      : socials.map((item) => ({
          key: item.key,
          label: item.label,
          url: item.url,
          Icon: getSocialIcon(item.key),
        }));

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer pt-11 border-t border-black-50 bg-linear-to-b from-transparent to-black-100/50">
      <div className="footer-container items-center">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <Image
              src={profileImage}
              alt={displayName}
              width={32}
              height={32}
              className="w-8 h-8 rounded-full object-cover border border-white-50/20"
              unoptimized={profileImage.startsWith("http")}
            />
            <span className="font-semibold text-white-50 tracking-tight">
              {displayName}
            </span>
          </div>
          <p className="text-xs text-white-50/50 text-center md:text-start">
            © {new Date().getFullYear()} {legalName}. {t.footer.rights}
          </p>
        </div>

        <div className="socials">
          {links.map((socialImg) => {
            const Icon = socialImg.Icon;
            return (
              <a
                key={socialImg.key}
                href={socialImg.url}
                target="_blank"
                rel="noopener noreferrer"
                className="icon group"
                aria-label={socialImg.label}
              >
                <Icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
              </a>
            );
          })}
        </div>

        <div className="flex items-center justify-center md:justify-end gap-6">
          <p className="text-sm text-white-50/60">
            {t.footer.madeWith}{" "}
            <span className="text-red-500 animate-pulse">❤️</span> by{" "}
            {displayName.split(" ")[0] ?? displayName}
          </p>
          <button
            onClick={scrollToTop}
            className="p-2.5 rounded-full border border-black-50 bg-black-100 hover:bg-black-50 transition-all duration-300 group cursor-pointer"
            aria-label={t.footer.backToTop}
          >
            <ArrowUp className="w-4 h-4 text-white-50 group-hover:text-white transition-colors" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
