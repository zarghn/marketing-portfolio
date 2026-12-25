# Refinement Floor

An interactive 3D office scene and digital marketing portfolio inspired by the visual world of *Severance*.

<!-- وقتی لینک Vercel آماده شد، این خط رو از حالت کامنت دربیار و لینکت رو بذار -->
<!-- **Live:** [your-domain.vercel.app](https://your-domain.vercel.app) -->

<!-- بعد از گرفتن یک اسکرین‌شات از صفحه اول، می‌تونی عکس رو اینجا بذاری -->
<!-- ![Preview](./public/preview.png) -->

## Overview

The experience opens on a procedural Three.js cubicle floor with an interactive number-sorting prompt. Scrolling or clicking the CRT monitor transitions the camera directly into my digital marketing portfolio—covering strategy, brand positioning, campaign architecture, leadership scopes, and a filterable 10-document deliverable playbook.

## Built With

- **Next.js 16** (App Router) & **React 19**
- **TypeScript** & **Tailwind CSS v4**
- **Three.js** (procedural geometry, baked shadows, custom canvas CRT & bump textures)
- **Lenis** (smooth scrolling inside the portfolio overlay)

## Architecture

- `src/lib/three/` — Scene controller, procedural cubicle builder, and canvas textures (isolated from React state with full GPU resource disposal).
- `src/components/stage/` — 3D stage HUD and GPU-projected floating digits layer.
- `src/components/portfolio/` — Particle canvas headline, scroll-driven story, horizontal proof track, filterable deliverables playbook, and career elevator.
- `src/data/marketing.ts` — Typed portfolio content and deliverable catalog.

## Local Setup

```bash
npm install
npm run dev
