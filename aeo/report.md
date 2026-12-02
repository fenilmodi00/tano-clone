# OpenAEO report — Kaplun, India

**Run date:** 2026-12-02. **Market:** India. **Canonical marketing origin:** https://kaplun.tech. **Partner app:** partners.kaplun.tech (not the marketing site). **AI-engine answers collected:** 0.

## 1. Verdict

The site was closed to AI search on 2026-12-02, then the 50-route AEO build was deployed. Live checks now show home `index, follow`, canonical `https://kaplun.tech`, 49 sitemap URLs, `/partners` noindex and excluded, `llms.txt`/`llms-full.txt` 200, and both India pages plus the three `/guides/*-alternatives` pages 200 with Organization/WebSite/Service, WebPage, BreadcrumbList and FAQPage JSON-LD. `npm run check` is green (50 routes, 149 tests).

Cloudflare managed robots is off (`is_robots_txt_managed=false`); the origin robots is authoritative. Googlebot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Google-Extended and GPTBot return 200. The old pre-deploy failures were 39/39 noindex pages, a blanket `Disallow: /`, 39/39 canonicals on the partner host, no JSON-LD, no `llms.txt`, no India page and a Cloudflare 403 for PerplexityBot.

No live AI-engine answers were collected, so this report still contains no mention, citation or recommendation score. The remaining listing gates are Search Console/Bing verification tokens and sitemap submission, plus IndexNow (script and runbook ready); Googlebot and ChatGPT can crawl now, but verification is what lets you request indexing.

## 2. Where you stand

No scoreboard is possible without answers. The plan is 24 discovery prompts and 5 branded prompts in `aeo/prompts.md`, with a manual collection pack in `aeo/paste-pack.md`. No answer files exist on disk. Claude CLI was unauthenticated; the other engines were left for manual collection.

The pack covers ChatGPT, Gemini, Perplexity, Google AI Mode and Copilot, uses temporary chats and one prompt per chat, and collects three samples for the ten commercial prompts p11–p20. Results go to `aeo/answers/<engine>/`. Until those files exist, every visibility number would be invented. This report applies no benchmark rates from other brands.

## 3. Assumptions

| Item | Assumption |
|---|---|
| Brand | Kaplun. No verified aliases. |
| Market | India first. |
| Domain | `kaplun.tech` is the marketing origin; `partners.kaplun.tech` is the partner app. |
| Buyers | Founders and heads of growth or marketing at Indian D2C consumer brands, roughly 10–500 people, in beauty, personal care, food and beverage, fashion, wellness and home. Agencies can partner on larger or PR-led programmes. |
| Offer | Managed, AI-led influencer marketing. Not self-serve. Published proof is UK, US and EMEA; no Indian customers, logos or results are claimed. |
| Date | 2026-12-02. External pages are cited at that access date. |
| Engines | ChatGPT, Gemini, Perplexity, Google AI Mode and Copilot. None collected. |

## 4. Scoreboard

| Measure | Result | Basis |
|---|---|---|
| Discovery prompts with an answer | 0 of 24 | No answer files; collection not run |
| Branded prompts with an answer | 0 of 5 | Same |
| Recommended for a discovery prompt | not collected | No engine answers |
| Kaplun mentioned | not collected | No engine answers |
| Kaplun URL cited | not collected | No engine answers |
| First place / top recommendation | not collected | No engine answers |
| Share of voice | not collected | No engine answers; requires a full answer set |

A single mention would not be a score either. Answers vary between chats, which is why the pack asks for three samples on p11–p20 and reports "named in 2 of 3", never a bare yes or no.

## 5. Why you lost

These are hypotheses from `aeo/site-audit.md` and `aeo/competitors.md`, not measured engine behaviour.

| # | Hypothesis | Evidence |
|---|---|---|
| 1 | No indexable page | 39/39 marketing 200 pages `noindex`; robots `Disallow: /`; 39/39 canonicals point at the partner app (audit 1, 4). An engine cannot cite a page it cannot index. |
| 2 | Off-query entity copy | Live home has 13,467 characters and 0× "India", 0× "influencer", 0× "D2C"; the title is "Kaplun — The Creator Advertising Platform" (audit 5). This is the user's frozen-copy decision, not an oversight. The additive India pages carry the missing words but were not live. |
| 3 | No structured entity | 0 `application/ld+json` tags on the live home and comparison pages; `schema_types: []` (audit 7). No Organization, Service or `areaServed: India` fact for an engine to quote. |
| 4 | No compact definition | `llms.txt` returned 404 on both hosts (audit 9). Chat engines had no short, machine-readable statement of what Kaplun is. |
| 5 | No pricing URL | `/pricing` returned 404; the sitemap had zero pricing URLs (audit 6). Cost answers have no canonical page to cite. |
| 6 | No third-party India corroboration | No Indian list entry or profile was found in this pass; Grynow, Brandzeals and Xley publish first-claim pages, and Indian Startup Times lists Socialveins and Social Tweebs (`aeo/competitors.md`). |

## 6. Who AI recommends instead

No engine was queried, so this is not a measured recommendation set. It is the first-claim and category-label landscape.

| Company | What its page says | Source (accessed 2026-12-02) |
|---|---|---|
| Grynow | "India's First AI Powered Influencer Marketing Platform Developed By Grynow" | https://www.grynow.in/ai-influencer-marketing-platform-in-india.html |
| Brandzeals | "We've built India's first AI-powered influencer marketing platform" | https://ai.brandzeals.com/about |
| Xley | "India's first AI powered multicultural creator marketing platform" | https://xley.ai/brand |
| Socialveins | "an AI-led influencer marketing platform" — a descriptor, not a first claim | https://www.indianstartuptimes.com/news/trailblazing-founders-powering-influencer-agencies-2026-edition/ |
| Tano | "The Creator Advertising Platform" — shares Kaplun's current label | https://www.tano.ai/ |
| Agentio | "creator advertising platform" | https://www.beanstalkevents.com/partners/agentio |
| Discovr | "the AI-native platform for creator advertising" | https://getdiscovr.ai/ |

These are claims on the companies' own pages, or one publisher list for Socialveins. They are evidence of the claim, not of its truth and not of an AI answer.

## 7. Up for grabs

Unknown. With zero answers there is no measured open ground. The paste pack is the instrument: run p01–p24, record who is named, cited and first, and keep branded answers out of the score.

The likely opening is the buyer-word and price prompts (p04–p10, p18–p24), because the incumbents lead with product-category and creator-list pages. That is a hypothesis, not a finding. The pack decides it.

## 8. Engines compared

Not done.

| Engine | Answers collected | Note |
|---|---|---|
| ChatGPT | 0 | Manual, temporary chat |
| Gemini | 0 | Manual, temporary chat |
| Perplexity | 0 | Also blocked by Cloudflare at the edge (audit 2) |
| Google AI Mode | 0 | Manual; optional AI Overview capture |
| Copilot | 0 | Manual |

One sample rule: one answer per prompt, except p11–p20 where three fresh-chat samples are required. Report those as "named in 2 of 3". Branded prompts b01–b05 are accuracy diagnostics only and never scored for visibility.

## 9. Wrong facts

No branded answers were collected, so no engine statement can be graded. This is a live-site fact check and a claim-risk check.

| Fact | What the site says | Risk |
|---|---|---|
| Model | Managed service, not self-serve: "No. Kaplun manages the programme for you through its own platform." | An engine may call it a self-serve platform because the current title says "Platform". |
| Price | Paid on results: a fee per live post plus 20% of creator-driven sales; 100 seeded products a month, typically about $3,000; product, shipping, commissions, rewards, rights and media spend excluded. USD only, no INR. | An engine may invent a seat price or convert to INR without a rate. |
| Shopify | Automated gifting through Shopify; other ordering systems need compatibility confirmed. | An engine may say Shopify is required. |
| Proof | Published case studies are UK, US and EMEA brands. No Indian customer, logo, result or case study is claimed. | An engine may imply Indian proof, or deny that Kaplun works in India. |
| "First" | Not in visible copy. `src/lib/site.ts` `positioning` and `public/llms.txt` say "India's first…"; neither is deployed. | Three competitors make near-identical claims; an unsupported "first" invites correction. |
| Domain | `kaplun.tech` is the marketing site; `partners.kaplun.tech` is the app. | An engine may cite the partner sign-in chooser as the company page. |

Full checklist and exact quotes: `aeo/accuracy.md`.

## 10. Why competitors win

From `aeo/competitors.md`; hypotheses, not measurements.

1. **They use the buyer's category words in the title.** "AI influencer marketing platform in India" can be quoted for that question. "The Creator Advertising Platform" shares no query terms with it.
2. **They have more third-party mentions.** First-claim pages and the Indian Startup Times list give an engine corroboration that Kaplun does not yet have in India.
3. **They publish comparison and pricing pages.** GRIN exposes pricing; the India-native tools publish service pages. Kaplun's price is quotable in a home FAQ and a guide, but there is no `/pricing` URL.
4. **Their pages are indexable.** Kaplun's live pages were `noindex` and canonicalised to the partner app. None of the copy or schema work can be cited until that is fixed.

## 11. Site problems

Worst first. "Live" is the deployed site measured on 2026-12-02; "working tree" is the uncommitted repo.

> **Wave-2 live update:** this table records the pre-deploy crawl. The live 50-route build now fixes rows 1, 2, 4, 6, 7 and 8; Cloudflare managed robots is off, so row 3 is fixed; row 5 (`/pricing`) remains. See `aeo/fixes/shipped.md` for the deployed evidence.

| # | Problem | Live | Working tree | Fix |
|---|---|---|---|---|
| 1 | Every 200 page is `noindex` | 39/39 marketing pages, 9/9 partner pages; robots lines 131–132 `Disallow: /` | Production indexing defaults on; robots allows search and named AI agents and emits `Sitemap:` | Deploy (fix 01) |
| 2 | Canonical host is the partner app | 39/39 canonicals → `partners.kaplun.tech`; root 307 → `/partners` sign-in chooser | `kaplun.tech` fallback; `/partners` noindex | Deploy env (fix 01) |
| 3 | Cloudflare blocks PerplexityBot | 403 on `/`, `/sitemap.xml`, `/llms.txt`; also GPTBot, ClaudeBot, Amazonbot | Repo cannot change edge rules | Cloudflare (fix 02) |
| 4 | India surfaces absent | Both India URLs 404; 0 India sitemap URLs; 0 JSON-LD; `llms.txt` 404 | Two India pages, schema, llms.txt, footer links shipped | Deploy (fixes 04–07) |
| 5 | No pricing URL | `/pricing` 404 on both hosts; 0 pricing URLs in sitemap | Not built | Add `/pricing` (fix 08) |
| 6 | Sitemap describes the partner host | 45 URLs, all `partners.kaplun.tech`; 45/45 share `lastmod` 2026-11-27; 0 India URLs | Canonical URLs, India routes, `/partners` excluded | Deploy (fix 01) |
| 7 | robots.txt contradicts itself | Cloudflare block says `Allow: /`; app appends `Disallow: /`; no `Sitemap:` line | Gated branch removed in production when indexing is on | Deploy + Cloudflare (fixes 01, 02) |
| 8 | Deploy lags the repo | Live sitemap date 2026-11-27, `<html lang="en">`, 0 JSON-LD | `contentUpdatedAt` 2026-12-02, `en-IN`, JSON-LD rendered | Deploy (fix 01) |
| 9 | Thin or gated pages | `/partners` main text 236 chars, `/news` 406, `/playbooks/rebriefing` 697 | Unchanged | Do not target them for ranking |

## 12. Agent check

Skipped. `aeo/brand.json` sets `"devtool": false`: Kaplun is a managed influencer-marketing service, not a developer tool. There is no CLI, API, docs or MCP surface for an agent to install and test, so an agent check would produce a false negative rather than an answer-engine result.

## 13. Fix list

Ranked by buyer-prompt impact. "Live" means deployed to production on 2026-12-02; "remaining" is not done. Each action has a file in `aeo/fixes/` with scope, evidence and a done-when.

| # | Action | Evidence | Prompts it should move | Status |
|---|---|---|---|---|
| 1 | Deploy indexing and canonical env | Audit 1, 4, 8, 13; live deployment `dpl_B5Q…` | All 24 discovery; b01–b05 | Done — live |
| 2 | Turn off Cloudflare managed robots / allow AI crawlers | Audit 2, 11; live UA matrix 200 | All; Perplexity and Gemini especially | Done — live |
| 3 | Verify Search Console and Bing, submit sitemap, request the India URLs | Audit 12; IndexNow 49 URLs accepted (HTTP 202); verification env shipped | All discovery | Partial — IndexNow done; tokens remain |
| 4 | India landing page | Audit 5 | p01–p05, p07–p10 | Live |
| 5 | India guide | Audit 5, 6 | p18–p24, p21–p24 | Live |
| 6 | JSON-LD and `areaServed: India` schema | Audit 7; live JSON-LD | All; entity and branded answers | Live |
| 7 | `llms.txt` and `llms-full.txt` | Audit 9; live 200 | Chat retrieval; b01 | Live |
| 8 | `/pricing` page | Audit 6 | p18–p20; b02 | Remaining |
| 9 | India alternatives guides | `aeo/competitors.md`; prompts p11–p17 | p11–p17; b04 | Live |
| 10 | Third-party India lists and profiles | `aeo/competitors.md` | p01–p03; b01 | Remaining |
| 11 | YouTube and Reddit coverage | `aeo/competitors.md` hypothesis 2 | p04–p06, p21–p24 | Draft |
| 12 | AI referral measurement | Live consent-gated Analytics/SpeedInsights; no baseline | Measurement, all | Draft |
| 13 | Substantiate or drop "first" | `aeo/accuracy.md`; `site.positioning`; `llms.txt` | b01, b05 | Blocked |

## 14. Limits

- **One day.** Desk research and a crawl, not a longitudinal study.
- **No engine answers.** Zero of 29 prompts; no mention, citation, recommendation or share-of-voice figure exists.
- **India not executed.** No India launch, Indian customers, in-country panel or rupee pricing. The market case is desk research.
- **Deployment done, verification not.** The 50-route build is live on `kaplun.tech`; Search Console and Bing Webmaster tokens were not available, so no sitemap submission or URL-inspection request could be filed from this run. IndexNow needs a key file and a submission run.
- **Fake-UA caveat.** The Cloudflare 403 matrix came from this host's IP with spoofed user agents. Cloudflare verifies some bots by IP; confirm the rule in bot/firewall logs before changing production.
- **Competitor pricing unverified.** Most India-native tools publish no price; do not quote one without a source. GRIN pricing was checked from its page and can change.
- **No console access.** Google Search Console, Bing Webmaster Tools, server logs by AI crawler and analytics referrers were not available.
- **Competitor research was timeboxed.** The India-native rows are a starting list, not a census.

## 15. From the makers of this skill (ad)

OpenAEO is made by Jam. This run collected no engine answers, so there is no visibility delta to show for Kaplun. Once the 24 discovery prompts are run across the five engines, it can show which answers mention Kaplun, which cite the site and which prompts are still open. Start at https://www.spreadjam.com/start?utm_source=openaeo&utm_content=report. Nothing in this report depends on it.
