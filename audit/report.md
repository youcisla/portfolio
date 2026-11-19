# Portfolio motion verification

Status: historical verification for commit `af8b1db`, before the subsequent visual redesign. These measurements do not certify the redesigned build. No animation dependency was added in that pass.

## Reference and current work

| Surface | Reference or initial observation | Local implementation / evidence |
| --- | --- | --- |
| Motion reference | 60fps.design is a gallery with embedded video; its recorded media do not expose individual DOM keyframes. The short page-wide hover sample was 33.5 ms p95. | The portfolio uses its existing visual identity and a shared timing/easing system. See `motion-reference.json` for the reference audit's significant measurement gaps. |
| Roles | Live site cycles through the three roles with a typewriter. | All three are visible immediately in SSR and with JavaScript disabled. |
| Hero field | Live 2D field began with 160 particles and allowed pointer-added particles without a cap. A 3 s page-wide sample was 16.9 ms p95. | Selected field has 70 fixed particles, bounded backing store, no pointer allocation, offscreen/hidden pause, and a static reduced-motion fallback. Local 60 s 4× sample: 16.8 ms p95, maximum 33.3 ms. |
| Project evidence | Agent, automation and data projects had static descriptions. | Three labeled sequences preserve their complete static text; each has a one-time 700 ms decorative stage highlight. |
| Interaction | Live tilt was up to 20°; a completed reveal could override a card hover in the first implementation pass. | Tilt is capped at 1° on the selected variant. Reveals release their transform for hover; press, hover, route and count-up use shared tokens. |

These reference and local samples differ in browser, viewport, device and methodology and are not a controlled cross-site benchmark. Full methods and null measurements are in the JSON audits; A/B scores and screenshots are in `variant-results/README.md`.

## Verification

- `npm ci --legacy-peer-deps`: exit 0; 354 packages installed, npm audit reported 0 vulnerabilities. No dependency was added.
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, including SSR and prerender of all four routes. Vite emitted warnings about module-level `use client` directives in existing Vercel packages.
- `npm run claims:verify` and `npm run data:verify`: both exit 0. Existing unverified ledger claims remain labeled as such.
- `npm run test:e2e -- --workers=1`: exit 0, 65 passed and 5 skipped on the selected variant before the final scroll-behavior change. Targeted motion and overflow tests after that change: exit 0, 39 passed and 5 skipped. See `test-results.md` for commands and history.
- Axe passed during a deliberately held running hero entrance. The suite covers reduced motion, JavaScript-off parity, 320/768/1440 widths and 200% zoom, canvas pause/bounds, motion timing and keyboard navigation. Mobile navigation passed, but its route-transition animation was not observed in the emulated browser and is explicitly skipped.
- `npx lhci collect --config=lighthouserc.json` and `npx lhci assert --config=lighthouserc.json`: both exit 0, covering three runs on each of four routes. The original thresholds are unchanged and no public upload was performed. LHCI's default assertion aggregation is optimistic; the home performance scores were 0.87, 0.72 and 0.99, so one individual run fell below the 0.85 threshold. All accessibility and SEO runs scored 1, and all best-practices runs scored 0.96. See `lighthouse-results.json`.

## Local trace

`node audit/trace-local.mjs` exited 0 for each 4× CPU-throttled local run. The first run retained smooth anchor scrolling; the second used instant anchor navigation. Each includes a 60 s hero frame window and a separate 60 s post-GC renderer JavaScript heap series. Full traces (gzip-compressed and verified against the original SHA-256), screenshots and machine-readable results are in `artifacts/local-trace-before/` and `artifacts/local-trace/`.

| Observation | Before | After |
| --- | ---: | ---: |
| Hero rAF p95 | 16.8 ms | 16.8 ms |
| Maximum rAF interval | 100 ms | 33.3 ms |
| Intervals over 25 ms | 106 / 3,484 | 3 / 3,598 |
| Scripted work-link Event Timing INP | 248 ms | 128 ms |
| CLS | 0.0106 | 0.0106 |

These are single local synthetic runs, not field INP or proof of 60 fps. The later trace includes a 64.95 ms renderer task during the click with mixed bundled-handler and browser/automation dispatch work; buffered startup observations also contain unattributed long tasks. The later renderer JS heap was approximately 3.27 MB and stable across its 60 s sample, but this does **not** isolate canvas or GPU memory. The stated no-task-over-50-ms and canvas-heap targets are therefore not established. A deployed trace and actual production INP remain outstanding.

## Delivery status

- CI passed for `af8b1db`: https://github.com/youcisla/portfolio/actions/runs/44401923490.
- A later 4× trace of the deployed `af8b1db` build is in `artifacts/deployed-trace/`: 16.8 ms rAF p95, 100 ms maximum, 61 of 3,531 intervals over 25 ms, 48 ms scripted Event Timing INP and 0.00747 CLS. Seven renderer tasks exceeded 50 ms with mixed or unknown attribution. Renderer JS heap stayed approximately 3.26 MB across the separate 60-second window; canvas/GPU memory was not isolated. This single synthetic sample does not prove uninterrupted 60 fps or production field INP.
- Final staged `git diff --stat`: 44 files changed, 17127 insertions(+), 299 deletions(-); includes compressed traces and screenshots. The complete per-file stat is recorded in the commit body.
