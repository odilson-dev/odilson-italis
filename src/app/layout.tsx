import type { Metadata } from "next";
import { Suspense } from "react";
import Providers from "@/components/Providers";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://odilsonitalis.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Odilson Italis | Full Stack Developer & Mobile App Specialist",
  description:
    "Full Stack Developer specializing in React, Next.js, Node.js, and React Native. Building exceptional web and mobile applications that turn visitors into customers.",
  keywords: [
    "full stack developer",
    "react developer",
    "next.js developer",
    "react native",
    "mobile app development",
    "web development",
    "frontend developer",
    "backend developer",
    "odilson italis",
    "javascript developer",
    "typescript developer",
  ],
  authors: [{ name: "Odilson Italis" }],
  alternates: {
    canonical: "/",
  },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "Odilson Italis | Full Stack Developer & Mobile App Specialist",
    description:
      "Full Stack Developer specializing in React, Next.js, Node.js, and React Native. Building exceptional web and mobile applications that turn visitors into customers.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
      },
    ],
    siteName: "Odilson Italis Portfolio",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Odilson Italis | Full Stack Developer & Mobile App Specialist",
    description:
      "Full Stack Developer specializing in React, Next.js, Node.js, and React Native. Building exceptional web and mobile applications.",
    images: ["/images/og-image.jpg"],
    creator: "@odilsonDev",
    site: "@odilsonDev",
  },
  icons: {
    icon: "/images/profile.png",
  },
  other: {
    "theme-color": "#000000",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Odilson Italis",
  url: siteUrl,
  image: `${siteUrl}/images/profile.png`,
  sameAs: [
    "https://github.com/odilson-dev",
    "https://twitter.com/odilsonDev",
    "https://linkedin.com/in/odilson-dev",
  ],
  jobTitle: "Full Stack Developer",
  worksFor: {
    "@type": "Organization",
    name: "CreaticsHub",
  },
  description:
    "Full Stack Developer specializing in React, Next.js, Node.js, and React Native. Building exceptional web and mobile applications that turn visitors into customers.",
  knowsAbout: [
    "React",
    "Next.js",
    "Node.js",
    "React Native",
    "TypeScript",
    "JavaScript",
    "Three.js",
    "GSAP",
    "TailwindCSS",
    "Web Development",
    "Mobile Development",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <Suspense>
          <ConvexAuthNextjsServerProvider>
            <Providers>{children}</Providers>
          </ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}
