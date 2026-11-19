# Visible motion pass

The previous scroll effect moved each project screenshot by only 12 pixels and completed early in the card's viewport journey. This pass extends the card's scroll-linked sequence through its full entry and exit, moves the frame by 60 pixels across six steps, and switches between two real views for projects with a public screen. It adds scroll-linked movement to individual content groups, a visible hero signal, faster bounded hero particles, and card beacons that pause offscreen or when the document is hidden. Reduced motion and JavaScript-off retain static, readable content.

## Source material

The second frame images are unmodified browser captures of the publicly accessible project pages, at 1280×720 and a lower scroll position. They were captured on 2026-11-19 from https://sentiio.vercel.app/, https://youcisla-agents.vercel.app/ and https://meteo-fr-dt.vercel.app/. Projects without public screenshots retain their truthful typographic covers. No simulated interface or invented result was added.

## Independent evidence

Playwright captured `visible-motion-early.png` and `visible-motion-late.png` at distinct scroll positions. In a local Chromium check, the first card changed from the first image at opacity 0 for the alternate frame to the second image at opacity 1, while its frame transform changed from translateY(38px) / scale(1.16) towards translateY(-22px) / scale(1.04). Automated tests check the frame swap, running and paused ambient effects, reduced-motion fallback, JS-off content and responsive layout.

## Verification results

- `npm run typecheck` — exit 0.
- `npm run build` — exit 0, four routes prerendered plus sitemap.
- `CI=1 npx playwright test` — 73 passed, 5 skipped (desktop-only hover/tilt and reduced-motion variants), exit 0.
- `npm run lighthouse` — exit 0 against all four routes, three runs each. Median home scores: performance 0.86, accessibility 1.00, best practices 0.96, SEO 1.00. Case routes: performance 0.90–0.92 median, accessibility 1.00, best practices 0.96, SEO 1.00. Budgets unchanged.
- Local 4× CPU-throttled hero sampling (1440×900, compositor particle change) is **mixed and not conclusive**: sequential runs recorded both 16.8 ms p95 (60 fps, 0–1 frames over 25 ms) and 33.3 ms p95 (30 fps) for the same local build; the deployed pre-change build measured 16.8 ms in the same harness. One isolation pass attributed the 30 fps result to the composited particle layer (`animation: none` on `.particles` restored 60 fps); a later pass showed 30 fps even with every animation disabled, so machine load contaminates the comparison. Treat the compositor change as performance-neutral-to-unproven locally until the deployed trace below and field data say otherwise.
- Mobile emulation could not observe the cross-document View Transition itself; support is asserted only through navigation outcomes, not through a recorded animation.

These tests demonstrate observable behavior; they do not substitute for real-device or independent human perception testing.
