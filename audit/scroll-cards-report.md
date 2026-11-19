# Scroll-driven project cards

The project section now uses five framed cards. Each visual advances through six discrete transform steps and a matching progress indicator as its card enters the viewport. This is a scroll-linked treatment of the existing screenshot or a typographic project cover; it is not a recording or a fabricated project demo. Titles, descriptions, process labels and links remain visible independently of the animation.

Browsers without CSS scroll timelines, visitors using reduced motion and visitors with JavaScript disabled receive static frames. The existing bounded hero field, count-up, project process sequences, section entrances and interaction feedback remain in place. No animation dependency was added.

## Local validation

- `npm run typecheck`: exit 0; `npm run build`: exit 0.
- Full Playwright run before the final static-fallback adjustment: 69 passed, 5 skipped, exit 0. The targeted checks/motion/overflow rerun on the final build: 49 passed, 5 skipped, exit 0. They cover scroll progress, reduced motion, JavaScript-off parity, mid-animation axe and overflow at 320/768/1440 and 200% zoom. Mobile route transition and pointer-only interactions are the five skips.
- A local Chromium 4× CPU-throttled, six-second scripted scroll through the project section recorded 16.8 ms page-wide rAF p95, a 50 ms maximum interval and one 51 ms long task. This short sample cannot attribute that task or establish 60 fps. See `scroll-cards-performance.json`.
- Lighthouse collection and unchanged assertions: exit 0 across 12 runs. Home performance was 0.76, 0.78 and 0.87; the first two individual runs were below the 0.85 threshold even though LHCI's default optimistic aggregation passed. Accessibility and SEO were 1.00 and best practices 0.96 on every run. See `scroll-cards-lighthouse.json`.
- The final scroll-frame and section-heading assertion was rerun on desktop and mobile: 2 passed, exit 0.
- `scroll-cards-desktop.png` and `scroll-cards-mobile.png` show the framed cards at their respective widths.

## Deployed verification

CI passed for commit `f38c3d7`: https://github.com/youcisla/portfolio/actions/runs/44491103480. The public site served the matching asset hashes.

`node audit/trace-scroll-cards-deployed.mjs` exited 0 against the live build at 4× CPU throttle. The 60-second hero window recorded 16.8 ms rAF p95, 33.4 ms maximum and 14 of 3,587 intervals above 25 ms; no renderer task above 50 ms was recorded inside the trace window. The buffered observer recorded startup tasks of 176 ms and 75 ms outside that window, without attribution. One scripted work-link interaction measured 72 ms Event Timing INP and CLS was 0. The separate post-GC renderer JS heap stayed around 3.33 MB over 60 seconds. These are single synthetic measurements: they do not establish uninterrupted 60 fps, production field INP, attribution of startup tasks or canvas/GPU-specific heap stability. The compressed trace and raw data are in `artifacts/deployed-scroll-cards/`.

The earlier trace in `artifacts/deployed-redesign/` describes the preceding design.
