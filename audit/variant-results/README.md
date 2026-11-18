# Variant comparison

These are local preview measurements, not a deployed trace or a human preference study. Both background candidates and both tilt treatments used the same built page, Chrome/Playwright viewport 1440 × 900 at DPR 1, 4× CDP CPU throttle and three counterbalanced 10-second windows. The background remained visible for its test; it was offscreen and paused during tilt testing. Raw page-wide frame intervals, long-task observations and screenshots are in `background/` and `motion/`.

Commands (PowerShell; exit 0 for each run):

```powershell
$env:AUDIT_BASE_URL='http://127.0.0.1:4173/'; $env:AUDIT_SAMPLE_MS='10000'; $env:AUDIT_RUNS='3'; node audit/compare-variants.mjs
$env:AUDIT_BASE_URL='http://127.0.0.1:4173/'; $env:AUDIT_MODE='motion'; $env:AUDIT_FIELD='restrained'; $env:AUDIT_SAMPLE_MS='10000'; $env:AUDIT_RUNS='3'; node audit/compare-variants.mjs
```

The comparison was run before the selected field became the default: the recorded unparameterized URL used the 120-particle reference and `?variant=restrained` used the 70-particle candidate. The runner has since been updated so a repeat uses `?variant=reference` for the 120-particle candidate and the unparameterized URL for the 70-particle field. The captured JSON retains the original URLs and configuration.

## Evidence

| Candidate | p95 frame interval, each run | Intervals >25 ms, total | Observed >50 ms long tasks |
| --- | --- | ---: | ---: |
| 120-particle field | 16.7, 16.7, 16.8 ms | 8 | 1 |
| 70-particle field | 16.8, 16.7, 16.8 ms | 1 | 0 |
| Full tilt (1° limit) | 16.8, 16.8, 33.4 ms | 141 | 1 |
| Half tilt (simulated 0.5° limit) | 33.4, 33.3, 33.4 ms | 240 | 1 |

Frame intervals include all page work and are not compositor-frame or effect-specific timings. Long-task ownership is unknown. Browser and host load, synthetic input and short sample length limit inference. 16.8 ms p95 and occasional much longer frames do not prove uninterrupted 60 fps. The half-tilt candidate uses an injected pointer-coordinate mapping; its added handler makes the two motion performance measurements **confounded**. In the screenshots' 80%-position probe, the actual transforms were approximately 0.6° for full and 0.3° for half, confirming the comparison; the built full-angle cap was 1°, not 2°.

## Rubric and scores

Scores are an expert review of the captured screenshots and the limited automated measurements, not participant comprehension or preference scores. On the 0–5 scale, 0 means absent/fails the purpose, 3 means functional with notable friction, and 5 means clear and restrained in this captured context. N/A means the comparison did not test that criterion; no total is calculated across missing categories. A release still needs accessibility and performance checks independently of these scores.

| Criterion | 120 particles | 70 particles | 1° tilt | Simulated 0.5° tilt | Basis |
| --- | ---: | ---: | ---: | ---: | --- |
| Immediate orientation | 5 | 5 | 5 | 5 | Screenshot review: roles and primary actions visible; no five-second user test. The tilt treatments use the same content. |
| Visual restraint/readability | 4 | 5 | 4 | 4 | Subjective review: fewer points leave the dark field quieter; both small tilt treatments preserve readable cards. |
| Teaching value | N/A | N/A | N/A | N/A | Project teaching sequences are unchanged across these variants and were not separately assessed here. |
| Accessibility and static parity | N/A | N/A | N/A | N/A | These captures do not compare reduced motion, keyboard, screen readers or JS-off. |
| Sampled smoothness | 3 | 4 | N/A | N/A | Background scores reflect the intervals and observed long tasks above. Tilt performance is confounded by the injected comparison handler. |

## Selection

Select the **70-particle field**: it is quieter in the reviewer’s screenshot assessment and had fewer long frame intervals and no observed long tasks in these samples. Retain **1° tilt**: it remains subtle, presents an observable response to pointer movement, and is the actual built treatment; the confounded half-angle experiment does not establish a performance win. These selections are provisional with respect to the separate deployed-build trace, accessibility checks, 60-second heap observation and any real-user testing.
