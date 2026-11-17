# youcef-chehboub

Portfolio for Youcef Chehboub, AI & automation engineer.

Live: https://youcef-chehboub.vercel.app

## Stack

React 19, Vite, Astryx components, a custom `noir` theme, server-side render to static HTML, hydration on the client. Deployed on Vercel from this repository.

## Structure

- `src/App.tsx` — home page content: work index, experience, skills.
- `src/CasePage.tsx` — case studies at `/work/sentio/`, `/work/agent-foundry/`, `/work/tradebot/`.
- `src/Root.tsx` — path router shared by the server render and the client.
- `scripts/prerender.mjs` — renders every route to `dist/<route>/index.html` and writes the sitemap.
- `src/themes/noir` — the theme tokens and CSS.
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

`.github/workflows/ci.yml` runs install, build, Playwright with axe, and Lighthouse on every pull request and on pushes to `portfolio` and `main`.

Budget: performance >= 0.85 mobile, accessibility / best-practices / SEO at 1.00. The build fails when a route drops below budget or violates a WCAG 2.2 AA rule.

## Numbers on the site

Each metric points at a source:

- 41 skills, 3 agents, 20 gates — `youcisla/Agent-Foundry`, parsed from `scripts/check.py`.
- 1,074 positions, 38.64% win rate, -0.4868R — `youcisla/TradeBot/state/measurement.json`.
- 13,425 Gold observations — the DataLake Météo dashboard.
- 7.8 GB parquet — `youcisla/DataLakeNYCtaxi`.

The larger 3,271-position aggregate quoted in the TradeBot README is not committed as a raw log, so the site uses the reproducible run instead.
