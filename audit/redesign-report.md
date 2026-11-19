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

The deployed redesign (`a4e4c13`) was measured using `node audit/trace-redesign-deployed.mjs` at 4× CPU throttle (exit 0). Its 60-second hero window recorded 16.8 ms rAF p95, 66.7 ms maximum and 23 of 3,571 intervals over 25 ms; three renderer tasks lasted 57–60 ms and include mixed browser/application activity. The scripted work-link Event Timing INP was 64 ms and CLS was 0. The separate post-GC renderer JavaScript heap was approximately 3.29 MB across 60 seconds. These are single synthetic measurements: uninterrupted 60 fps, absence of application-caused tasks over 50 ms, canvas/GPU-specific memory stability and real-user field INP are not established. The compressed trace, screenshot and raw measurements are in `artifacts/deployed-redesign/`.

CI for the redesign: https://github.com/youcisla/portfolio/actions/runs/44442079362 (in progress when this report was written). The earlier trace in `artifacts/deployed-trace/` measured the preceding commit `af8b1db`.
