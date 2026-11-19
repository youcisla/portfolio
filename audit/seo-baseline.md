# SEO baseline — youcef-chehboub.vercel.app

Captured 2026-11-19. Every statement below comes from a command whose output is in this file or in the referenced artifact.

## 1. Crawl parity: what a crawler receives

`node scripts/seo-crawl.mjs` reads the prerendered build; `--base https://youcef-chehboub.vercel.app` reads the deployed site with a Googlebot user agent.

**Build (local, after this pass): PASS, 6 routes**

| Route | Words | h1 | Description | Title |
|---|---|---|---|---|
| `/` | 641 | 1 | 181 | Youcef Chehboub — AI Engineer and Full-Stack Developer |
| `/experience/` | 326 | 1 | 164 | Experience — Youcef Chehboub, AI and Platform Engineer |
| `/stack/` | 1147 | 1 | 139 | Stack — languages, tools and contribution history |
| `/work/sentio/` | 178 | 1 | 172 | Sentio — multi-agent mediation, case study |
| `/work/agent-foundry/` | 193 | 1 | 155 | Agent Foundry — skills, roles and quality gates |
| `/work/tradebot/` | 185 | 1 | 162 | TradeBot — a trading system measured over 1,074 positions |

**Deployed site (as of capture): FAIL, 6 routes.** Every route served the same title `Youcef Chehboub — AI Engineer, Full-Stack Developer, Automation Engineer`, `og:url` pointing at `/`, and two `h1` elements. The deployed HTML predates this pass.

Artifacts: `audit/seo-crawl-local.json`, `audit/seo-crawl-live.json`.

## 2. Two defects found and fixed

1. **One title for six URLs.** `scripts/prerender.mjs` replaced only the canonical. It now injects title, description, `og:title`, `og:description`, `og:url`, `twitter:title`, `twitter:description` and JSON-LD per route, from `scripts/seo.mjs`.
2. **Two `h1` per page.** The migration-era `<noscript>` block in `index.html` carried its own `<h1>`. The pages are prerendered now, so the block was removed; one `h1` per route, verified by the crawl checker.

## 3. Index presence

Searches run through the `web` channel of agent-reach (Exa-backed, **not** Google):

- `Youcef Chehboub AI engineer` — top results: an exa.ai library page, several unrelated LinkedIn profiles. The site is absent.
- `youcef-chehboub.vercel.app` — site absent; other people's `vercel.app` portfolios rank instead.

**Limit:** this is not Google. Absence here is a leading indicator of non-indexation, not proof of it. Confirmation requires Google Search Console, which is not verified for this domain.

## 4. Field data

`PageSpeed Insights API` returned `429 Quota exceeded ... consumer 'project_number:583797351490'` for the anonymous quota. No CrUX field data was retrieved. A keyed PSI call is required.

## 5. Instruments added in this pass

- `public/<key>.txt` + `scripts/indexnow.mjs` + `npm run seo:indexnow` — pushes all six URLs to Bing/Yandex and the other IndexNow endpoints after a deploy. Key: `ef023aaeb1f589fa29b6b72e2bb2055e`, served at `/<key>.txt`.
- `scripts/seo-crawl.mjs` + `npm run seo:crawl` — crawler-eye check of titles, canonicals, `og:url`, JSON-LD, `h1` count, `noindex`, word count and duplicate titles. Exits non-zero on failure.
- `tests/e2e/seo.spec.ts` — Playwright gate that fails if any route reuses a title or misses a description, canonical, `og:url` or JSON-LD.
- `dist/llms.txt` — generated from the same route metadata.

## 6. What is blocked on you

| Item | Why it blocks | What is needed |
|---|---|---|
| Google Search Console | No verification token in the repo; unknown index status | Domain or HTML-file verification |
| Bing Webmaster Tools | Same | Verification, or import from GSC |
| PSI / CrUX field data | Anonymous quota exhausted | A Google API key |
| Phase 1 keyword targeting | Guessing without query data is what this plan exists to avoid | GSC performance export, 3 months |

## 7. How we will know this worked

- `node scripts/seo-crawl.mjs --base <production>` returns PASS, which can only happen after the deploy.
- Search Console shows six indexed URLs, or names the ones it rejected.
- Impressions appear for at least one query that is not the brand name.
- IndexNow returns `200` or `202` after the first post-deploy run.

If the site is still absent from Google for its own name four weeks after indexing is confirmed and the sitemap is submitted, the cause is not on-page: it is authority (no referring domains) and it will need links, not more metadata.
