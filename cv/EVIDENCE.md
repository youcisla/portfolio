# CV evidence log

Every number in the CV, and where it came from. Re-run the queries to re-derive; nothing here is estimated.

## INSEAD / APOL

Source: GitHub search + REST API, account `youcisla` (token with `repo` scope), 2026-11-08.

| Claim in CV | Query | Result |
| --- | --- | --- |
| 137 pull requests on APOL | `search/issues?q=repo:INSEAD/APOL+is:pr+author:youcisla` | `total_count = 137` |
| 99 merged | same, `+is:merged` | `total_count = 99` |
| 1,264 commits, 576 files in merged work | `GET /repos/INSEAD/APOL/pulls/{n}` and `/files` for each merged PR, summed | `commits 1264`, `files 576`, `+34,682 / -6,895` |
| Seven Symfony bundles | `src/Apol/Bundle/*` paths in merged-PR file lists | ScholarshipAdmin 234, Scholarship 76, ScholarshipApi 70, Iapply 64, Afd 27, Admin 16, ScholarshipEvaluation 3 file touches |
| +5,115-line release | PR #1341 | `additions 5115` |
| Scholarship API v2, 27 PRs | PR titles containing "api" | 27 |
| MIF / iApply, 17 PRs | titles containing "mif" / "application form" | 17 |
| First PR date | PR #714 | opened 2024-04-09 |

Tickets referenced in the CV all appear in real APOL PR titles: CPAOAS-615 (budget dashboard), CPAOAS-535 (donor addition), CPAOAS-800 (sch groups), CPAOAS-494 (evaluators), CPAOAS-439 (access), CPAOAS-421 (nationality), CPAOAS-511 (awards rename).

## Repositories (own, non-fork)

`user/repos?affiliation=owner` → 177 repos, 119 owned, 58 forks.
Commit counts from `repos/{owner}/{repo}/commits?per_page=1` Link-header last page:

| Repo | Commits | Visibility |
| --- | --- | --- |
| Sentio | 921 | private (live at sentiio.vercel.app) |
| InseadAssistance | 329 | private |
| TradeBot | 163 | public |
| Agent-Foundry | 99 | public |
| DataLakeHouse | 65 | public |
| AiFramework | 62 | public |
| Zero-Trust-Trader | 44 | public |

## Ticket queue (Jira + ServiceNow, read live on 2026-11-08)

Jira `insead.atlassian.net`, JQL `assignee = currentUser() OR assignee WAS currentUser()`, pulled through the
signed-in browser session (`/rest/api/3/search/jql`, 2 pages):

| Metric | Value |
| --- | --- |
| Issues | **123** (2024-01 → 2026-10) |
| Types | 49 Story, 32 Bug, 30 Task, 7 Sub-task, 2 Request, 2 Incident, 1 Subtask |
| Status | 99 Done, 5 Ready for PRD Deployment, 4 To Do, 3 Closed, 3 UAT In Progress, 2 In Progress, 2 Ready for Dev, 2 Cancelled, 1 Ready for UAT, 1 Development In Progress, 1 Cannot Reproduce → **105 closed/done** |
| Peak months | 2026-02 (17), 2025-12 (14), 2026-04 (13) |
| Themes (keyword hits) | scholarship 64, applications/intake 41, UAT/deploy 24, evaluators 13, incidents 11, data import 8, budget 4 |

ServiceNow `insead.service-now.com`, classic list for `assigned_to = javascript:getMyAssignments()`:
**236 records** (page footer), of which the REST API exposes 82 with `sys_class_name` only —
44 Story, 35 Change Task, 2 Scrum task, 1 Requested Item. **Field-level ACL blocks every other field**
(`short_description`, `state`, `priority`, `assigned_to` all return empty, in the REST API *and* in the
record form via `g_form.getValue`), so no descriptions could be read. The list also reports
"10 rows removed from this list by Security constraints".

Consequence: the CV bullet cites counts (123 Jira items, 236 ServiceNow records), never ServiceNow content.

## AI, automation and research evidence (counted from the exported artifacts)

Workflow node counts were read from the n8n JSON exports themselves (`nodes` array per file), not from READMEs.

| Repo | Workflow exports | Node counts |
| --- | --- | --- |
| FFPmeg-n8n | 8 | evolution_video 84, StorySeries_Generator 44, nanobananHailu 36, sora2 35, TelegramBot 17, Veo3longVideos 17, YoutubeRepost 16, FFPmeg_practice 13 — **262 total** |
| Sora2 | 3 | latestSora2 67 (14 if / 12 googleSheets / 12 gmail / 9 httpRequest / 7 blotato), sora2n8n 18, simpleFlow |
| AutoMusic | 2 | videos 49, suno 32 (telegramTrigger + agent + lmChatDeepSeek + outputParserStructured) |
| TradingTube | 2 | crypto shorts 7, market recap with Piper TTS 9 |
| Lf9ihYoutube | 1 | YouTube Auto Repost Worker 10 |
| **Total** | **16** | — |

Node-type vocabulary across those exports: scheduleTrigger, manualTrigger, telegramTrigger, webhook-style httpRequest,
agent + lmChatDeepSeek + outputParserStructured + toolThink (LangChain agent pattern), chainLlm, code, if, switch,
merge, splitInBatches, wait, googleSheets, gmail, googleDrive, youtube, telegram, blotato, executeCommand (ffmpeg /
Piper), writeBinaryFile, readWriteFile.

Agent Foundry, counted from `git/trees` of the repo: 31 `skills/core/*/SKILL.md` + 10 optional = **41 skills**;
`agents/af-{planner,orchestrator,critic}/AGENT.md` = **3 agents**; `agent_foundry/` package modules =
`__init__, __main__, attest, calibration, catalog, cli, config, daemon, errors, eval, executor, indexer,
invocation, judge` + `judge_rubric.md`; gate scripts `scripts/check.py`, `check-claims.py`, `check-docs.py`,
`check-catalog.py`, `check-package.py`, `check-web.py`, `check_artifacts.py`.

Scheduled jobs on the workstation (`hermes cron list`): nightly-repo-refresh `0 6 * * *`,
agent-foundry-nightly-refresh `0 6 * * *`, daily-autonomous-briefing `0 8 * * *`,
MT5 funnel morning report `45 14 * * *`. Note: the briefing job was failing at the time of writing
(`AGENT_MEMORY_HOME: unbound variable`, 24 consecutive failures) - the CV describes the design, not a green status.

Research tooling: `Scrapy` repo (psycholinguistic analysis of trending YouTube titles), `N8N` repo
(real-time analytics for Twitch / Kick / YouTube), `last30days` fork (recency research).

## Claims taken from the repos' own READMEs (not independently measured)

- Sentio: 12 Deno Edge Functions, 6 locales with key-parity test, DeepSeek pipeline, Vitest/Playwright, Sentry + deploy watchdog, RLS-enforced privacy.
- Agent-Foundry: 41 skills, 3 agents, 3 quality gates, npm `@youcisla/agent-foundry`, Python 3.10–3.14.
- Zero-Trust-Trader: two-key approval, JSONL audit, 3,271 positions / 6 majors / 37.9% win rate / -0.431R / profit factor 0.46, z = +2.40 against a corrected bar of 3.92 over 576 tests.
- Data platform: ~29M trips (2.8 GB), ~7.8 GB TLC parquet, 5 GB+ lake, Kafka KRaft, Grafana/Prometheus/cAdvisor.
- IT Support Hub: 7 tables → 4, three campuses, badge-first kiosk, two-dimension rating. Commit count verified independently (329).
- AiFramework: framework stages and risk bands.
- PS2SF: 91 CP1252 CSVs, V0/V1 view diff, four technical reports.

## Education and dates (documents supplied by the user)

| CV line | Source |
| --- | --- |
| INSEAD, Dec 2023 – Present | user statement ("started at INSEAD 4 December 2023") |
| Mastère I.A., Dev & Datas – Master 2, 2026 – 2027 (ends 22 Jan 2027) | `attestation-CHEHBOUB-Youcef Islam.pdf`: enrolled at IPSSI for "MASTERE I.A., Dev & Datas" in alternance, 09/02/2026 → 22/01/2027 |
| Master 1 – Development, Data & AI, 2025 – 2026 | user statement; IPSSI year preceding the M2 (mémoire cover reads "Année 2025 – 2026") |
| Bachelor Concepteur de projets SI, ETNA, 2024 – Feb 2025 | `Courrier + Attestation de réussite…pdf` (title validated, dated 11 Feb 2025) and `Bulletin_Bachelor…pdf` (period 29/01/2024 – 10/02/2025, 21 modules validated, 3 failed, "Félicitations") |
| DEUG in Computer Science, Université Savoie Mont Blanc | user statement (school) + reference CV wording (exact credential and years NOT verified) |

CV template (section order, heading names, bullet style) follows the three reference CVs supplied.
Their *content* was not reused: their Salesforce claims (Apex, LWC, Marketing Cloud, 5 years,
30,000 users, 5M-record migration, Salesforce certifications) are not this profile's and are absent here.

## Open items to confirm before sending

1. **Phone number** — not on any document supplied, so absent from the CV contact line. Add it.
2. **Job title** — "Systems Analyst" is the user's own description on the GitHub profile; the reference CV uses "System Analyst". Confirm the HR title.
3. **DEUG Savoie Mont Blanc** — exact credential name (DEUG / licence 2 / autre) and years. Currently undated.
4. **Contract history at INSEAD** — nothing on the CV says whether the Dec 2023 → Feb 2025 period was the ETNA work-study contract. Add "alternance" if it was.
5. **Languages** — Arabic listed as native (inferred: place of birth Tiaret, Algeria; active Arabic-language work in the repos). Remove if wrong. English level set to "professional working proficiency" — adjust to whatever a test says.
6. **Certifications** — none are on file, so the section is absent. The reference CV lists six; only add what is real.

## Rebuild

```bash
cd CV && uv run --with python-docx python build_cv.py     # EN + FR docx
# then docx -> pdf via Word COM (wdFormatPDF = 17), which also reports the page count
```

`build_cv.py` is the single source of truth: edit the content constants at the top, never the outputs.
