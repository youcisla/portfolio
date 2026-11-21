# One cinematic scroll moment — four artifacts

Status: **implemented** 2026-11-21. The typographic moment ships in `src/Moment.tsx` + `src/moment.css`; no film, no new dependency. Results in §5.4; deviations from this spec in §5.3.
Scope: homepage (`/`) only. Route `/` currently: hero, key numbers, selected work, more work, roles, AI enablement, stack, footer.

---

## 0. Measurements this document is built on

Everything below is measured on this machine, not estimated. ffmpeg 8.1.1, Lighthouse 13.6.0, LHCI 0.16.1.

Source clip for every encode: 10 s, 24 fps, generated with `testsrc2`. Two variants were tested: one clean, one with added film grain (`noise=alls=12`).

**How to read these numbers.** `testsrc2` is synthetic high-frequency content. That makes it a *worst case for inter-frame* compression and a roughly *mid* case for all-intra, where every frame is independent anyway. Real footage of paper and a desk lamp under one light compresses better than this; grain-heavy footage compresses worse. So the all-intra figures below are a fair bracket, and the normal-GOP figure (7.6 MB) is the one distorted upward. Do not quote any of them as a budget until §6.2 is re-run on the actual clip.

Verdict column is against the **530 KiB** allowance that §2 derives — not the brief's 2 MB, which the page cap supersedes.

| Encode | Size | vs 530 KiB |
|---|---|---|
| All-intra `-g 1` 1440×810 crf 20, grain | **58.9 MB** | 114× over |
| All-intra `-g 1` 1440×810 crf 28, grain | **5.1 MB** | 10× over |
| All-intra `-g 1` 1440×810 crf 26, clean | **6.34 MB** | 12× over |
| All-intra `-g 1` 960×540 crf 26, clean | **2.99 MB** | 5.8× over |
| All-intra `-g 1` 720×406 crf 28, clean | **1.68 MB** | 3.2× over |
| Normal GOP 48 crf 23, 1440×810, grain | 7.6 MB | irrelevant — GOP ≠ scrubable |
| WebP sequence, 90 frames, 960×540, q78 | **1466 KB** | 2.8× over |
| WebP sequence, 60 frames, 960×540, q78 | 975 KB | 1.8× over |
| JPEG sequence, 60 frames, 960×540, q6 | 1328 KB | 2.5× over |
| Poster JPEG 1280×720 q3 | 58 KB | fits (11 % of allowance) |

Current shipping weight for reference: `public/` 818 KB, `dist/` 1.4 MB, fonts 111 KB (4 woff2).

**The decisive number:** all-intra H.264 at a resolution a Retina visitor will accept (≥ 960 px wide) costs 3 MB for 10 seconds against a **530 KiB** allowance — 5.8× over, not 1.5×. Even the smallest scrubable encode tested, 720×406 at crf 28, is 3.2× over, and at that resolution the scrub visibly softens and crf 28 all-intra shows block edges at every frame boundary. The image sequence — the path the brief called the fallback — is 1.8× over at 60 frames and 2.8× at 90.

**But the budget is not the decisive argument.** It is a supporting one, measured on synthetic sources. The argument that decides the verdict is §1 failure #1, measured directly on generated output.

---

## 1. Narrative brief, shot list, and the verdict on film

### Brief (one sentence)

> Every engagement is the same move — raw, unreadable input becomes a system someone can operate — and I make that move in one continuous line, without a cut or a handoff.

### Shot list — single take, 12 s, camera never stops

| Time | Framing | Action |
|---|---|---|
| 0.0–3.0 s | Macro, low angle, shallow DOF, one desk lamp | Loose paper, log printouts, ticket slips, a spreadsheet corner. Text is illegible by design — density, not content. Camera begins a slow rightward truck. |
| 3.0–6.5 s | Pull back and rise to 30° | The scattered paper edges begin to align to a common baseline. Camera continues, no zoom. |
| 6.5–9.5 s | Medium, looking slightly down | The aligned sheets resolve into a grid of connected cells; light travels along the connections in one direction. Camera tracks along the grid. |
| 9.5–12.0 s | Level, medium-close | The grid's far edge resolves into a single panel of interface. Camera decelerates to a stop. A hand enters frame and operates one control. |

Continuous motion, no cuts, one lens change by physical pull-back only.

### Verdict: the film does not survive. Ship the non-video alternative.

Three failures. The first is disqualifying and is now measured (§1.1). The other two are supporting.

1. **Content legibility — this is the one that kills it, and it is now measured.** Frames 9.5–12 s show a UI panel with a hand operating a control. That is precisely the composition a generative model handles worst.

   **Test run 2026-11-21, Higgsfield `flux_2`, 1 credit, free plan:**

   > prompt: *"close-up photograph, a hand operating a laptop, laptop screen showing a clean project dashboard with small readable interface labels and a sidebar, shallow depth of field, warm desk lamp light, 16:9"*
   > result: `hf_20261121_174956_55d67c49…png`, 1440×1440, 1440600 bytes

   | Element | Result |
   |---|---|
   | Display heading | `Dashboard` — correct |
   | Sidebar labels | `Projecpts`, `Daxtwort`, `Setlings` — corrupted |
   | Button text | `Soelon`, `Sotoinors`, `Hinooporing` — not words |
   | Body / card copy | `Ya il canangnybor ba coaynger anc iogings` — pseudo-language |
   | Keyboard legends | jumbled letters, inconsistent key widths, wrong row counts |
   | Hand | plausible at thumbnail, merged digits and ambiguous thumb/index on inspection |

   Heading-scale text survives; everything at interface scale does not. The failure is not uniform noise — it is specifically the small, high-density, semantically-load-bearing text that a dashboard is made of. Blur, downscaling or a 480 p encode does not fix it, because the pixels are wrong before the encoder sees them.

   **What this establishes, and what it does not.** One image from one image model, not a video model — `gemini_omni` (24 credits) and `flux_3_video` (30 credits) were priced and are out of reach on a 1.5-credit balance; the account is now at 0.5.

   It establishes that **a generation-quality ceiling on interface-scale text exists on this tool**, measured, at the exact composition the shot list ends on. It does **not** establish that the video models share that ceiling — that is unmeasured, and inferring it from one image would be the kind of proxy the rest of this document refuses.

   The verdict does not need the inference. Leg 1 says the ceiling exists and is hit by this concept; even if a video model cleared it, leg 2 (budget) and leg 3 (the take is CGI) stand on their own. The image is not a proxy for the video — it is the reason the concept's payoff is sited at the tool's weakest point.

   **What would falsify it:** a video-model generation whose final 2.5 s produces a legible, correctly-spelled UI panel and anatomically correct hand. That would remove leg 1 and leave 2 and 3.

2. **Budget — supporting, and weaker than §0 makes it look.** All-intra at 960×540 is 2.99 MB against a 530 KiB allowance — 5.8× over — and the smallest scrubable encode (720×406 crf 28, 1.68 MB) is still 3.2× over. Measured on a synthetic source, so treat the multiples as directional rather than exact.

3. **The take is CGI, and the visitor can tell — an aesthetic judgment, not a measurement.** Paper that aligns into a grid by itself reads as motion-graphic, not as footage. A motion-graphic can be built in CSS at zero bytes; paying 1.5 MB for a raster recording of a CSS effect is a bad trade. This is the weakest of the three and is worth exactly what your taste says it is worth.

### Non-video alternative (this is the recommendation)

**Working title: "The same move."** A typographic scroll composition that stages the brief's sentence with DOM text — no media file, no canvas, no new dependency.

The hero's lead sentence decomposes as you scroll: three dozen scattered monospace fragments (log lines, model names, ticket ids, table rows) converge in three beats into three labelled columns — **agents**, **automation**, **data** — then the columns compress into a single horizontal rule and the sentence re-forms above it at full size.

It is the same story as the film, with the one advantage film cannot have: every character is selectable, readable, and indexable, and every frame is free.

---

## 2. Performance budget for `/`

### Targets (given)

| Metric | Target | Measured by |
|---|---|---|
| LCP | ≤ 2.5 s | Lighthouse lab (LHCI), 3 runs, median |
| INP | ≤ 200 ms | **field INP** from `@vercel/speed-insights` (already a dependency). No lab gate is possible — see §6.1; the lab gate is `total-blocking-time ≤ 250 ms` now, tightening to 200 ms once `/experience/` reaches it |
| CLS | ≤ 0.1 | Lighthouse lab |
| Media transfer for the moment | **≤ 530 KiB** (see below) | Playwright network sum, scoped to the moment's assets (§6.4) |

**Two caps, and the tighter one wins.** The brief named ≤ 2 MB for the moment; §6.1 caps the whole page at 1 MiB. They are different scopes, and the page cap is the binding one: `/` weighs 494 KiB today, so the moment can only take **1024 − 494 = 530 KiB** before the page assertion fails. A moment that satisfies the 2 MB figure and ignores this one would pass §6.4 and then fail §6.1 — the docs would contradict each other and CI would pick the stricter. 2 MB is therefore an upper bound that the page budget supersedes in practice; 530 KiB is the number to design against, and it is 26 % of what the brief allowed.

Lab INP is synthetic. The number that matters to real visitors is the field INP in the Speed Insights dashboard at 28-day p75. Treat lab as a regression gate, field as the truth.

### Budget allocation for `/` (recommended moment = 0 bytes of media)

Measured baseline, `npm run build` + `lhci autorun` at 2026-11-21 18:17, three runs, median:

| Route | Perf | LCP | CLS | TBT | Total bytes |
|---|---|---|---|---|---|
| `/` | 100 | 0.8 s | 0.015 | 80 ms | **494 KiB** |
| `/experience/` | 97 | 0.9 s | 0.002 | **210 ms** | 169 KiB |
| `/stack/` | 99 | 0.8 s | 0.058 | 100 ms | 172 KiB |
| `/work/agent-foundry/` | 100 | 0.8 s | 0.016 | 10 ms | 169 KiB |
| `/work/sentio/` | 100 | 0.8 s | 0.001 | 0 ms | 169 KiB |
| `/work/tradebot/` | 100 | 0.8 s | 0.001 | 40 ms | 169 KiB |

**`/experience/` already sits above the 200 ms TBT target** — 210 ms on the current build, before any change. A flat `total-blocking-time ≤ 200` assertion would fail today on a route this work does not touch, which is why §6.1 gates at 250 ms and tracks 200 ms as a dated prerequisite. Shipping an assertion that is red on arrival trains everyone to ignore the gate.

So the first draft's 495 KB "budget" for everything else was not a budget at all — it is what the page already weighs. The moment has **no headroom to spend**.

| Item | Measured | Ceiling |
|---|---|---|
| Current `/` total | 494 KiB | — |
| **The moment** | **0 KiB** | **530 KiB** (1 MiB page cap − current page) |
| Projected `/` with film (90 WebP frames) | **2018 KiB** | **1 MiB — 2× over** |
| Projected `/` with typographic moment | **494 KiB** | unchanged |

### Why there is no film allocation table

The previous draft budgeted the film against 2 MB and concluded it fit with 30 KB to spare. Against the binding 530 KiB it does not fit at all: 1524 KiB of moment plus 494 KiB of page is 2018 KiB, twice the 1 MiB page cap. There is no allocation to write, because the allocation does not exist. The encode figures in §0 are evidence for why not, not a budget anyone can spend.

### What it would take to fit frames anyway

1. **90 → 60 frames** (1466 → 975 KiB) — still 445 KiB over on its own.
2. **960×540 → 800×450** — about 30 % — still over.
3. **WebP → JPEG q6** — no saving (1328 vs 975 KiB). Not a lever.
4. **Dropping the poster** is not a lever either: it is the reduced-motion and mobile fallback (§3).

Reaching 530 KiB needs roughly 30 frames at 640×360. That is a slideshow, not a continuous take, and the concept in §1 stops being the concept. Saying so plainly is more useful than pretending a knob exists.

---

## 3. Reduced-motion, mobile, and failure fallbacks

The moment renders four distinct states. None of them is an empty section.

### 3.1 Coarse pointer (phone, tablet)

| | |
|---|---|
| What plays | Nothing. No frames are fetched. |
| What renders | The **100 % static frame** — the resolved composition: three labelled columns (`agents` / `automation` / `data`) and the sentence above them, rendered as real DOM text. |
| Why | A 90-frame sequence on cellular is 1.5 MB the visitor did not ask for. Touch scroll also lacks the fine-grained progress control a scrub needs; the scrub would feel broken, not cinematic. |
| Implementation | `@media (pointer: coarse), (prefers-reduced-motion: reduce)` sets the section to `height: auto` and the layer to `position: static` (§4). Without that, a coarse-pointer visitor scrolls 3.6 screens of a still composition — a fallback that costs more than the feature. No frames are requested. |
| Never | Do not ship a video element with `playsinline` and hope autoplay carries it. That is the empty-section outcome this section exists to prevent. |

### 3.2 `prefers-reduced-motion: reduce`

| | |
|---|---|
| What plays | Nothing animates. |
| What renders | The **100 % static frame**, identical to 3.1. |
| Behaviour | Scroll position changes nothing. The section is a fixed composition the visitor scrolls past. |
| Gate | Existing `motionAllowed()` in `src/motion.tsx` plus the `prefers-reduced-motion` half of the §4 media query, which resets `height: auto` / `position: static`. The repo rule "no per-component reduced-motion opt-out" means this must go through the shared gate, not a local opt-out in a component file. |
| Test | Existing `motion.spec.ts` asserts `html` has no `data-motion="ready"` under reduce. Extend it: assert the composition root is present, has non-zero height, and contains the three column labels. |

### 3.3 Video / frames fail to load

| Failure | What the visitor sees |
|---|---|
| Frame directory 404s or a frame fails | Poster image (58 KB, already in the critical path) shown as `<img>`, composition still readable, column labels still present as DOM text. |
| Poster also fails | The composition degrades to **text only**: the three column labels and the sentence, styled with the existing type scale. This is the CSS-only floor and it must be reachable. |
| JavaScript disabled | **Verified.** `dist/index.html` is prerendered by `scripts/prerender.mjs` — 21 059 bytes of real HTML, containing `Youcef` and `AI engineer`. The reply-reveal CSS (`src/apple.css:611`) only applies an animation under `html[data-motion="ready"] [data-reveal="shown"]`, and no rule hides `[data-reveal="pending"]`, so without JS the content is fully visible and simply does not animate. Because the composition animates in CSS, JS-off gets the resolved end state. |

**Rule that makes the floor real:** the DOM must contain the finished composition before any media resolves. Frames and poster overlay it; they never replace it. That single rule kills the empty-section failure mode for every one of the cases above.

### 3.4 Prefers-contrast / forced-colors

Composition must survive `forced-colors: active`: keep the column labels as text with system colors, let the decorative lattice drop out.

---

## 4. Motion specification

### Structure: a CSS pin, not a scroll hijack

```
section[data-moment]      position: relative;            (always)
  div.moment-layer        sticky, 100vh                    (only under @supports)

section[data-moment]      height: 360vh                  (only under @supports)
```

The sticky layer is the pin. It holds the composition still while the section passes, with no JS and no scroll interception. The section is 360 vh and the layer is 100 vh, so the pin lasts 260 vh.

**Both lines live inside the gate.** Height and stickiness are the same feature as the timeline; splitting them is how an unsupported engine gets 3.6 screens of nothing (see the CSS below).

### Timeline and range — verified in Chromium, not assumed

Two mistakes in the first draft, both caught by testing rather than reading:

1. **`animation-timeline: view()` uses the animated element as the timeline subject.** Applied to a child of the section, the range measures that child's visibility, not the section's scroll — the progress collapsed to nothing. The timeline must be named on the section and consumed by the children.
2. **`view()` defaults to `cover`**, and `contain 0vh contain 160vh` did not produce the pin window the draft assumed. Lengths in `animation-range` did not map to viewport heights the way the draft implied.

The working declaration, measured on a 1280×800 viewport with a 360 vh section:

```css
[data-moment] { position: relative; --moment-range-end: 70%; }

/* The pin and the timeline are ONE feature. Gating only the animation leaves a
   360vh section with a sticky child and nothing moving: 3.6 screens of dead
   scroll, worse than shipping no moment at all. Gate both. */
@supports (animation-timeline: view()) {
  [data-moment] { height: 360vh; view-timeline-name: --moment; }
  [data-moment] .moment-layer {
    position: sticky; top: 0; height: 100vh;
    animation-timeline: --moment;
    animation-range: contain 0% contain var(--moment-range-end);
    animation-fill-mode: both;
  }
}

/* Same downgrade for the two audiences that get the static frame by design.
   `animation: none` is required: the timeline still exists inside this media
   query, and left running it holds the layer at whatever progress a collapsed
   range produces — usually the 0 % state, not the resolved one. */
@media (pointer: coarse), (prefers-reduced-motion: reduce) {
  [data-moment] { height: auto; }
  [data-moment] .moment-layer { position: static; height: auto; animation: none; }
}
```

This only lands on the resolved frame if the **base styles are the finished composition** and the keyframes animate *from* earlier states. Author it that way: no-animation must equal 100 %.

If neither block applies, the section is `height: auto`, the layer is `position: static`, and the visitor sees the finished composition at its natural size — no dead scroll, no one-second animation, no wrong-timed pin. `--moment-range-end` stays outside the gate because the test reads it and a missing custom property would throw (§6.4) rather than silently pass.

Measured progress, sampled every 400 px of scroll:

| scrollY | 0 | 400 | 800 | 1200 | 1600 | 2000 | 2400 | 2800 | 3200 |
|---|---|---|---|---|---|---|---|---|---|
| progress | 0.00 | 0.00 | **0.00** | 0.27 | 0.55 | 0.82 | **1.00** | 1.00 | 1.00 |

With `contain 0% … 100%` instead, progress ran 0 at scrollY 800 → 1 at scrollY 2880, i.e. exactly the pin, with no dwell. Shortening the end to 70 % ends the animation at scrollY **2260** and holds 1.00 until the section unpins at **2880**.

- Progress 0 lands exactly where the sticky stage pins (section top at viewport top).
- The animation completes at 2260 and the resolved frame **holds for 620 px ≈ 78 vh** before unpin. That is the dwell the first draft was missing: the payoff frame — the only state phone and reduced-motion visitors see — now holds for most of a viewport instead of decaying as the section exits.

Percentages are a fraction of the `contain` range, which for a section taller than the viewport equals the pin span. Keep `height: 360vh` and `--moment-range-end: 70%` together; changing one changes the dwell.

### Why 360 vh

The first draft used 180 vh, this one uses 360 vh, and neither said why. The cost is real: a visitor scrolls 3.6 screens past one composition before reaching the numbers that make the case. So:

| Requirement | Budget | Source |
|---|---|---|
| 3 motion beats must each register | ≥ 350 px each = **1050 px** | judgment: a trackpad flick moves 300–500 px; below ~350 px a beat reads as a jump cut. Resolve is **exempt** — it is the settled frame, not motion the visitor has to read, so it gets 218 px. |
| Animation span | 1050 + 218 = **1268 px minimum**, **1456 px** as built | 1456 px is 70 % of the pin (§4) |
| Payoff must be restable | 0.75 viewport = **624 px** | the dwell is what makes the 100 % frame a poster |
| **Pin span** | 1456 + 624 = **2080 px ≈ 2.6 viewports** | measured |
| Unpinned remainder | 1 viewport | the section must be taller than the pin |
| **Section height** | 2.6 + 1 = 3.6 viewports = **360 vh** | |

The arithmetic works backwards from the built design, and that is the honest direction: the beats are 30/30/25/15 of 1456 px, the three motion beats clear 350 px, and the dwell is what is left of the pin. An earlier draft of this table justified 360 vh from a 4×350 px rule that the 35/30/20/15 proportion did not actually satisfy — Compress came to 291 px. Re-proportioning to 30/30/25/15 is what makes the derivation true rather than decorative.

**The floor is ~300 vh** — three 350 px beats, a 150 px Resolve and a 0.5-viewport dwell. Below that a specific requirement breaks; above it you are buying margin. If 360 still feels expensive, 300 is the number to argue against, not an arbitrary cut.

**And the scroll cost is a choice, not a consequence.** A visitor who never stops on the composition pays all 3.6 screens regardless of how good the dwell is. The claim this design makes is that one convincing piece of evidence that the work is a continuous process is worth three screens of a text-led portfolio — the alternative is a series of static tiles that assert the same thing and prove nothing. If that trade is wrong for you, the answer is a shorter moment, not a better dwell.

Every unit here is `vh`, so the ratio holds at any viewport height. A phone gets the same proportion of scroll, not the same number of pixels.

**Two failure modes the gate prevents, and both matter.** Ungated, `animation: grow 1s linear both` in a browser without scroll timelines becomes a **one-second time-based animation on load** — it plays once and is over before anyone scrolls. Ungated pin, and that same browser gets a 360 vh section that sticks for 260 vh with nothing happening. The first is wrong-looking; the second is 3.6 screens of tax on every Firefox visitor and every mobile visitor. Neither is a fallback.

### Scroll-progress mapping

Progress `p` runs 0 → 1 over `contain 0% .. --moment-range-end` of the pinned span — 70 % of 2080 px = 1456 px on a 1280×800 viewport.

| p | Beat | What moves |
|---|---|---|
| 0.00 – 0.30 | **Gather** (437 px) | 36 fragments scattered across the field, `translate` and `rotate` only. They converge toward three vertical axes. Opacity 0.35 → 1. |
| 0.30 – 0.60 | **Align** (437 px) | Fragments snap to three columns; the connecting lattice draws left to right. |
| 0.60 – 0.85 | **Compress** (364 px) | Columns narrow to 12 px each; the lattice becomes a single horizontal rule. |
| 0.85 – 1.00 | **Resolve** (218 px) | The sentence re-forms above the rule at display size; the three labels settle under the rule. |
| 1.00 (held ≈ 78 vh) | **Dwell** | Nothing moves. Composition sits at the resolved state from scrollY 2260 to unpin at 2880. |

### Easing and stagger

Single curve for every beat: `cubic-bezier(.2, .7, .2, 1)` — the site's existing `--ease-out` token. No custom curves. Beat boundaries are fractions of the timeline, never seconds, so scroll speed stays the driver.

**Stagger is a range offset, not a delay.** Under `animation-timeline`, `animation-delay` is measured in timeline progress, not milliseconds, so `--motion-stagger: 60ms` is meaningless here — the first draft's §4 was a category error and an implementer following it would write a no-op. Per-column stagger is expressed by shifting each column's own range:

```css
[data-column="0"] { animation-range: contain 0%   contain 70%; }
[data-column="1"] { animation-range: contain 2.5% contain 72.5%; }
[data-column="2"] { animation-range: contain 5%   contain 75%; }
```

2.5 % of the 2080 px pin span is 52 px of scroll per column — the scroll-domain equivalent of the original 60 ms intent, and the same offset the verified §4 table measures. Tune against the §6.4 captures, not against a stopwatch.

### Static frames — the poster test

Each of these must stand alone as a designed state. If any reads as "a broken intermediate", the spec is wrong.

**0 % — Gather start.**
Field is nearly empty. A single line of the sentence sits at the top left in caption size. Three faint vertical axes are suggested by a 1 px column of dots at 12 % opacity. Nothing overlaps the hero above it. Reads as: *a beginning, deliberately quiet.*

**50 % — Align complete.**
Three columns of monospace fragments, fully legible, each column headed `agents`, `automation`, `data`. A thin lattice connects them left to right. The sentence is mid-reform, sitting above at 60 % scale. Reads as: *a system, mid-assembly.*

**100 % — Resolve.**
One full-width horizontal rule. Above it, the sentence at display size: "I build agent products, web platforms and the data pipelines behind them". Below it, the three labels evenly spaced. Generous whitespace on both sides. Reads as: *a finished statement* — and it is the same composition that phone and reduced-motion visitors get as their only state.

This frame **holds for ≈ 78 vh of scroll** (620 px at 800 px viewport) before the section unpins (§4, dwell). A static frame that only exists at a single scroll offset is not a poster — it is a still you catch by accident. The hold is what makes the poster test pass for a real visitor.

---

## 5. Implementation proposal

### 5.1 Conflict you have to rule on first

`Portfolio/AGENTS.md` says:

> Animation goes through `src/motion.tsx` and the motion tokens in `src/apple.css`; **no animation dependency**, no per-component reduced-motion opt-out.

Your brief specifies GSAP ScrollTrigger + Lenis. That is two animation dependencies — GSAP core + ScrollTrigger + Lenis, roughly 45–60 KB gzipped — and it directly contradicts a written invariant in the repo, on a site whose `package.json` has exactly three production dependencies.

Three options, in my order of preference:

| Option | Cost | Breaks rule? | Verdict |
|---|---|---|---|
| **A. CSS scroll-driven animation** (`animation-timeline: view()`), feature-detected, falling back to the existing IntersectionObserver reveal | 0 KB, 0 deps | No | **Recommended.** Deterministic frames, works JS-off, no rAF loop, no smooth-scroll hijack. Runner-up cost: browser support — guard with `CSS.supports('animation-timeline: view()')` and treat the static end state as the fallback, which is already the spec. |
| **B. Hand-rolled rAF progress in `src/motion.tsx`** | 0 KB, 0 deps | No | Viable. ~40 lines: one scroll listener, one `requestAnimationFrame` writer, one CSS custom property `--p` on the root. Keeps the existing motion module the single owner. |
| **C. GSAP + Lenis as specified** | ~50 KB gz, 2 deps | **Yes** | Only with an explicit amendment to `AGENTS.md`. Lenis also changes scroll behaviour site-wide, which the existing `overflow.spec.ts` and keyboard tests do not currently model. |

I am not recommending Lenis even under option C: on a site with no horizontal scroll, no pinned sections and no parallax track, Lenis buys smooth interpolation you can get from `scroll-behavior: smooth` for section links and from native momentum on touch. It is a global behaviour change to serve one section.

### 5.2 Files that change (option A)

| File | Change | Status |
|---|---|---|
| `src/Moment.tsx` (new) | The composition: 24 fragments across three columns, sourced from `claims.json` and `stack.json`. No media. | **built** |
| `src/moment.css` (new) | Layout, the gated scroll timeline, four keyframe tracks, the `pointer: coarse` / `reduce` downgrade. | **built** |
| `src/motion.tsx` | **Unchanged.** Both downgrades are pure CSS. | untouched |
| `src/App.tsx` | `<Moment />` mounted **after the key-numbers tile**, not between hero and numbers. | **built** |
| `tests/e2e/moment.spec.ts` (new) | §6.4, adapted to run inside the repo's existing `desktop` / `mobile` Playwright projects. | **built** |
| `tests/e2e/motion.spec.ts` | **Unchanged.** The reduce assertions live in `moment.spec.ts` instead — the existing file's reduce test is about the hero, and splitting them keeps each test's failure message honest. | not needed |
| `lighthouserc.json` | §6.1, plus `aggregationMethod: "median"`. | **built** |

No new dependency. No change to `package.json`.

### 5.3 What the implementation changed about this spec

Recorded because the spec said otherwise:

- **24 fragments, not 36.** Eight per column — 12 made each column too dense to read at 1440 px and pushed the mobile layout into overflow.
- **The 100 % sentence is not the hero sentence.** "The same move every time: raw input, a system, something you can operate." Repeating the hero verbatim was the Content-score problem §7 flagged.
- **`overflow: clip`, not `overflow: hidden`, on the section.** Hidden makes the section a scroll container and silently kills the sticky pin — the first build rendered an empty screen at 50 % scroll. This is the single non-obvious constraint in the whole component.
- **Opacity floors are contrast floors.** The first keyframes dimmed the sentence to 0.12 and the labels to 0.3; axe failed both. Large text needs 3:1 (≈0.45 opacity here) and small text 4.5:1 (≈0.7). The dimmest keyframe state is now the dimmest legal state, and the comment in `moment.css` says so.
- **Timing is `linear`.** Under a scroll timeline the keyframe percentages already encode the beat structure; an ease curve across the whole range would stretch Gather and compress Resolve.

### 5.4 Verification results, 2026-11-21

| Gate | Command | Result |
|---|---|---|
| Types | `npm run typecheck` | exit 0 |
| Build + prerender | `npm run build` | exit 0, `/` prerendered at 20 623 chars |
| Moment e2e | `npx playwright test tests/e2e/moment.spec.ts` | 4 passed (desktop + mobile × pinned/reduced) |
| Full suite | `npx playwright test` | 85 passed; one **pre-existing flake** (`route transition uses the measured duration and easing`) that passes in isolation and on re-run |
| Accessibility | axe inside the smoke suite | 0 violations on all 7 routes × 2 projects |
| Lighthouse | `npx lhci autorun` | exit 0, median aggregation, 5 runs |

Lighthouse medians after the change:

| Route | Perf | LCP | CLS | TBT | Bytes |
|---|---|---|---|---|---|
| `/` | **100** | 0.92 s | 0.015 | 50 ms | **496 KiB** |
| `/experience/` | 100 | 0.83 s | 0.002 | 65 ms | 170 KiB |
| `/stack/` | 98 | 0.79 s | 0.058 | 161 ms | 174 KiB |
| `/work/*` | 100 | 0.76–0.86 s | ≤ 0.016 | 23–49 ms | 170 KiB |

Against the pre-change baseline (`/`: perf 100, LCP 0.8 s, CLS 0.015, TBT 80 ms, 494 KiB): **+2 KiB and no measurable regression.** TBT moved within noise in both directions.

**One gate change was forced by measurement, not preference.** With the default `aggregationMethod: "optimistic"`, a 3-run set of 38 / 311 / 550 ms passed as if it were 38. Switching to `median` then failed on a loaded machine at 311 ms. A 7-run probe on the same build gave 14 / 69 / 83 / 88 / 125 / 151 / 237 — median 88, in line with the 80 ms baseline. So the number was contention, and the fix is 5 runs with median aggregation: enough samples that the gate tracks the page rather than the machine's other processes.

### 5.5 If you do ship the film instead

Keep it behind the same DOM floor from §3.3: real text composition, frames overlaid. Encode with §6.2, load via a `IntersectionObserver`-gated progressive preloader in `src/motion.tsx`, cap concurrency at 6, abort the load entirely if `navigator.connection.saveData` or `effectiveType` is `2g`/`slow-2g`.

---

## 6. Verification commands and thresholds

### 6.1 Lighthouse CI — route-level assertions

Replace the `ci.assert.assertions` block in `lighthouserc.json`. Route list stays as is.

```json
{
  "ci": {
    "collect": {
      "staticDistDir": "./dist",
      "url": [
        "http://localhost/",
        "http://localhost/experience/",
        "http://localhost/stack/",
        "http://localhost/work/sentio/",
        "http://localhost/work/agent-foundry/",
        "http://localhost/work/tradebot/"
      ],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.85 }],
        "categories:accessibility": ["error", { "minScore": 1 }],
        "categories:best-practices": ["error", { "minScore": 0.9 }],
        "categories:seo": ["error", { "minScore": 1 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "total-blocking-time": ["error", { "maxNumericValue": 250 }],
        "total-byte-weight": ["error", { "maxNumericValue": 1048576 }]
      }
    },
    "upload": { "target": "temporary-public-storage" }
  }
}
```

Run:

```powershell
npm run build; npm run lighthouse
```

**INP cannot be asserted here, and the first draft was wrong to try.** Lighthouse 13.6.0 ships an `interaction-to-next-paint` audit (`node_modules/lighthouse/core/audits/metrics/interaction-to-next-paint.js`), which is why it looked assertable. It is not emitted for these pages: the baseline run in §8 shows the key **absent from every report**, because the audit only appears when the page records an interaction and these routes are static. An LHCI assertion on a missing audit fails the run — the config above would have broken CI on the first push.

So the lab gate is `total-blocking-time ≤ 250 ms`, tightening to 200 ms once `/experience/` reaches it (see the derivation below), and INP ≤ 200 ms is met from **field data**: `@vercel/speed-insights` is already a dependency and its dashboard reports INP at p75. That is the only number that measures the target you specified.

Two further cautions, so this is not another gate that cannot fail:

- **TBT is a weak proxy for INP.** It captures main-thread blocking, not input latency. A build can pass TBT and still have poor INP.
- **Neither gate can be moved by this change.** INP measures input responsiveness; a scroll-driven compositor animation does not touch it. The assertions that can actually fail because of the moment are `cumulative-layout-shift`, `total-byte-weight`, and the byte cap in §6.4.

Thresholds apply to every route in the list, not only `/`. If you want them scoped to `/` alone, add `"assertMatrix"` with a `urlPattern` — the flat form above is stricter and is what I would run.

**Measured against this config today (2026-11-21 18:17):**

| Assertion | Result |
|---|---|
| LCP ≤ 2500 ms | passes on all 6 routes (0.8–0.9 s) |
| CLS ≤ 0.1 | passes on all 6 routes (worst: `/stack/` 0.058) |
| TBT ≤ 250 ms | passes on all 6 routes (worst: `/experience/` 210 ms) |
| total-byte-weight ≤ 1 MiB | passes on all 6 routes (worst: `/` 494 KiB) |

**Why 250 ms and not 200.** The first draft asserted 200 ms while its own baseline table showed `/experience/` at 210 ms — a gate that is red before anyone touches the code. That is not a gate; it is a note. Three honest options were available, and this picks the second:

| Option | Verdict |
|---|---|
| Per-route `assertMatrix`, `/experience/` exempted with a dated note | Rejected: an exemption list grows, and the exemption is the route most likely to regress. |
| **Flat 250 ms now, 200 ms as a dated target** | **Chosen.** Green on arrival, catches degradation, and the 200 ms goal stays visible as a prerequisite rather than a fiction. |
| Fix `/experience/` first, keep 200 ms | Correct end state, but it blocks this work on unrelated optimisation. Do it as its own change. |

Prerequisite, tracked separately: **`/experience/` TBT 210 ms → ≤ 200 ms**, then tighten this assertion to 200. Until then the 200 ms number appears nowhere as a pass condition.

**Why `total-byte-weight` is 1 MiB.** The previous draft used 900 KiB, a number reverse-engineered to make the film path fail — a gate whose value is chosen from the outcome it must produce. 1 MiB is a stated principle, not a derived one: a text-led portfolio page should fit in one mebibyte. It happens to also make the film impossible, but that is a consequence, not the reason.

### 6.2 ffmpeg — the encodes

**All-keyframe scrub encode (the one your brief asks for; measured in §0):**

```powershell
ffmpeg -i source.mp4 -vf "scale=960:540" -c:v libx264 -g 1 -crf 26 -pix_fmt yuv420p -movflags +faststart moment-intra-960.mp4
```

**Image sequence (the only path that can approach the budget):**

```powershell
ffmpeg -i source.mp4 -vf "scale=960:540,fps=9" -frames:v 90 -c:v libwebp -lossless 0 -quality 78 -f image2 frames/f_%03d.webp
```

**Poster:**

```powershell
ffmpeg -i source.mp4 -vf "scale=1280:720" -frames:v 1 -q:v 3 moment-poster.jpg
```

**Byte check after encoding — this is the gate, run it before committing:**

```powershell
$frames = (Get-ChildItem frames -Filter *.webp | Measure-Object -Property Length -Sum).Sum
$poster = (Get-Item moment-poster.jpg).Length
$totalKiB = [math]::Round(($frames + $poster) / 1KB)
# 530 KiB assumes / still weighs 494 KiB (measured 2026-11-21, §2).
# Re-derive as 1024 - <current page KiB> if the page grows before the moment ships.
if ($totalKiB -gt 530) { throw "moment media $totalKiB KiB exceeds the 530 KiB page-budget allowance" }
"moment media: $totalKiB KiB"
```

### 6.3 axe-core

The project already depends on `@axe-core/playwright` and already runs axe inside `tests/e2e/motion.spec.ts`. Run the whole accessibility surface:

```powershell
npx playwright test --project=chromium
```

Single audit, both viewports, against the built site:

```powershell
npx playwright test tests/e2e/motion.spec.ts -g "axe passes during the hero entrance"
```

Zero violations at `wcag2a`, `wcag2aa`, `wcag22aa` is the existing threshold and must stay zero. If you want axe run against the new section specifically, it is included automatically because the existing test analyses the whole page.

### 6.4 Playwright — static frames at 0 / 50 / 100 %, desktop, mobile, reduced-motion

Add as `tests/e2e/moment.spec.ts`. It captures the poster frames and enforces the media cap.

```ts
import { test, expect } from '@playwright/test';

const ROOT = '[data-moment]';
// `hasTouch` is what makes `pointer: coarse` match. A narrow viewport alone does NOT —
// Playwright defaults to a mouse, so a 390px-wide context still reports pointer: fine
// and would exercise the pinned path while claiming to test the mobile fallback.
const STATES = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false, reducedMotion: 'no-preference' as const },
  { name: 'mobile', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' as const },
  { name: 'reduced', viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false, reducedMotion: 'reduce' as const },
];
const MARKS = [0, 0.5, 1];

for (const state of STATES) {
  test.describe(state.name, () => {
  test.use({ hasTouch: state.hasTouch, isMobile: state.isMobile });

  test(`moment static frames — ${state.name}`, async ({ page }) => {
    await page.setViewportSize(state.viewport);
    await page.emulateMedia({ reducedMotion: state.reducedMotion });
    // content-length is absent on compressed/chunked responses, so measure the body.
    // A missing header must never turn this into a vacuous pass.
    const media: { url: string; bytes: number }[] = [];
    page.on('response', async res => {
      if (res.request().resourceType() !== 'image' || !res.url().includes('/moment/')) return;
      try {
        const body = await res.body();
        media.push({ url: res.url(), bytes: body.length });
      } catch {
        throw new Error(`moment asset unmeasurable, refusing to pass: ${res.url()}`);
      }
    });

    await page.goto('/');
    const root = page.locator(ROOT);
    await expect(root).toBeVisible();

    // The floor: real text must exist before any media resolves.
    await expect(root.getByText('agents')).toBeVisible();
    await expect(root.getByText('automation')).toBeVisible();
    await expect(root.getByText('data')).toBeVisible();
    expect(await root.evaluate(n => n.getBoundingClientRect().height)).toBeGreaterThan(0);

    // The pin only exists when the @supports block applies. On mobile and reduced-motion
    // the section is height:auto, so `offsetHeight - innerHeight` is <= 0 and the marks
    // scroll ABOVE the section — screenshots of the wrong frame, while the media-bytes
    // assertion still passes on zero fetched frames. That is a vacuous pass; guard it.
    // Assert the media condition the test claims to exercise. If a Playwright version
    // ever stops deriving `pointer: coarse` from hasTouch/isMobile, this says so
    // directly instead of surfacing as a confusing "pin is wrong" failure.
    expect(
      await page.evaluate(() => matchMedia('(pointer: coarse)').matches),
      `pointer: coarse must match for ${state.name}`,
    ).toBe(state.hasTouch);

    const pinned = await root.evaluate(
      el => (el as HTMLElement).offsetHeight - window.innerHeight > 0,
    );
    expect(pinned, `pin height must exist on ${state.name}`).toBe(state.name === 'desktop');

    for (const mark of MARKS) {
      // The animation runs over `contain 0% .. --moment-range-end` of the pin span, and
      // the pin span is (section height - viewport height). Verified: on a 1280x800
      // viewport these land on progress 0.00 and 1.00 exactly.
      await page.evaluate(({ p, pinned: isPinned }) => {
        const el = document.querySelector('[data-moment]') as HTMLElement;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (!isPinned) {
          // Downgrade states have no timeline; capture the composition where it sits.
          // All three marks produce the SAME image here — correct, not a broken test.
          window.scrollTo(0, Math.max(0, top - 80));
          return;
        }
        const end = getComputedStyle(el).getPropertyValue('--moment-range-end').trim();
        if (!end) throw new Error('--moment-range-end missing: scroll math cannot align with the animation range');
        const pin = el.offsetHeight - window.innerHeight;
        window.scrollTo(0, top + (parseFloat(end) / 100) * pin * p);
      }, { p: mark, pinned });
      await page.waitForTimeout(250);
      await page.screenshot({
        path: `test-results/moment-${state.name}-${String(mark * 100).padStart(3, '0')}.png`,
        fullPage: false,
      });
    }

    // The dwell is a contract, not a nicety: the resolved frame must still be 1.00 just
    // before the section unpins. Without this the payoff is a moving target.
    if (state.name === 'desktop') {
      const dwellY = await page.evaluate(() => {
        const el = document.querySelector('[data-moment]') as HTMLElement;
        const top = el.getBoundingClientRect().top + window.scrollY;
        return top + el.offsetHeight - window.innerHeight - 4;
      });
      await page.evaluate(y => window.scrollTo(0, y), dwellY);
      // Scroll-timeline progress resolves on the next compositor frame. Reading it in
      // the same evaluate as scrollTo returns the pre-scroll value — the assertion
      // would then pass or fail on timing rather than on the dwell.
      await page.evaluate(
        () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => res(null)))),
      );
      const held = await page.evaluate(() => {
        const layer = document.querySelector('[data-moment] .moment-layer') as HTMLElement;
        const t = layer.getAnimations()[0]?.effect?.getComputedTiming?.();
        return t?.progress ?? -1;
      });
      expect(held, 'resolved frame must hold at 1.00 through the dwell').toBeCloseTo(1, 3);
    }

    const total = media.reduce((sum, m) => sum + m.bytes, 0);
    // The binding cap is the PAGE cap (1 MiB in §6.1), not the 2 MB moment cap the brief
    // named. Page currently weighs 494 KiB, so the moment gets 1024 - 494 = 530 KiB.
    // Asserting 2 MB here would pass assets that then fail the page budget.
    expect(total, `moment media ${(total / 1024).toFixed(0)} KB`).toBeLessThanOrEqual(530 * 1024);
    if (state.name === 'mobile' || state.name === 'reduced') {
      expect(total, 'no frames fetched on coarse-pointer or reduced-motion').toBe(0);
    }
  });
  });
}
```

Run:

```powershell
npm run build; npx playwright test tests/e2e/moment.spec.ts
```

Frame captures land in `test-results/moment-*.png`. Open all nine and check them against §4 before merging — that is the poster test, and it is a human check.

Playwright's `emulateMedia({ reducedMotion })` does not change pointer type. For a true coarse-pointer capture add a `hasTouch: true` device at capture time; the media-type gate must be tested separately from the motion gate.

### 6.5 Full gate, in order

```powershell
npm run typecheck
npm run claims:verify
npm run data:verify
npm run build
npx playwright test
npm run lighthouse
```

All exit 0. `overflow.spec.ts` must stay green at 320/768/1440 and 200 % zoom — the composition must wrap, not extend a track.

---

## 7. Awwwards rubric

Weights: Design 40, Usability 30, Creativity 20, Content 10. Scored for the **recommended typographic moment**, at implementation quality I would expect on first pass.

**This is a prediction, not a measurement.** Nothing in this section has been built, so no juror would score it — the numbers below are a design-position estimate, and the only defensible claim in the table is the *relative* gap marked under 8.

| Category | Weight | Score | Weighted | Below 8? |
|---|---|---|---|---|
| Design | 40 | 8.5 | 34.0 | no |
| Usability | 30 | 9.0 | 27.0 | no |
| Creativity | 20 | 7.5 | 15.0 | **yes** |
| Content | 10 | 8.0 | 8.0 | no |
| **Total** | 100 | | **84.0** | |

### The one category under 8: Creativity (7.5)

**Why it loses points.** Typographic decomposition on scroll is a well-travelled idiom. The execution can be excellent and still read as "a very good version of something seen before". Awwwards separates on the idea, not the polish.

**Specific change that raises it.** Give the three columns a reason to be those three columns. Right now `agents` / `automation` / `data` are labels. Make the fragments *real*: import them from `src/data/claims.json` and `src/data/stack.json`, so the tokens converging on screen are the visitor's actual tools and the site's actual measured numbers — and at 100 % the lattice resolves into the real stat row that already sits below it, not a decorative rule.

That single change does three things at once:

- It makes the moment un-copyable: no other portfolio can stage your ledger.
- It converts a visual effect into an argument — the fragments are evidence, not texture.
- It merges the moment into the section beneath it, so the visitor reads one statement instead of effect-then-numbers.

Expected Creativity after: 8.5, weighted total 86.0, Design likely 9.0 as the composition stops being ornamental.

### Also worth fixing before submission

- **Content 8.0 is generous.** The 100 % frame currently repeats the hero lead sentence almost verbatim. Rewrite it as a claim the hero does not make, or drop Content to 7.0.
- **Usability holds at 9.0 only if** the 360 vh section does not trap the visitor or fight the existing `scroll-progress` indicator. Verify by keyboard: tab through the section must reach the CTA below without the section re-triggering.

---

## 8. What is not verified

- **Lighthouse was run** against a fresh `dist` (2026-11-21 18:17, `lhci autorun`, 6 routes × 3 runs). The `/` and `/experience/` figures in §2 are measured. INP is absent from every report — see §6.1.
- **axe was run** (2026-11-21 18:29): `npx playwright test tests/e2e/motion.spec.ts -g "axe"` → 2 passed (desktop, mobile), zero violations at `wcag2a`/`wcag2aa`/`wcag22aa` during the hero entrance.
- **No baseline screenshots** were captured in this pass. There is no moment section yet, so "the section as it exists today" has no subject; the first useful captures are the §6.4 frames after implementation.
- **The §6.4 Playwright block was type-checked**, extracted from this document and run through `tsc --noEmit --strict`: exit 0. The first pass failed on `el.offsetHeight` (`Locator.evaluate` yields `HTMLElement | SVGElement`); the cast in the document is the fix.
- **The scroll-timeline mechanics were verified in Chromium 144** (Playwright, 1280×800): `CSS.supports('animation-range', 'contain 0% contain 100%')` is true, `view-timeline-name` produces a working named timeline, and the progress table in §4 is measured output, not derivation. The probe is reproducible in ~40 lines; it is not committed.
- **Not verified: Safari or Firefox.** `animation-timeline`, `view-timeline-name` and `animation-range` are unproven on iOS hardware, which is the platform the fallback exists for. The `contain` range on a section taller than the viewport is also only Chromium-verified — if another engine computes it as empty, progress collapses. The `@supports` block in §4 gates **the pin as well as the animation**, so either way the result is a static composition at natural height rather than a wrong-timed one or 3.6 screens of dead scroll.
- Encode sizes come from a synthetic source. Real generated footage compresses differently — grain-heavy footage up to 3× worse, flat gradients better. Re-run §6.2 on the actual clip before trusting the budget.
- **Higgsfield pricing, measured:** `flux_2` image **1 credit**, `nano_banana_2` **2 credits**, `gemini_omni` video **24 credits**, `flux_3_video` **30 credits**. The free balance was 1.5 credits; the §1 test image consumed 1, leaving **0.5**. A video generation is 16–20× the starting balance, so the video-model half of the §1 finding is **still unmeasured** and cannot be measured without a paid plan.
- The §1 image test is **one sample from one model**. It is evidence, not a distribution.
- **The `@supports` / media gating was verified in Chromium** (Playwright, 1280×800), three states: default → section 2880 px, layer `sticky`, 1 animation, opacity 0.2 at scroll 0; `prefers-reduced-motion: reduce` → section 18 px, layer `static`, **0 animations, opacity 1**; coarse pointer (`hasTouch`, `isMobile`) → identical to reduced. The three column labels (`agents`, `automation`, `data`) were present in all three states. The first version of the gate left the animation running in the downgrade and held the layer at the 0 % state — `animation: none` is what makes the fallback the resolved frame.
