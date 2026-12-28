"use client";

import { useQuery } from "convex/react";
import { Download, Menu, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { api } from "../../convex/_generated/api";
import { useLocale } from "../i18n/LocaleContext";
import LanguageToggle from "./LanguageToggle";

const CLOSE_MS = 640;

function itemDelay(index: number) {
  return 240 + index * 65;
}

type MenuPhase = "closed" | "pre" | "open" | "closing";

const NavBar = () => {
  const { t, locale } = useLocale();
  const settings = useQuery(api.settings.get);
  const [scrolled, setScrolled] = useState(false);
  const [phase, setPhase] = useState<MenuPhase>("closed");
  const [barBottom, setBarBottom] = useState(72);
  const [canPortal, setCanPortal] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const enterFrames = useRef<number[]>([]);
  const closeTimer = useRef<number | null>(null);
  const closeRef = useRef<() => void>(() => {});

  const expanded = phase === "pre" || phase === "open";
  const motionState = phase === "closing" ? "closed" : phase;

  const displayName = settings?.displayName ?? "Odilson Italis";
  const role = settings
    ? settings.role[locale] || settings.role.en
    : t.nav.role;
  const profileImage =
    settings?.resolvedProfileImageUrl ?? "/images/profile.png";
  const resumeUrl =
    settings?.resumeUrl ??
    "https://rxresu.me/odilson-dev/odilson-italis-resume";

  useEffect(() => {
    const frame = requestAnimationFrame(() => setCanPortal(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useLayoutEffect(() => {
    const node = headerRef.current;
    if (!node) return;

    const measure = () => {
      const next = Math.round(node.getBoundingClientRect().bottom);
      setBarBottom((prev) => (prev === next ? prev : next));
    };

    measure();
    window.addEventListener("resize", measure);

    return () => window.removeEventListener("resize", measure);
  }, [phase]);

  useEffect(() => {
    if (!expanded) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (media.matches) closeRef.current();
    };

    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    return () => {
      for (const frame of enterFrames.current) cancelAnimationFrame(frame);
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const cancelMotion = () => {
    for (const frame of enterFrames.current) cancelAnimationFrame(frame);
    enterFrames.current = [];
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const playEnter = () => {
    cancelMotion();
    setPhase("pre");
    const outer = requestAnimationFrame(() => {
      const inner = requestAnimationFrame(() => {
        setPhase((current) => (current === "pre" ? "open" : current));
      });
      enterFrames.current.push(inner);
    });
    enterFrames.current.push(outer);
  };

  const openMenu = () => {
    const node = headerRef.current;
    if (node) {
      const next = Math.round(node.getBoundingClientRect().bottom);
      setBarBottom((prev) => (prev === next ? prev : next));
    }
    playEnter();
  };

  const closeMenu = () => {
    cancelMotion();
    if (phase === "closed" || phase === "pre") {
      setPhase("closed");
      return;
    }
    setPhase("closing");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    closeTimer.current = window.setTimeout(
      () => {
        setPhase("closed");
        closeTimer.current = null;
      },
      reduced ? 0 : CLOSE_MS,
    );
  };

  useEffect(() => {
    closeRef.current = closeMenu;
  });

  const menu =
    phase !== "closed" && canPortal
      ? createPortal(
          <div
            className="mobile-menu lg:hidden"
            id="mobile-menu"
            data-state={motionState}
            aria-hidden={motionState === "open" ? undefined : true}
            inert={motionState === "open" ? undefined : true}
            style={{ paddingTop: barBottom + 16 }}
          >
            <nav aria-label="Mobile">
              <ul>
                {t.navLinks.map(({ link, name }, index) => (
                  <li
                    key={link}
                    className="menu-item"
                    style={{ animationDelay: `${itemDelay(index)}ms` }}
                  >
                    <a href={link} onClick={closeMenu}>
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mobile-menu-actions">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cta="nav_resume"
                className="menu-item flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-white/10"
                style={{ animationDelay: `${itemDelay(t.navLinks.length)}ms` }}
                onClick={closeMenu}
              >
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">{t.nav.resume}</span>
              </a>
              <a
                href="#contact"
                data-cta="nav_hire_me"
                className="menu-item flex w-full items-center justify-center rounded-lg bg-white px-4 py-3 text-sm text-black transition-colors hover:bg-black-50 hover:text-white"
                style={{
                  animationDelay: `${itemDelay(t.navLinks.length + 1)}ms`,
                }}
                onClick={closeMenu}
              >
                {t.nav.hireMe}
              </a>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <header
      ref={headerRef}
      className={`navbar ${scrolled ? "scrolled" : "not-scrolled"}${
        phase !== "closed" ? " menu-open" : ""
      }`}
    >
      <div className="inner">
        <a
          href="#hero"
          className="logo flex items-center gap-2"
          onClick={closeMenu}
        >
          <Image
            src={profileImage}
            alt={displayName}
            width={40}
            height={40}
            className="w-9 h-9 xl:w-10 xl:h-10 rounded-full object-cover border border-white-50"
            unoptimized={profileImage.startsWith("http")}
          />
          <div className="flex flex-col min-w-0">
            <span className="text-sm xl:text-md font-semibold truncate">
              {displayName}
            </span>
            <span className="hidden xl:block text-xs text-gray-400">
              {role}
            </span>
          </div>
        </a>

        <nav className="desktop">
          <ul>
            {t.navLinks.map(({ link, name }) => (
              <li key={link} className="group">
                <a href={link}>
                  <span>{name}</span>
                  <span className="underline" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 xl:gap-4">
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="nav_resume"
            className="hidden lg:flex items-center gap-2 px-3 xl:px-4 py-2 rounded-lg border border-white/10 hover:bg-white/5 transition-colors duration-300"
            title={t.nav.resume}
          >
            <Download className="w-4 h-4" />
            <span className="hidden xl:inline text-sm font-medium">
              {t.nav.resume}
            </span>
          </a>

          <a
            href="#contact"
            data-cta="nav_hire_me"
            className="contact-btn group hidden sm:flex"
          >
            <div className="inner">
              <span>{t.nav.hireMe}</span>
            </div>
          </a>
          <LanguageToggle />

          <button
            type="button"
            className="lg:hidden cursor-pointer flex items-center justify-center p-2 rounded-lg border border-white/10 hover:bg-white/5 transition-colors"
            aria-label={expanded ? "Close menu" : "Open menu"}
            aria-expanded={expanded}
            aria-controls="mobile-menu"
            onClick={() => (expanded ? closeMenu() : openMenu())}
          >
            <div className="menu-toggle-icon  w-6 h-6 flex items-center justify-center">
              <Menu className={expanded ? "is-out" : "is-in"} />
              <X className={expanded ? "is-in" : "is-out"} />
            </div>
          </button>
        </div>
      </div>
      {menu}
    </header>
  );
};

export default NavBar;
