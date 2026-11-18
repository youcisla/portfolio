# Youcef Chehboub — portfolio

Live site: https://youcef-chehboub.vercel.app

This site is for hiring managers and engineers evaluating Youcef Chehboub for AI, automation or platform engineering roles in France and the EU. It answers one question: does he ship systems whose results can be checked?

Contact: chehbouby@gmail.com · [GitHub](https://github.com/youcisla) · [LinkedIn](https://linkedin.com/in/youcisla) · [CV (PDF)](https://youcef-chehboub.vercel.app/youcef-chehboub-cv.pdf)

## In thirty seconds

AI engineer, full-stack developer and automation engineer. Enterprise platform engineering at INSEAD, plus agent products, content automations and data pipelines. Every number on the site is published with its source, method and measurement date; the build fails when a number cannot be traced. One project is shown as a negative result on purpose.

## Start with these three

- [Agent Foundry](https://youcef-chehboub.vercel.app/work/agent-foundry/) — open-source runtime for coding agents: original skills, agent roles and verification gates, with a routing evaluation split into dev and holdout.
- [TradeBot](https://youcef-chehboub.vercel.app/work/tradebot/) — the negative result. A trading system measured against a committed artifact until it disproved itself: negative in every fold.
- [Sentio](https://youcef-chehboub.vercel.app/work/sentio/) — multi-agent product where neither participant's raw notes cross the boundary.

## Build and verify

Commands, prerequisites and contribution rules live in [AGENTS.md](AGENTS.md). Node 22, a Chromium install for Playwright and Chrome for Lighthouse are required; `claims:regen` needs network access to `raw.githubusercontent.com`.

```bash
npm ci --legacy-peer-deps
npm run typecheck && npm run build
npm run test:e2e
npm run lighthouse
```

## Claims ledger

`src/data/claims.json` is the only source of every metric rendered by the site. Each record carries `value`, `unit`, `source`, `method`, `measured_at`, optional `max_age_days` (default 180) and `status`.

```bash
npm run claims:regen   # refresh src/data/claims.generated.json from the source repositories
npm run claims:verify  # compare the committed ledger against the generated snapshot
```

`claims:regen` reads the Agent Foundry README badges and `scripts/check.py` gates, parses `evals/routing/baseline.json` including its dev and holdout splits, reads `TradeBot/state/measurement.json`, and reads the `DataLakeNYCtaxi` README. Regenerate before verifying: `claims:verify` compares against the generated snapshot and a missing snapshot fails every `verified` metric.

Statuses: `verified` (regenerated from a committed artifact), `verified_live` (read from a live dashboard), `unverified_raw` (README claim with no committed log), `unverified_private` (private stack), `unverified_internal` (internal system, no public artifact). Unverified metrics stay only with their method recorded and are labelled as self-reported on the page.

## Stack and contributions data

`src/data/stack.json` and `src/data/contributions.json` are snapshots, not hand-typed lists. One script, `npm run sync:github`, rebuilds both: contribution history from the account creation date through today, one GraphQL window per year; language bytes, manifests and workflow files for every owned repository; per-year language bytes attributed to repository creation year, marked as an approximation. The daily `sync-github` workflow runs the same script, commits when `src/data` changes and links itself from the page. `npm run sync:check` is the dry run and exits 1 on drift; `npm run sync:selftest` proves the comparison detects a mutation. `npm run data:verify` checks schema, year coverage, totals against day sums and a 48-hour staleness bound. The N8N workflow count stays labelled `unverified_private`.

## Motion

No horizontal scroll surfaces: the stack is a wrapping list and the calendar is a year selector with one full-width year grid. The document never exceeds the viewport at 320, 768 or 1440 px, nor at 200% zoom, and the E2E suite asserts it.

Animations, each with an ID and an assertion: `hero-intro`, `scroll-reveal` (CSS `animation-timeline: view()` with an IntersectionObserver fallback), `stagger` on stack rows, `count-up`, `hover-lift`, `route-fade`, `particle-field` (a 70-particle canvas in the hero, no dependency), `typewriter` (role line, duplicated full text for assistive tech), and pointer `tilt` on product images. Durations are 150/250/400/700 ms, defined once in `src/apple.css`; one `prefers-reduced-motion` block disables every animation, and the E2E suite asserts the reduced-motion path.

## CI

`.github/workflows/ci.yml` runs on pull requests and on pushes to `portfolio` and `main`: claims verification against the committed snapshot, strict TypeScript, build and prerender, Playwright with axe at WCAG 2.2 AA, link checking with lychee, and Lighthouse budgets. Failures appear in CI; `npm run build` itself runs no browser checks.

Budget in `lighthouserc.json`: performance ≥ 0.85, accessibility 1.00, best practices 0.90, SEO 1.00. `.github/workflows/monthly.yml` regenerates the ledger, runs the GitHub sync, re-verifies, rebuilds, re-checks links and opens an issue on any failure. Both scheduled workflows need a `PROFILE_TOKEN` secret with the `read:user` scope; their sync steps are skipped without it, and `data:verify` then fails the 48-hour freshness gate.

## Deployment

Vercel project `youcef-chehboub`, deployed from `github.com/youcisla/portfolio` through the Git integration. The production branch is `portfolio`; a push to it builds and promotes automatically. There is no `vercel.json`: the build command and output directory are the Vite defaults.

## Structure

- `src/App.tsx` — home page; `src/CasePage.tsx` — case studies at `/work/sentio/`, `/work/agent-foundry/`, `/work/tradebot/`.
- `src/data/projects.ts` — project records shared by the home page and the case studies; `src/data/site.ts` — contact details, ledger access, formatting.
- `src/Root.tsx` — path routing, analytics and Speed Insights; `src/apple.css` — the Apple design system.
- `src/data/claims.json` — the claims ledger; `scripts/regenerate-claims.mjs`, `scripts/verify-claims.mjs` — its checks.
- `src/motion.tsx` — one reveal primitive, one count-up primitive; motion tokens live in `src/apple.css`.
- `src/ContributionCalendar.tsx` — year-selector calendar rendered from `src/data/contributions.json`; `src/ParticleField.tsx`, `src/Typewriter.tsx`, `src/TiltImage.tsx` — the three reference effects, no library.
- `src/data/stack.json` — languages and tools measured from GitHub by `scripts/stack-survey.mjs`; `src/data/contributions.json` — trailing twelve months from the GitHub GraphQL API.
- `scripts/routes.mjs` — the route manifest, used by prerendering and the E2E suite; `lighthouserc.json` repeats the URLs because LHCI cannot import them.
- `scripts/prerender.mjs` — prerenders every route to static HTML and writes the sitemap.
- `public/youcef-chehboub-cv.pdf` — the CV linked from the site and checked by the E2E suite.

## Design and limits

React 19, Vite and prerendered static HTML on Vercel. The layout follows the Apple design system: a 44px global navigation bar, alternating full-bleed tiles, one accent blue, a single product shadow. Motion respects `prefers-reduced-motion`.

The case studies state their limits, including one number that is quoted from a README and cannot be reproduced from a committed artifact today.
