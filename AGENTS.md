# AGENTS.md

Portfolio for Youcef Chehboub, built to the Apple design system in `src/apple.css`.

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
```

## Rules

- Every number shown on the site comes from `src/data/claims.json`. Never type a metric into a component. Update the ledger and run `claims:regen` + `claims:verify`.
- A claim with no artifact gets `status: unverified_*` and its method recorded.
- Keep CI green: claims, typecheck, build, Playwright/axe, lychee, Lighthouse.
- Content lives in `src/App.tsx` (home), `src/CasePage.tsx` (case studies), `src/Root.tsx` (routing, analytics). Prerendering is `scripts/prerender.mjs`.
- Do not add a dependency for something CSS or the platform already does.
- Respect `prefers-reduced-motion`; keep WCAG 2.2 AA at zero axe violations.
