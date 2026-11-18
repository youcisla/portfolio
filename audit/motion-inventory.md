# Motion inventory — jse-portfolio.vercel.app

Probed 2026-11-18 with `audit/motion-probe.mjs` and `audit/motion-probe2.mjs` (Playwright, 1440×900). Raw data: `audit/motion-raw.json`, `audit/motion-raw2.json`. Routes probed: `/`, `/about`, `/project`, `/certifications`, `/resume`.

Reference stack: React + Bootstrap 5 bundle (`main.5a4840a3.js`), `pdf.worker.min.js` for the résumé. No animation library (no GSAP, AOS, Framer Motion, tsparticles, Typed.js). All motion is CSS keyframes plus Bootstrap's built-ins.

## What is actually running

| # | Element | Trigger | Motion | Timing |
|---|---|---|---|---|
| 1 | Brand text in navbar | constant | `logoPulse` scale, glow | 2.5s ease-in-out infinite |
| 2 | Brand text | hover | white border, purple outer glow, letter-spacing widens | 0.3s |
| 3 | Wave emoji in hero `h1` | constant | `wave-animation` rotate | 2.1s infinite |
| 4 | Hero subtitle | load | typewriter reveal + blinking cursor (`Typewriter-cursor`) | cursor 1s infinite |
| 5 | Tool "highway", `/about` | constant | 3 lanes of icon tiles scrolling opposite directions, duplicated track for seamless loop | 22–38s linear infinite, paused on hover |
| 6 | Project, blog and tech-icon cards | hover | scale 1.02–1.05 + purple glow shadow | 0.3s |
| 7 | Social icons | hover | `::before` glow + scale 1.1 | 0.3s |
| 8 | Like / fork buttons | hover | `translateY(-2px)` + purple fill | 0.3s |
| 9 | Navbar | state change | `all` transition | 0.3s ease-out |
| 10 | Bootstrap keyframes present but unused at probe time | — | `progress-bar-stripes`, `spinner-*`, `placeholder-*`, `skillFadeIn`, `logoShimmer`, `likeAnimation` | — |

Not found: scroll reveals (0 hidden elements before or after scrolling), page transitions, parallax, particles, cursor followers, scroll progress bars.

## Decision against the Apple contract

Contract from `src/apple.css` + README: restraint, one accent blue, one product shadow, no motion that competes with content, `prefers-reduced-motion` respected.

| # | Reference item | Decision | Reason |
|---|---|---|---|
| 1 | Logo pulse | drop | Infinite scale and glow compete with the 44px black bar; the brand is static text by design. |
| 2 | Logo glow hover | drop | Purple glow breaks the single-accent rule; the global nav has no hover affordance by design. |
| 3 | Wave emoji | drop | Decorative and permanent; the hero already carries the strongest statement. |
| 4 | Typewriter hero | adapt as hero intro | Keep the staged entrance (text and CTAs settle once on load), drop character-by-character typing and the cursor: typed text delays reading and reads as gimmick. |
| 5 | Tool highway | adapt as tools marquee | Keep the idea of showing breadth continuously; reduce to one masked lane, monochrome, slower, pause on hover. Population comes from `stack.json`, never hand-typed. |
| 6 | Card hover scale 1.02–1.05 + glow | adapt | Keep a hover lift but at Apple scale: `translateY(-2px)` with the existing product shadow, no glow, 250ms. |
| 7 | Social glow | drop | Covered by standard link hover colour. |
| 8 | Button lift | drop | Pills already have an active `scale(.95)`; a hover lift on top reads as two systems. |
| 9 | Navbar colour transition | keep | Already present; align its duration to the motion token. |
| 10 | Unused Bootstrap keyframes | drop | Never used; the site ships no Bootstrap. |
| — | Scroll reveals (absent in reference) | add | The site is long; a 12px rise + fade at 400ms is the quietest way to signal section boundaries. One IntersectionObserver primitive, not per component. |
| — | Stat count-up (not in reference) | add | Numbers are the site's contract; counting from 0 once, 700ms, makes the ledger figures legible. Static under reduced motion. |
| — | Skill bars (proposed in plan) | drop | Meters imply precision the ledger cannot support and duplicate the skills chips. Stack comes from `stack.json` instead. |
| — | Page transition (not in reference) | add | View Transitions API, 150ms cross-fade on same-origin navigation, instant fallback where unsupported. |

## Implementation list for Phase 1 (needs confirmation)

Animation IDs, each with an E2E assertion:

1. `hero-intro` — one-time entrance on `/`: title, lead, actions rise 12px and fade, staggered 0/60/120ms, 400ms.
2. `reveal` — sections and cards rise 12px and fade at 400ms when 15% visible, once.
3. `count-up` — the four key numbers count from 0 to value over 700ms when the band is visible.
4. `card-hover` — work tiles and More-work cards lift 2px with the single product shadow, 250ms; no glow, no scale.
5. `marquee` — one masked lane of stack names from `stack.json`, 30s linear loop, duplicated track, paused on hover and under reduced motion.
6. `page-transition` — 150ms cross-fade between routes through the View Transitions API.

Tokens: durations 150/250/400/700ms, one easing set (`ease-out` cubic-bezier(0.25, 0.1, 0.25, 1) for entrances, linear for the marquee), distance 12px, stagger 60ms.

Global: a single `@media (prefers-reduced-motion: reduce)` block zeroes every duration and disables the marquee, count-up and page transition; no per-component opt-outs.

Non-goals honoured: no particles, no glow, no typewriter, no skill meters, nothing that hides content from keyboard or screen readers.

## Limits of this inventory

Hover states were read from stylesheets, not from per-element pointer simulation. The `/resume` PDF viewer and WebGL/canvas work, if any, were not probed. Lighthouse on the reference was not run, so no bundle or performance comparison is claimed.
