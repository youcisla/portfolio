# Motion port plan — salah127/Portfolio → Apple portfolio

Reference: `2ce1d055371cb2861e53f4b6086c955f5baa2dfb`, measured at `audit/reference-metrics.json`. Ours: `audit/ours-metrics.json`. Direction contract from the impeccable audit: Experience mode; one authored focal moment (hero drift + role line); continuity through the route cross-fade; feedback through hover lift and pointer tilt; canvas bounded to the hero; a single reduced-motion switch.

## Target table

| Effect | Reference metric | Our target | Component | Token mapping | Deviation |
|---|---|---|---|---|---|
| Particles | 160 particles, 1 px, drift 0.05 px/frame right, opacity animation speed 1 with min 0.05, click pushes 1, fixed full viewport | 160 particles, 1 px, 0.05 px/frame right, opacity 0.05–0.35 animated, click pushes 1 | `src/ParticleField.tsx` | none; frame-based like the reference | Hero-scoped instead of fixed full viewport; total population capped at 200 to bound memory; canvas stops on hidden tab and under reduced motion |
| Typewriter | 4 strings, natural delay 120–160 ms, delete 50 ms, hold 1500 ms, loop, cursor blink 1 s | 3 role strings (our content), delay 120–160 ms, delete 50 ms, hold 1500 ms, loop, cursor blink 1 s | `src/Typewriter.tsx` | cursor uses `--motion-slow` for the fade-in of each character? No: timings are JS, tokens untouched | Three strings instead of four; our strings are the three positioning roles; full sentence duplicated for assistive tech; static under reduced motion |
| Tilt | max 20°/20°, perspective 1000 px, scale 1, 400 ms, cubic-bezier(.03,.98,.52,.99), reset on leave; unreachable at runtime in this build (target below viewport) | same angles, perspective, easing and reset on product images | `src/TiltImage.tsx` | 400 ms = `--motion-slow` | Applies to product screenshots rather than an avatar; mouse only; off for touch and reduced motion; no scale |
| Route cross-fade | none in reference | keep 150 ms View Transition | `src/apple.css` | `--motion-fast` | Added, not ported |
| Scroll reveal / stagger / count-up / hover lift | not in reference | keep | `src/motion.tsx`, `src/apple.css` | 150/250/400/700 ms | Not ported; ours |
| logoPulse, wave, shimmer, highway lanes, Bootstrap spinners | infinite decorative loops | drop | — | — | Reference-only decoration; breaks the one-accent, no-distraction contract |

## Why the deviations

- **Hero scope and the population cap** keep the canvas off the rest of the page and keep memory bounded when a visitor clicks repeatedly. The reference canvas is fixed over the whole document and unbounded per click.
- **Three roles** is content, not motion: the port copies the cycle, not the strings.
- **Tilt on product images** is the only place our layout has a still image that benefits; the reference avatar is unreachable in its own build.
- **Dropped loops** are reference decoration with no state, relationship or hierarchy to explain.

## Implementation notes

- All three effects keep the existing single `prefers-reduced-motion` block: the canvas does not start, the typewriter renders its first role statically, tilt ignores pointers.
- Particle canvas pauses via `document.visibilitychange` and when the hero leaves the viewport.
- No dependency: `react-tsparticles`, `typewriter-effect` and `react-parallax-tilt` stay out of the bundle; the port is ~3 KB of code.
- Gates: metric assertions per effect, overflow at 320/768/1440 and 200%, axe including mid-animation, Chrome trace for INP and long tasks, Lighthouse unchanged.

## Confirmation

This plan is the confirmation gate required before Phase 1 code.

## Results — reference vs ours (all values measured)

| Effect | Reference metric | Our metric | Equality |
|---|---|---|---|
| Particles | 160 count, 1 px, 0.05 px/frame right, opacity animation speed 1 min 0.05, click push 1 | 160 count, 1 px, 0.05 px/frame right, opacity 0.05–0.35 pulse, click push 1 | count/size/speed/click equal; opacity max reduced by design (Apple restraint) |
| Typewriter | natural 120–160 ms, delete 50 ms, hold 1500 ms, 1 s cursor, loop | 120–160 ms, delete 50 ms, hold 1500 ms, 1 s cursor, loop, 3 roles | timings equal; strings intentionally our roles |
| Tilt | max 20°/20°, perspective 1000 px, scale 1, 400 ms cubic-bezier(.03,.98,.52,.99), reset | 20°/20° at the image edge, perspective 1000 px, scale3d(1,1,1), 400 ms same curve, reset on leave; touch ignored; reduced motion off | equal; reference transform was unreachable at runtime (target below the viewport) |
| Reveal / stagger | absent | transform-only rise, 400 ms, 30 ms stack stagger | ours |

## Harness and arena result

`audit/harness.mjs` runs three targets under one viewport, pointer script and clock: the running reference, our reference variant, our restrained variant (`?variant=restrained`). It records particle attributes, typewriter mutation deltas, tilt angles at five points, rAF p95, axe violations and screenshot pairs; it writes `audit/harness/report.json` and `audit/harness/side-by-side.gif`.

Scores (7 checks: particle count/size/speed, typewriter type/delete means, tilt mapping within 2°, axe zero):

| Variant | Score | p95 | Frames > 20 ms | Axe |
|---|---|---|---|---|
| ours-reference (160 particles) | 7/7 | 16.8 ms | 0 | 0 |
| ours-restrained (70 particles) | 1/7 | 16.7 ms | 0 | 0 |

Reference site itself scores 0 on axe (link-name, role-img-alt) and reports the same 16.7 ms p95. Winner: ours-reference, kept.

Bundle: JS 367,690 → 368,526 B (+836), CSS 10,891 → 10,827 B (−64); no dependency added.

## Skill reports

- **impeccable** — context loaded; direction contract: Experience mode, one focal moment (hero drift + role line), continuity via route cross-fade, feedback via hover lift and tilt, canvas bounded and pausable, one reduced-motion switch.
- **improve-ui** — findings: duplicate year-selection controls (selector and bar rows both buttons) and flat hierarchy between the role line and the lead. Fixes applied: bars are static labels, the year selector owns selection; the typewriter line gets its own clamp(21–28 px) scale.
- **improve-animations (review stand-in; the request named `review-animations`, which this install does not provide)** — findings fixed: canvas restarted while offscreen after a visibility change; typewriter flashed the full role on mount before deleting; `will-change` left permanently on the tilt image.
- **apple-design** — checked: canvas is hero-scoped and semi-transparent, pauses offscreen, tilt is 1:1 pointer mapping without springs, every loop has a reduced-motion path. No further change.
- **animation-vocabulary** — the port uses: idle float (particles), typewriter, 3D tilt with perspective, scroll-driven animation, number ticker, hover effect, page transition (crossfade).

## Deployed trace (audit/harness/deployed-trace.json)

Measured on https://youcef-chehboub.vercel.app/ after deploy: INP proxy 24 ms, 0 RunTask events over 50 ms in the Chrome trace during hero animation plus 30 canvas clicks, JS heap delta 0 MB across the run, canvas reports 160 particles on the reference variant. Frame pacing from the harness: p95 16.8 ms, zero frames over 20 ms.
