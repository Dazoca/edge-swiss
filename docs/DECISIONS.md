# Decisions

_Newest last. Each entry: what was decided, why, and what it would take to reverse._

## D001 — App framework: Next.js 15 App Router + TypeScript strict

Chosen because the platform needs server-side logic that a static SPA cannot host: PayFast ITN webhooks, the atomic entry-lock transaction, cron jobs for closing competitions and member draws, and server actions for picks. All logic stays in route handlers and server actions so an Expo app can reuse the same API later.

## D002 — Repo: `Dazoca/edge-swiss`, public, local at `/Users/GARCIA/Projects/edge-swiss`

`Dazoca/Edge` already exists and hosts a different project (Vite + Supabase frontend, Figma Make origin); it is left untouched. The new repository is separate.

## D003 — Styling: Tailwind CSS v4 with Raster tokens as CSS variables

Raster `tokens.css` is imported as-is into `src/app/globals.css` and mapped into Tailwind's theme via `@theme inline`. No component library, no border radius, no shadows per the design system.

## D004 — Fonts self-hosted

The eight woff2 files from the Raster pack are committed to `public/fonts` and declared with `@font-face`. No external font CDN.

## D005 — Brand name is configuration

`NEXT_PUBLIC_BRAND_NAME` defaults to "Edge Swiss". No hard-coded brand strings in components.
