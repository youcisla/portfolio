# Portfolio motion and UI plan — approval draft

Status: Phase 0 only. The treatments below are proposed, not implemented or performance-certified. The two JSON audits contain observations, measurement methods and gaps. The live deployment and the local checkout must be checked against the same revision before comparing later results.

## Direction contract

- **Job and audience:** A prospective employer, client or collaborator should understand who Youcef is and what he can deliver in five seconds. This is a portfolio experience: the work is the focal point, with contact always easy to find.
- **Position and evidence:** Show **AI engineer, full-stack developer, automation engineer** together immediately. Lead with selected, real projects and their existing claims; do not invent metrics, project outcomes or implementation details. All numbers remain sourced from the claims ledger.
- **Visual direction:** Refine the existing Apple-inspired visual system: crisp type, calm contrast, generous spacing and clear hierarchy. Use 60fps.design for motion craft and pacing, not its gallery layout or visual identity. One restrained hero field sets atmosphere; project process diagrams are the explanatory focal moments.
- **First viewport:** Name, all three roles, concise value proposition, one obvious work action and one contact action must be readable without waiting for animation. Motion never delays meaning or input. Preserve existing copy and facts unless the source supports a change.
- **Constraints:** Existing tokens and `src/motion.tsx` own motion, with no new animation library. Keep SSR/prerender and JavaScript-off content, focus visibility, keyboard and screen-reader access, WCAG 2.2 AA and current Lighthouse budgets. Preserve the existing site identity and avoid a template redesign.

## Content inventory and disposition

| Block | Job | Treatment |
| --- | --- | --- |
| Navigation | Orient / contact | Clear section and contact links; immediate focus and press feedback. |
| Hero: name, roles, proposition and actions | Orient / contact | Show all three roles at once; retire the cycling typewriter and caret. Keep actions available from first paint. |
| Hero field and YC monogram | No independent content job | The requested single hero field is retained only as subdued atmosphere supporting orientation; it cannot compete with text. Remove the redundant decorative YC monogram unless it conveys identity in the revised composition. No other ambient moving background. |
| Key numbers | Prove | Keep only ledger-backed claims; show final values in source/SSR. Count-up is a nonessential enhancement. |
| My recent work: Sentio, Agent Foundry, Content automation, DataLake Météo, TradeBot | Prove | Prioritize readable project evidence; three relevant tiles teach their actual process through labeled stages. Verify stage copy against source before adding it. |
| More work | Prove | Keep accessible, scannable project links and concise descriptions; remove purely ornamental placeholders that add no information. |
| Experience, AI enablement | Prove | Clear hierarchy and concrete existing evidence; no unsupported achievements. |
| Stack and contribution calendar | Prove | Preserve data-backed content and visible labels; simplify excess stagger. |
| Case studies: summary, problem, constraints, decisions, result, limits and reproduction | Orient / prove | Keep evidence and caveats legible independently of motion; preserve routes and deep links. |
| Footer, contact, CV and ledger links | Contact / prove | Make destinations explicit and keyboard accessible; retain proof links. |

## Motion system

One easing set in the existing tokens: responsive ease-out `cubic-bezier(.2,.7,.2,1)` for entrances and interaction feedback; its mathematical reverse `cubic-bezier(.8,0,.8,.3)` only for an actual exit. No overshoot. Define durations **150 ms** (press and small feedback), **250 ms** (hover and state changes), **400 ms** (section entrance or route continuity), and **700 ms** (one-time count-up or a single explanatory sequence). Existing scroll-driven behavior should resolve to the same visual language. These are targets to validate with measured tests, not claims about the current site.

Use transform and opacity for moving UI; retain visible focus, avoid blanket `will-change`, and allow interactions to reverse immediately. A one-time entrance starts with content visible by default; JavaScript or CSS support failures must not hide it. Never require a hover or animation to access proof. Motion is optional information, not the sole representation of state.

| Surface / trigger | Proposed treatment | Static / reduced-motion and JS-off fallback |
| --- | --- | --- |
| Hero field, while visible | One bounded 2D canvas field, gentle and low contrast behind text; cap particle count and pixel ratio, reuse buffers, stop on hidden/offscreen, clean up listeners and rAF. No pointer-created unbounded particles. | Fixed CSS or still graphic field; no canvas loop or movement. Content and actions are identical. |
| Hero and sections, viewport entry | Small translate-in, 400 ms, no opacity gate; no long stagger. No animated entrance for already-visible or focused content. | Final position immediately; content visible without JS. |
| Project cards, pointer hover/focus/press | 250 ms hover response; 150 ms press. Very small pointer-only 3D tilt, capped and reset on leave, without shifting layout. Focus-visible provides equivalent clear emphasis. | Static card and visible focus/press color or border; no tilt or translation. Touch has no hover dependency. |
| Ledger numbers, first visibility | Optional 700 ms count-up with tabular figures, once, without layout shift or repeated announcements. | Final source value immediately; accessible text remains the final value throughout. |
| DataLake Météo tile | A labeled data pipeline highlights its real stages in order over one 700 ms sequence; confirm labels against project evidence. | All labels and connectors fully visible at once. |
| Agent Foundry tile | Highlight **plan → execute → verify** in order over one 700 ms sequence, without hiding the explanatory copy. | All three labeled stages visible at once. |
| Content automation tile | Show a scheduled run progressing through its actual documented steps over one 700 ms sequence; do not fabricate schedule or results. | Schedule concept and stage labels visible at once, with no implied live execution. |
| Route navigation | Preserve usable links and browser history; use native view transitions when supported, with a 400 ms continuity crossfade and no input lock. Verify the existing cross-document transition is actually loaded. | Ordinary instant navigation; same content, deep links, back/forward behavior and focus management. |
| Every interactive control | Immediate focus/pressed/hover feedback appropriate to the control; state and success/error feedback use text as well as color. | Instant non-moving state change and focus ring; ordinary native behavior without JS. |

Sequences run once on visibility or deliberate interaction, pause if hidden, and must not create a continuously moving second background. Static stage labels carry the meaning for keyboard users, screen readers and reduced-motion users. Confirm actual project stages before treating the illustrations as factual evidence.

## Variant and verification contract

1. Establish comparable baseline captures for both sites, including unmeasured effect windows in the JSON audits. Record browser, viewport, DPR, throttle, sample duration and trigger. Frame intervals observed by `requestAnimationFrame` are page-wide samples, not proof of individual compositor cost.
2. Build at least two bounded background candidates and one alternative motion treatment in isolated variants. Score against the same rubric: five-second role/project comprehension, visual restraint, teaching value, accessibility/static parity and 4×-throttled performance. Record scores, evidence, selection and rejected tradeoffs; do not call a subjective preference a measured win.
3. Assert each shipped animation's trigger, endpoints, duration/easing and relevant behavior in E2E against recorded values. Run axe while an animation is active, a reduced-motion run, JavaScript-off parity, and overflow at 320/768/1440 and 200% zoom. Verify keyboard access and visible content throughout.
4. Run the existing typecheck, build, claims/data verification, Playwright/axe and Lighthouse checks with unchanged `lighthouserc.json` budgets (performance ≥0.85, accessibility 1, best practices ≥0.9, SEO 1). Capture command exit codes. The local checklist cannot stand in for CI.
5. On the deployed build, capture a Chrome trace at 4× CPU throttle during the hero, report frame-time p95 and dropped frames against a stated 60 fps criterion, audit tasks over 50 ms attributable to our code, observe INP and CLS, and sample canvas heap over 60 seconds. State device/browser, methodology and limitations. If any target fails or cannot be demonstrated, report it as unmet rather than claiming success.
6. Preserve trace and screenshot artifacts, a reference-versus-ours table and the variant scores. Report command exit codes, `git diff --stat` and an actual CI run URL when available. A commit, push, deployment or remote CI dispatch requires the applicable authorization; no URL or successful run will be invented.

## Decisions for approval

Approve this direction and the immediate display of all three roles, the removal of the typewriter/caret and redundant monogram, and the three labeled process treatments. Stage labels will be checked against existing project evidence before implementation. Phase 1 starts only after confirmation.
