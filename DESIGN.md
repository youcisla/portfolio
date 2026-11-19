# DESIGN — Youcef Chehboub portfolio

Single source of truth for the visual system. If the CSS drifts from this file, this file wins.

## Discovery

- **Artifact type:** portfolio / brand site. One page plus three case studies.
- **Who and why:** hiring managers, engineers and potential clients evaluating whether this person ships real systems. The page has to answer three questions in order: what does he build, is it real, what does the code look like.
- **Primary action:** open a case study, then email or download the CV.
- **Positioning:** technical, not creative-agency. Evidence over adjectives. Every number traces to `src/data/claims.json`.
- **Adjectives:** precise, evidence-first, calm.

## Aesthetic commitment

Editorial technical: a near-black green stage, a parchment reading surface, one lime accent used only for state and emphasis. Dense metadata in monospace, prose in a grotesque. No card shadows, no gradients on text, no decoration that is not carrying information.

**Signature move:** the work frames. Each selected project sits inside a browser-chrome frame with a `SELECTED WORK` label, an index counter, and a scroll-linked frame sequence that advances the shot as the card enters the viewport. The frame is the interface, and it is the only place the accent glows.

## Typography

Two families, both self-hosted, both with latin and latin-ext subsets.

| Role | Face | Weights | Use |
| --- | --- | --- | --- |
| Display + prose | Archivo (variable, OFL) | 400–700 | headings, body, buttons, links |
| Data + chrome | PT Mono (400) | 400 | eyebrows, kickers, numbers, chips, tool list, calendar labels, frame chrome |

- Never a system UI font as the primary face: the site must render identically on Windows, macOS and Linux.
- PT Mono ships one weight. Nothing may ask the browser to synthesise bold on it. Mono elements are set to 400 and carry emphasis through size, tracking and colour.
- Mono tracking is positive (0.08–0.12em) on labels; display tracking is negative (−0.035 to −0.065em) on Archivo only.
- Sizes in use: 11, 12, 13, 14, 16, 18, 20, 26, then the clamp-driven display steps. 11px is the floor; 10px is not allowed.

## Colour

Existing palette, constrained. Not re-chosen.

| Token | Value | Role |
| --- | --- | --- |
| `--canvas` | `#f7f7f0` | reading surface |
| `--parchment` | `#eeefe6` | alternating section |
| `#121713` | — | hero and dark tile |
| `#172019` | — | dark section body |
| `--ink` | `#171c18` | primary text on light |
| `--ink-2` | `#3c463d` | secondary prose |
| `--ink-3` | `#5b665c` | muted metadata |
| `--on-dark` | `#f7f7f0` | primary text on dark |
| `--on-dark-2` | `#c3d0bf` | secondary text on dark |
| `--on-dark-3` | `#98a894` | muted text on dark |
| `--primary` | `#3f5c24` | link green on light |
| `--primary-dark` | `#c9f36a` | accent on dark |
| `--line` | `#ccd4c8` | hairline borders |

Rules:

- Three text steps per surface. No near-duplicate greys between them.
- Lime `#c9f36a` is for dark surfaces only. On parchment it fails contrast; the replacement is `#5f8a2c` (3.78:1 on canvas, 3.51:1 on parchment).
- Colour is never the only signal.

## Shape and spacing

- Two radii: `--r-control` 2px (buttons, chips, inputs) and `--r-frame` 4px (framed media, cards). Nothing else.
- One shadow approach: a defined hairline border on light surfaces, a single soft elevation on dark product shots. Never both on one element.
- Section padding scales with `clamp(72px, 8vw, 120px)` vertically and `clamp(22px, 5vw, 80px)` horizontally. Groups inside a section space tighter than the gap between sections.
- Prose measures: 60–70ch. Display measures: whatever the word needs, no artificial wrap.

## Craft layer

- **Layout:** 1440px max, 2-column project grid with the first card full width. "More work" is a three-column index, not a wall of equal cards.
- **Components:** every interactive element has default, hover, focus-visible and pressed behaviour. Focus is a 2px `#a7d74b` outline at 4px offset, never removed.
- **Motion:** tokens only; transform and opacity only; every loop has a reduced-motion path. Scroll-driven animation is progressive enhancement, never required for content.
- **Imagery:** real product screenshots. Placeholder frames carry the project name rather than a stock image.
- **Hero ground:** a waterfall of glyphs on the hero only, drawn in PT Mono at 20 fps on a 22 px grid, each column falling at its own speed, dimmed to 0.42 at the layer so the copy stays legible. Clicking a column sends it back to the top. It stops off-screen and on a hidden tab. Under `prefers-reduced-motion` it paints one still frame and offers a toggle, so the motion stays reachable without overriding the system setting behind the visitor's back.
- **Dark mode:** the site alternates surfaces by section by design; there is no inverted light mode.
- **Accessibility:** WCAG 2.2 AA, zero axe violations, including mid-animation.

## Slop audit

Run 2026-11-19.

| Tell | Status |
| --- | --- |
| System UI font as primary face | Fixed: Archivo + PT Mono, self-hosted |
| Duplicate near-identical neutrals | Fixed: 14 text colours collapsed to 6 tokens |
| More than two radii | Fixed: 2px and 4px only |
| 10px labels | Fixed: 11px floor |
| Synthesised bold on a single-weight mono | Fixed: mono locked to 400 |
| Undifferentiated 16-item list | Fixed: three-column index |
| Low-contrast accent on parchment | Fixed: `#5f8a2c` at 3.78:1 |
| Decorative-only navigation (three links, one destination) | Fixed: distinct anchors |
| Run-on tool list | Fixed: middot separators |
| Gradient text, glassmorphism, blob radii, icon-tile cards | Not present |

## Audit scores

- Refactoring UI quick diagnostic: 10/10. Gaps closed were the spacing scale (25/28/34/36px gaps snapped to the 4/8 rhythm) and elevation (a hairline border plus a diffuse shadow on the same card, now border only).
- Microinteractions quick diagnostic: 10/10. Gaps closed were a hover background on a card that is not itself clickable, and a year selector with a pressed state but no hover state.

## Changelog

- 2026-11-19 — deslop pass: Archivo introduced, PT Mono activated, neutral ramp and shape tokens constrained, size and list fixes.
