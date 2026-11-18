# Motion inventory v2 — salah127/Portfolio vs ours

Reference pinned at `2ce1d055371cb2861e53f4b6086c955f5baa2dfb` (2026-11-18). Static inspection of `src/` plus the package manifest; no runtime probe of the reference. Our site measured at 320/768/1440 with `audit/overflow-probe.mjs`.

## Reference stack

Create React App, React 17, Bootstrap 5 / react-bootstrap. Motion comes from three libraries and a style sheet:

| Effect | Where | Motion | Cost |
|---|---|---|---|
| tsparticles field | `components/Particle.js` | 160 drifting particles, 0.05 speed, click pushes one | `react-tsparticles` + engine, the heaviest dependency in the tree |
| Typewriter roles | `components/Home/Type.js` | Loops four role strings forever, 50 ms delete | `typewriter-effect` |
| Parallax tilt | `components/Home/Home2.js` | Pointer-driven 3D tilt on the home visual | `react-parallax-tilt` |
| GitHub heatmap | `react-github-calendar` | Static SVG, width-driven | library + API |
| `logoPulse` / `logoShimmer` | `src/style.css` | 2.5 s / 3 s infinite glow on the brand | CSS |
| `wave-animation` | hero heading | 2.1 s infinite hand wave | CSS |
| `driveLeft` / `driveRight` | about page | Highway lanes, 28 s linear infinite | CSS |
| `skillFadeIn` | skills | 0.55 s cubic-bezier(0.22, 1, 0.36, 1) fade-up | CSS |
| Bootstrap built-ins | throughout | spinners, stripes, collapsibles | Bootstrap CSS |

No scroll-driven animation, no view transitions, no reduced-motion block.

## Our site, measured

At 320, 768 and 1440 the document is 2225/2449/2785 px wide against a 320/768/1440 viewport:

- `.marquee-track` is 2181–2760 px wide and its container has no width constraint, so the page itself scrolls sideways. The mask only hides pixels, it does not clip layout.
- `.calendar-scroll` scrolls 4811 px internally at every width.
- `.nav-links` overflow at 320 px after the fifth nav item was added.
- `h2.sr-only` reports a 1→147 scroll width; visually hidden, harmless, excluded from the gate.

## Decision against the Apple contract

Contract: restraint, one accent, one product shadow, nothing that hides content, WCAG 2.2 reflow (no horizontal scrolling at 320 px or 200% zoom).

| Reference item | Decision | Reason |
|---|---|---|
| tsparticles | drop | Non-goal already recorded; heavy dependency, competing background, battery cost on mobile. |
| Typewriter | drop | Delays reading and loops forever; the role line is static by design. |
| Parallax tilt | drop | Adds a second motion language on top of the hover lift; does not survive reduced motion gracefully. |
| GitHub heatmap | adapt | Keep the data; replace the scroll width with a year selector and full-width year grid. |
| `logoPulse` / `logoShimmer` | drop | Glow breaks the one-accent rule and animates permanently. |
| `wave-animation` | drop | Decorative and permanent. |
| `driveLeft` / `driveRight` highway | adapt, then drop | The idea becomes a wrapping stack grid with staggered reveal and no translation loop. |
| `skillFadeIn` | adapt | Already the basis of `rise-in`; extend the stagger to grids. |
| Bootstrap spinners etc. | drop | Not used by our stack. |
| Scroll-driven reveal (`animation-timeline: view()`) | add | Not in the reference; gives every section an entrance without scroll hijacking, with IntersectionObserver fallback. |
| Hero intro, count-up, card lift, route cross-fade | keep | Already shipped and measured by E2E. |

## Proposed implementation list (needs confirmation)

1. `stack-wrap` — tools as a wrapping list, max two lines on desktop, any number of lines on mobile; staggered reveal per row. No duplicated track, no transform loop.
2. `calendar-select` — year buttons (aria-pressed) plus one full-width year grid; yearly bars above always summarise the whole history. Zero horizontal scroll at 320/768/1440 and at 200%.
3. `scroll-reveal` — `animation-timeline: view()` with IntersectionObserver fallback; same 12 px / 400 ms token, once per element.
4. `stagger` — 60 ms delay per item inside a revealed group (cards, stack rows, timeline).
5. Keep `hero-intro`, `count-up`, `hover-lift`, `route-fade` unchanged.
6. Global reduced-motion block stays the only switch; new animations inherit it.
7. No new dependency; all motion is CSS plus the existing observer.

Gates to add: document `scrollWidth == innerWidth` at 320/768/1440 and at 200% zoom; one E2E assertion per animation ID; axe and Lighthouse unchanged.

## Limits

The reference was read, not run; bundle costs are qualitative (dependency inventory), not measured builds. Our overflow numbers come from the local production build served by `vite preview`.
