# Local verification — motion and accessibility

These are local results for the built preview, not deployed-build or CI results.

| Command | Exit | Result |
| --- | ---: | --- |
| `npm run typecheck` | 0 | TypeScript checks passed after fixing test indexing. |
| `npm run test:e2e -- tests/e2e/ledger.spec.ts tests/e2e/motion.spec.ts tests/e2e/overflow.spec.ts --project=desktop --workers=1` | 1 | 21 passed; ledger failed because the detached text clone concatenated the screen-reader and visual count-up values. The test was corrected to remove only the duplicate screen-reader sibling before scanning. |
| `npm run test:e2e -- --workers=1` | 1 | 63 passed, 4 skipped, 1 failed. The mobile route-transition test observed successful navigation but received no `pagereveal` view-transition event. This run passed the corrected ledger check. |
| `npm run test:e2e -- tests/e2e/motion.spec.ts --grep 'keyboard navigation\|route transition' --workers=1` | 0 | 3 passed: keyboard navigation on desktop and mobile, and measured desktop route-transition timing. One mobile transition measurement skipped because the emulated browser did not dispatch a view-transition event. |
| `npm run test:e2e -- --workers=1` (final selected-variant build) | 0 | 65 passed, 5 skipped in 1.9 minutes. Four skips are pointer-only tests on mobile; the fifth is the unmeasured mobile route transition. |
| `npm run test:e2e -- tests/e2e/motion.spec.ts tests/e2e/overflow.spec.ts --workers=1` (after changing scroll behavior to `auto`) | 0 | 39 passed, the same 5 mobile cases skipped, in 41.8 seconds. |

The final full-suite run followed the route-test split and the selected-variant build. The preceding failed run is retained above as part of the record.

Coverage includes the hero and section entrance duration/easing, count-up progression and final values, each process sequence's visible labels and 700 ms stagger, card hover after reveal, press feedback, bounded canvas drawing after repeated pointer presses and pause when hidden/offscreen, tilt limits, and desktop cross-document route transition timing. The axe test slows the actual hero animation in the test so it remains running at an intermediate frame during the scan. Separate checks cover reduced motion, JavaScript-off text and process labels, overflow at 320/768/1440 CSS pixels and 200% zoom, and both hero actions fitting at 320×640.

Mobile route-transition animation remains unmeasured; the fallback navigation works. Pointer-only hover and tilt tests are skipped on the emulated touch device. These tests do not establish the requested deployed 4× CPU trace, INP, CLS, 60-second canvas heap stability, or CI status.
