# Odilson Italis - Portfolio

A modern, high-performance 3D portfolio built with **Next.js**, **React Three Fiber**, and **GSAP**. Deployed to **Cloudflare Workers** via OpenNext.

## Features

- 3D interactive hero with React Three Fiber and Drei
- Smooth scroll animations with GSAP ScrollTrigger
- Responsive UI with Tailwind CSS 4
- English / French client-side locale toggle
- Contact form via EmailJS
- Image optimization with `next/image` (Cloudflare Images binding in production)

## Tech Stack

- Next.js (App Router), React 19, TypeScript
- Tailwind CSS 4
- Three.js, @react-three/fiber, @react-three/drei
- GSAP
- @opennextjs/cloudflare + Wrangler

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm

### Installation

```bash
pnpm install
cp .env.example .env.local
```

Fill in EmailJS and site URL values in `.env.local`.

### Development

Start Next.js and Convex together:

```bash
pnpm dev
```

Or run them separately:

```bash
pnpm dev:frontend
pnpm dev:backend
```

### Admin dashboard

Auth uses **username + password** via Convex Auth (no email verification for now).

1. Open `/admin/login`. If the database has no admin yet, signup is shown automatically.
2. Create the account, then you are signed in immediately.
3. After that, only login is available.

Only one admin user can exist.

#### Projects CMS (Wave 1)

1. Open `/admin/projects`.
2. If the list is empty, click **Importer les projets actuels** once (seeds the 3 current portfolio projects).
3. Create, edit, reorder, publish/unpublish, or delete projects.
4. Upload a new cover image when editing (Convex File Storage). Until you upload, seeded projects keep their `/images/...` paths.
5. The public Work section reads published projects from Convex (EN/FR via the site locale toggle).

#### Experience CMS (Wave 2)

1. Open `/admin/experience`.
2. If empty, click **Importer les experiences actuelles** once.
3. Create, edit, reorder, publish/unpublish, or delete entries (card image + logo uploads supported).
4. The public Experience section reads published entries from Convex.

#### Testimonials CMS (Wave 3)

1. Open `/admin/testimonials`.
2. If empty, click **Importer les temoignages actuels** once.
3. Create, edit, reorder, publish/unpublish, or delete entries (photo upload supported).
4. The public Testimonials marquee reads published entries from Convex.

#### Editorial CMS (Wave 4: Hero / About / Counters)

1. Open `/admin/about`.
2. If empty, click **Importer le contenu actuel** once.
3. Edit hero copy, rotating words, about text/photo, and counter metrics.
4. Public Hero, About, and counters read from Convex (with locale fallback to static i18n until seeded).

#### Certifications CMS (Wave 5)

1. Open `/admin/certifications`.
2. If empty, click **Importer les certifications actuelles** once.
3. Create, edit, reorder, publish/unpublish, or delete entries (image upload supported).
4. The public Certifications section reads published entries from Convex.

#### Skills CMS (Wave 6)

1. Open `/admin/skills`.
2. If empty, click **Importer le contenu actuel** once (skills + feature-card abilities).
3. Manage the tech-stack grid and the three ability cards (EN/FR, image upload, order, publish).
4. Public Skills and Feature cards read from Convex.

#### Gallery CMS (Wave 7)

1. Open `/admin/community`.
2. If empty, click **Importer le contenu actuel** once.
3. Manage gallery photos and GitHub username/URL.
4. Public **Galerie** (`#gallery`) shows a React.dev-style marquee; **GitHub** (`#github`) is a separate section.

#### Settings CMS (Wave 8)

1. Open `/admin/settings`.
2. If empty, click **Importer les parametres actuels** once.
3. Edit display/legal name, bilingual role, resume URL, contact email/name, profile + contact images, and social links.
4. NavBar, Footer, and Contact read identity/socials/contact destinations from Convex.

### Production build

```bash
pnpm build
pnpm start
```

### Cloudflare

Preview the Workers runtime locally:

```bash
pnpm preview
```

Deploy:

```bash
pnpm deploy
```

## Project Structure

```text
src/
├── app/            # Next.js App Router (layout, page, globals)
├── components/     # Shared UI and 3D models
├── constants/      # Static data
├── i18n/           # EN/FR translations and LocaleContext
└── sections/       # Page sections
public/             # Static images and GLB models
```

## Contact

- GitHub: [@odilson-dev](https://github.com/odilson-dev)
- LinkedIn: [odilson-dev](https://linkedin.com/in/odilson-dev)
- Twitter: [@odilsonDev](https://twitter.com/odilsonDev)
