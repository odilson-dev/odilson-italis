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

```bash
pnpm dev
```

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
