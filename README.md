# youcef-chehboub

Portfolio for Youcef Chehboub, AI & automation engineer.

Live: https://youcef-chehboub.vercel.app

## Stack

React 19, Vite, and the Apple design system implemented in `src/apple.css`: light/dark tiles, Action Blue, SF-style type, pill CTAs. Server-side render to static HTML, hydration on the client, deployed on Vercel from this repository.

## Structure

- `src/App.tsx` — home page content: work index, experience, skills.
- `src/CasePage.tsx` — case studies at `/work/sentio/`, `/work/agent-foundry/`, `/work/tradebot/`.
- `src/Root.tsx` — path router, analytics and Speed Insights.
- `src/apple.css` — the design system tokens and components.
- `src/data/claims.json` — every metric shown on the site.
- `scripts/prerender.mjs` — renders every route to `dist/<route>/index.html` and writes the sitemap.
- `tests/e2e` — Playwright smoke and axe checks for every route.

## Commands

```
npm ci --legacy-peer-deps
npm run dev        # local server
npm run build      # client build + SSR build + prerender
npm run preview    # serve dist
npm run test:e2e   # Playwright + axe on all routes
npm run lighthouse # Lighthouse budgets on dist
```

## CI

`.github/workflows/ci.yml` runs claims regeneration and verification, strict TypeScript, build, Playwright with axe plus link/CV/prerender-parity checks, lychee link checking, and Lighthouse on every pull request and on pushes to `portfolio` and `main`. `.github/workflows/monthly.yml` reruns the claims and link checks monthly and opens an issue on drift.

Budget: performance >= 0.85 mobile, accessibility / best-practices / SEO at 1.00. The build fails when a route drops below budget or violates a WCAG 2.2 AA rule.

## Claims ledger

Every number rendered by the site comes from `src/data/claims.json`. Each metric carries `value`, `unit`, `source`, `method`, `measured_at`, `max_age_days` and `status`.

```
npm run claims:regen   # refetch artifacts from youcisla/Agent-Foundry and youcisla/TradeBot
npm run claims:verify  # fail on missing source, stale date, or displayed != regenerated
```

`claims:regen` reads the Agent Foundry README badges, counts the gates in `scripts/check.py`, parses `evals/routing/baseline.json`, and reads `TradeBot/state/measurement.json`. CI runs both commands before the build and fails the PR on any drift.

Statuses: `verified` (regenerated in CI), `verified_live` (live dashboard), `unverified_raw` (README claim with no committed log), `unverified_private` (private stack). Unverified metrics stay on the page only with their method recorded.
