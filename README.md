# Edge Swiss

South African skill-based prize competition platform. Next.js 15 (App Router) + TypeScript strict + Tailwind v4 + Raster design system.

## Quick start

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

Open http://localhost:3000 — the design system gallery is at `/design`.

## Docs

- `docs/BUILD_SPEC.md` — the full build specification
- `docs/DECISIONS.md` — decisions log
- `docs/raster-*.md` — Raster design system reference (tokens, layouts, components)

## Scripts

| Command | Does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm build` | Production build |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest |
