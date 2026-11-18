# AGENTS.md

Portfolio for Youcef Chehboub, built to the Apple design system in `src/apple.css`.

## Prerequisites

Node 22. `npx playwright install --with-deps chromium` before `test:e2e`; Chrome before `lighthouse`. `claims:regen` needs network access to `raw.githubusercontent.com`. Regenerate before verifying: `claims:verify` compares the committed ledger against `src/data/claims.generated.json`.

## Commands

```
npm ci --legacy-peer-deps
npm run dev
npm run typecheck
npm run build        # client + SSR + prerender every route
npm run test:e2e     # Playwright: smoke, axe, links, CV, JS-off parity
npm run lighthouse   # LHCI budgets on dist
npm run claims:regen
npm run claims:verify
npm run sync:github
npm run sync:check
npm run sync:selftest
npm run data:verify
```

## Rules

- Every number shown on the site comes from `src/data/claims.json`. Never type a metric into a component. Update the ledger and run `claims:regen` + `claims:verify`.
- A claim with no artifact gets `status: unverified_*` and its method recorded.
- Keep CI green: claims, data, typecheck, build, Playwright/axe, lychee, Lighthouse.
- Stack and contributions render from `src/data/stack.json` and `src/data/contributions.json` only. Regenerate with `sync:github`, prove drift detection with `sync:selftest`, then `data:verify` (48-hour staleness bound on `synced_at`).
- Animation goes through `src/motion.tsx` and the motion tokens in `src/apple.css`; no animation dependency, no per-component reduced-motion opt-out.
- No horizontal scroll: `tests/e2e/overflow.spec.ts` fails when the document is wider than the viewport at 320/768/1440 px or at 200% zoom. Add content that wraps, never a sideways track.
- Content lives in `src/App.tsx` (home), `src/CasePage.tsx` (case studies), `src/Root.tsx` (routing, analytics). Project records are shared from `src/data/projects.ts`; contact details and ledger access from `src/data/site.ts`. Routes come from `scripts/routes.mjs` (prerender and E2E); `lighthouserc.json` repeats them because LHCI cannot import a module.
- Do not add a dependency for something CSS or the platform already does.
- Respect `prefers-reduced-motion`; keep WCAG 2.2 AA at zero axe violations.
