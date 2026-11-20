# Portfolio notes — Youcef Chehboub

Companion to `CHEHBOUB_Youcef_CV_EN.pdf` / `_FR.pdf`. Every figure removed from the CV to keep it scannable
lives here, with what it actually measured. Source of each number: GitHub API pulls, the n8n JSON exports, the
Jira/ServiceNow sessions read on 2026-11-08, and the repo READMEs. Detail file: `EVIDENCE.md`.

**Index.** Enterprise: APOL scholarship platform (INSEAD), PeopleSoft→Salesforce migration review, multi-campus
IT support hub, INSEAD AI framework. AI products: Sentio, Agent Foundry, Zero-Trust Trader, UMMG. Automation:
n8n content factory, Chapter Zero Studio, LiveInsta AI, scheduled jobs. Learning: DiaPredict, ASL-AI, DocuBrief,
Scrapy title research, daily briefing.

---

## APOL — INSEAD admissions and scholarship platform

**Pitch.** The platform behind every application INSEAD processes: candidate forms, financial profiles,
evaluator views, award decisions and the reporting the scholarship office runs on.

**Role.** Systems Analyst, INSEAD. Dec 2023 – present. Ownership of the scholarship domain; no line management.

**Problem → approach → result.** Scholarship administration ran on manual award handling and cross-system
guesswork: awards could be created with invalid amounts, withdrawals were not reflected in queries, and
identity data disagreed between PeopleSoft and APOL. Approach: take the money paths first (validation, cleanup,
withdrawal awareness, un-award), then the reporting that depends on them (budget dashboard, API v2), then the
identity defects at source. Result: award and budget integrity is enforced in code rather than in a spreadsheet,
and the scholarship office reports from the platform.

**Technical.** PHP 8 / Symfony, Twig, SQL Server (T-SQL), Docker (multi-stage builds, SSL reverse proxy, DB
backup/restore). Four bundles: ScholarshipBundle, ScholarshipAdminBundle, ScholarshipApiBundle,
ScholarshipEvaluationBundle.

**Metrics cut from the CV**

| Metric | What it measured |
| --- | --- |
| 137 pull requests authored | All PRs opened by the author on `INSEAD/APOL` |
| 99 merged | Merge rate 72% of those PRs |
| 1,264 commits | Commits inside merged PRs |
| 576 changed files | Distinct files touched by merged PRs |
| +34,682 / −6,895 lines | Net churn of merged work |
| +5,115 lines in one release | Single largest delivery (budget dashboard) |
| four iterations | Dashboard revisions from first cut to production |
| 27 pull requests | Scholarship API v2 work |
| 17 pull requests | MIF / iApply form work |
| 91 CP1252 CSV exports | Files reconciled in the PeopleSoft migration review |
| 7 tables → 4 | IT support hub schema reduction |
| 329 commits | IT support hub rebuild |

**Links.** `apply.insead.edu` (private platform). Source private; walkthrough on request.

---

## Sentio — reconciliation app for two people

**Pitch.** Two people write their version of a conflict privately; a server-side multi-agent pipeline produces
the one shared synthesis they both read.

**Role.** Independent product engineer. 2026 – present.

**Problem → approach → result.** Couples in conflict need a neutral third reading, but any tool that shows one
side's raw text to the other makes the conflict worse. Approach: make privacy a database property (row-level
security), make every agent step schema-validated, evaluate prompts against fixtures before shipping, and
short-circuit before any generation when the text signals crisis. Result: live product where raw reflections
never cross between participants — enforced by Postgres, not by UI copy.

**Technical.** React 19, Vite, TypeScript (strict), Supabase Postgres + RLS, 12 Deno Edge Functions, DeepSeek
orchestration server-side, i18next across 6 locales with an enforced key-parity test, Vitest + Playwright,
Sentry and a deploy watchdog.

**Metrics cut from the CV**

| Metric | What it measured |
| --- | --- |
| 921 commits | Commits on the default branch |
| 12 Deno Edge Functions | Server-side pipeline and API surface |
| 6 locales | Languages shipped with key parity enforced |
| 5 agent stages | advocates → psychological analysis → common ground → jury → judge |

**Links.** live: `sentiio.vercel.app` · source private.

---

## Agent Foundry — runtime for AI coding assistants

**Pitch.** A local runtime that makes coding agents behave: plan → execute → verify, enforced by skills, roles
and runnable gates rather than by asking nicely in a prompt.

**Role.** Author and maintainer. MIT-licensed, published on npm.

**Problem → approach → result.** Models over-comment, hallucinate APIs and reach for new dependencies instead of
the boring fix. Approach: encode the discipline as skill files, separate planner / orchestrator / critic roles,
and put a judge with a written rubric plus quality gates in CI-shaped scripts. Result: 41 skills that install
into Claude Code, Codex, Cursor and Gemini CLI from one package.

**Technical.** Python 3.10–3.14, local daemon, no cloud. Orchestrator modules: executor, judge (+ `judge_rubric.md`),
eval, attestation, calibration, catalog, indexer, daemon. Gate scripts: `check.py`, `check-claims.py`,
`check-docs.py`, `check-catalog.py`, `check-package.py`, `check-web.py`, `check_artifacts.py`.

**Metrics cut from the CV**

| Metric | What it measured |
| --- | --- |
| 41 skills | 31 core + 10 optional SKILL.md files |
| 3 agent roles | planner, orchestrator, critic |
| 9 orchestrator modules | Python package modules in `agent_foundry/` |
| 99 commits | Commits on default branch |

**Links.** `github.com/youcisla/Agent-Foundry` · npm `@youcisla/agent-foundry` · demo `youcisla-agents.vercel.app`.

---

## Zero-Trust Trader — an agent with no authority to act

**Pitch.** An MT5 research pipeline where the agent may look at everything and do almost nothing; its current
verdict is "no statistically significant edge today — standing down".

**Role.** Author. Stage 3 of a three-stage research arc (TradeBot → TradeBotV2 → this).

**Problem → approach → result.** Anyone can wire an LLM to a broker. The hard part is building something that
refuses to trade and proving the refusal was correct. Approach: two independent approvals per entry (human types
APPROVED; a separate bridge process returns a consent token with idempotency keys), AutoTrading off and
unreachable by the agent, JSONL audit trail. Result: the system refused its best candidate.

**Technical.** Python, MetaTrader 5, MCP bridge, JSONL audit, as-of slicing, real spread and commission per fill,
frozen holdout.

**Metrics kept in the CV (load-bearing).** 3,271 positions · 37.9% win rate · −0.431R average · profit factor 0.46 ·
best candidate z = +2.40 refused against a corrected bar of 3.92 over 576 hypotheses.

**Links.** `github.com/youcisla/Zero-Trust-Trader`. Lineage in `docs/LINEAGE.md`.

---

## UMMG — shared memory across model providers

**Pitch.** One localhost endpoint that makes Anthropic, MiniMax and Ollama stateless engines behind one
persistent brain, so switching model does not lose context.

**Technical.** SQLite event log, FAISS vector store, rolling summariser, context-packet builder with token
budgeting, Bearer auth, SSE streaming.

**Metrics cut from the CV.** 6 commits at time of reading (young repo). Endpoint `127.0.0.1:8787`.

**Links.** `github.com/youcisla/UMMG`.

---

## Automation — n8n workflows and scheduled jobs

**Pitch.** Content and market-video production that runs unattended: schedule in, published video out.

**Metrics cut from the CV (verbatim)**

| Metric | What it measured |
| --- | --- |
| 16 workflow exports | n8n JSON files across 5 repositories |
| 8 workflows / 262 nodes | FFPmeg-n8n content factory |
| 84 nodes | Largest pipeline: 28 Code, 11 publishing (Blotato), 3 LLM chains, ffmpeg render |
| 44 nodes | Series generator with `splitInBatches` and Telegram delivery |
| 36 nodes | Thumbnail variant fan-out |
| 17 nodes | Telegram bot: agent + structured-output parser gate before action |
| 67 nodes | Sora 2 master flow: 14 IF branches, 12 Google Sheets writes, 12 Gmail notifications |
| 49 nodes | AutoMusic assembly flow, 12 publishes |
| 32 nodes | AutoMusic song generation (Telegram trigger → DeepSeek agent) |
| 7 / 9 nodes | TradingTube crypto shorts / daily recap with Piper TTS → YouTube upload |
| 10 nodes | YouTube auto-repost worker with dedupe |
| 4 jobs | nightly repo refresh 06:00, runtime refresh 06:00, briefing 08:00, trading report 14:45 |

**Links.** `github.com/youcisla/FFPmeg-n8n`, `.../Sora2`, `.../AutoMusic`, `.../TradingTube`, `.../Lf9ihYoutube`.

---

## Chapter Zero Studio / LiveInsta AI

**Chapter Zero.** JSON in, finished video out: Kokoro TTS narration, ffmpeg transcode with SRT sidecar, generated
thumbnails, HyperFrames + GSAP render, optional upload via YouTube Data API v3. Channel: `@chapterzer`.
Repo `github.com/youcisla/YoutubeVids` (20 commits at reading).

**LiveInsta AI.** Groq Whisper transcribes speech in real time and an LLM generates in-language contextual chat
comments. Repo `github.com/youcisla/liveInsta`.

---

## Machine-learning prototypes

| Project | What | Detail cut from CV |
| --- | --- | --- |
| DiaPredict | Clinical diagnostic aid: risk stratification, cost regression, clustering, anomaly detection | 5 ML tasks; RandomForest, Ridge + RF, KMeans on PCA(3), IsolationForest; serverless deploy |
| ASL-AI | Sign-language alphabet recognition | from-scratch CNN 60×60 grayscale vs VGG16 transfer learning 224×224 RGB; Keras + Flask |
| DocuBrief | Document summarisation | GDPR-compliant anonymisation applied before any model call |

---

## Research practice

- **Daily briefing:** dated, cited summary from external sources on a fixed schedule; the pattern ships as the
  `autonomous-briefing` skill in Agent Foundry. Current job is failing (`AGENT_MEMORY_HOME: unbound variable`,
  24 consecutive failures) — fix before citing it live.
- **Scrapy:** psycholinguistic analysis of trending YouTube titles worldwide.
- **Streaming analytics:** Twitch / Kick / YouTube real-time dashboard (repo `N8N`).
- **Data platforms:** Bronze/Silver/Gold on HDFS (~29M trips, 2.8 GB; ~7.8 GB TLC parquet across legacy and
  modern schemas; 5 GB+ lake with Grafana/Prometheus/cAdvisor).

---

## Ways of working (portfolio "how I work" page)

Counts that were cut from the CV as activity metrics, kept here because they measure cadence, not impact.

| Measure | Value | Period |
| --- | --- | --- |
| Jira work items | 123 (49 Story, 32 Bug, 30 Task, 7 Sub-task, 2 Request, 2 Incident, 1 Subtask) | 2024-01 → 2026-10 |
| Jira closed/done | 105 (99 Done, 3 Closed, 2 Cancelled, 1 Cannot Reproduce) | same |
| Jira peak months | 2026-02 (17), 2025-12 (14), 2026-04 (13) | same |
| ServiceNow records assigned | 236 (44 Story, 35 Change Task, 2 Scrum task, 1 Requested Item readable via API) | as of 2026-11-08 |
| GitHub PRs authored | 137 on APOL + 112 elsewhere = 249 | 2024 → 2026 |
| Repositories owned | 119 (58 forks excluded) | — |
| Commit volume, key repos | Sentio 921, IT support hub 329, TradeBot 163, Agent Foundry 99, DataLakeHouse 65, AiFramework 62, Zero-Trust 44 | — |

ServiceNow field-level ACL blocks `short_description`, `state`, `priority` for this role — counts are readable,
descriptions are not. 10 rows are hidden by security constraints in the list view.

---

## Gaps — figures that would replace counts if measured

- `[IMPACT FIGURE NEEDED]` Scholarship office: how many staff use APOL daily; hours saved per award cycle.
- `[IMPACT FIGURE NEEDED]` Duplicate/invalid awards eliminated: count before vs after the integrity rebuild.
- `[IMPACT FIGURE NEEDED]` Applicants served per intake (volume through the MIF / iApply forms).
- `[IMPACT FIGURE NEEDED]` Migration review outcome: CSVs reconciled correctly, defects caught before go-live.
- `[IMPACT FIGURE NEEDED]` n8n automations: publishing hours saved per week; videos produced per month.
- `[IMPACT FIGURE NEEDED]` Sentio: cases completed; synthesis acceptance rate.
- `[IMPACT FIGURE NEEDED]` Agent Foundry: installs, downloads, external contributors.

None of these exist in any source touched during this build. They are the only numbers that could legitimately
replace the activity counts.
