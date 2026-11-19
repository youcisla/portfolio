# Visual redesign verification

The user requested a substantial visual redesign after the first motion pass. This pass replaces the monochrome terminal styling with a dark-ink, warm-paper and lime editorial system; reworks the hero, project hierarchy, secondary sections, contribution calendar and case studies; and adds coordinated headline, timeline, data and interaction motion. The existing bounded hero field and static/reduced-motion fallbacks remain in place.

The first screen still states all three roles and presents work and contact actions. Real project imagery and claims remain sourced from the existing project records and ledger. The two final browser captures are `redesign-desktop-final.png` and `redesign-mobile-final.png`.

Verification on the redesigned local build:

- `npm run typecheck`: exit 0.
- `npm run build`: exit 0; no animation dependency added. The client CSS is 27.94 kB (6.68 kB gzip) and JavaScript is 370.95 kB (95.86 kB gzip).
- `npm run test:e2e -- --workers=1`: exit 0; 67 passed, 5 skipped. Skips cover pointer-only behaviors and the unobserved mobile route transition. Includes mid-animation axe, reduced-motion, JavaScript-off parity, 320/768/1440 overflow and 200% zoom.
- Browser inspection at 1440 and 390 CSS pixels showed no horizontal overflow and all three selected project screenshots loaded. The 320×640 first-screen action assertion passed.
- Impeccable detector on changed UI files: exit 0, no deterministic findings.
- Lighthouse collection and unchanged assertions: both exit 0 across 12 local runs. Home performance was 0.99, 0.99 and 1.00; all accessibility and SEO scores were 1.00, and best practices scored 0.96. LHCI uses optimistic aggregation by default; individual scores are in `redesign-lighthouse-results.json`.

The earlier deployed trace in `artifacts/deployed-trace/` measured commit `af8b1db`, not this redesign; do not use it as proof of the redesigned build's runtime performance. The redesign has not yet had a 60-second deployed trace or a production field-INP measurement.
