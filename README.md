# Refinement Floor — Digital Marketing Portfolio

Interactive 3D office cubicle and digital marketing portfolio for **Zahra Qorbany** (Digital Marketing Manager, Brand Strategist & Head of Marketing), inspired by the visual world of *Severance*.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, and **Lenis**.

## Highlights

- **Procedural 3D Cubicle (Three.js):** Four-desk pinwheel office with baked shadows, live wall clock, procedural carpet/fabric bump maps, PMREM softbox reflections, and animated CRT screens.
- **Scroll-to-Desk Journey:** Smooth camera transition from an isometric overview down into the CRT monitor, paired with an interactive floating-numbers mini-game.
- **Executive Marketing Portfolio:** Focused on full-funnel strategy, brand positioning, 360° campaigns, media planning, 3 leadership scopes (`Digital Marketing Manager`, `Brand Manager`, `Head of Marketing`), and a filterable 10-document deliverable playbook (`DOC-01`–`DOC-10`).
- **Performance First:** Delta-time normalized loops, visibility-change pausing, cached scroll offsets, auto-idling hero particle canvas, and full WebGL resource disposal for React Strict Mode.

## Stack

- **Framework:** Next.js 16 (App Router + Turbopack)
- **UI:** React 19, TypeScript 5.8, Tailwind CSS v4 (`@theme` tokens), Lucide Icons
- **3D & Motion:** Three.js (`SRGBColorSpace` + physical lighting), Lenis Smooth Scroll
- **CI:** GitHub Actions (`typecheck` + `lint` + `build`)

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build & Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Deploying

Push to GitHub and import the repository in [Vercel](https://vercel.com) — Next.js 16 is detected automatically with zero extra config.
