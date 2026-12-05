# OpenAEO report — Kaplun, India

> **Newer run (2026-12-05):** Google AI Mode was collected; see
> [`report-2026-12-05.md`](./report-2026-12-05.md) and [`listing-plan.md`](./listing-plan.md).
> This 2026-12-03 report is kept as the baseline.

**Run date:** 2026-12-03. **Market:** India. **Canonical marketing origin:** https://kaplun.tech. **Partner app:** partners.kaplun.tech (not the marketing site). **AI-engine answers collected:** 0. **Web-search backtest:** 10 prompts.

## 1. Verdict

Google and ChatGPT can now crawl the site, but a search-backed answer engine still cannot find it for the buyer's question: `kaplun.tech` appeared in **0 of the top 10 results for all 10 prompts tested**, including the three alternatives queries its own guides target. No AI-engine answer was collected (0 of 29), so no mention or recommendation rate exists. The gap is selection and corroboration, not crawlability.

In the working tree, `/pricing` now exists with plain-text prices, every route allows full snippets, and the unverified "first" claim is gone from the machine-readable copy. None of it is deployed yet.

## 2. Where you stand

No AI-engine answers, so the visibility numbers cannot be computed. The only measured proxy is the web-search backtest.

| Measure | Result | Basis |
| --- | --- | --- |
| Pages a search-backed engine can retrieve | Brand query: home + one guide | `"Kaplun" influencer marketing india`, 2026-12-03 |
| Buyer prompts where `kaplun.tech` ranks top 10 | 0 of 10 | p01, p04, p11, p12, p13, p15, p18, p19, p21, p24 |
| Discovery prompts with an AI answer | 0 of 24 | No engine answers collected |
| Branded prompts with an AI answer | 0 of 5 | Same |

For scale, Jam's published case studies describe a category leader named in about 29% of tracked answers, a strong niche brand at 16.7%, a rarely-named brand at 8.9%, and a new brand at 0 of 720. Those are examples from Jam's audits, not targets, and they are mention rates. This run cannot place Kaplun on that scale because it has no answers.

## 3. Assumptions

| Item | Assumption |
| --- | --- |
| Brand | Kaplun. No verified aliases. |
| Market | India first. |
| Domain | `kaplun.tech` is the marketing origin; `partners.kaplun.tech` is the partner app. |
| Buyers | Founders and heads of growth or marketing at Indian D2C consumer brands, roughly 10–500 people, in beauty, personal care, food and beverage, fashion, wellness and home. |
| Offer | Managed, AI-led influencer marketing. Not self-serve. Published proof is UK, US and EMEA; no Indian customers, logos or results are claimed. |
| Date | 2026-12-03. External pages are cited at that access date. |
| Engines | ChatGPT, Gemini, Perplexity, Google AI Mode, Copilot and Claude. None collected. |
| Backtest | Firecrawl web search (a third-party index), not Google and not an AI answer. |

## 4. Scoreboard

| Measure | Result | Basis |
| --- | --- | --- |
| Recommended in a discovery answer | not collected | 0 answers |
| Mentioned in a discovery answer | not collected | 0 answers |
| Own site cited in an answer | not collected | 0 answers |
| First place | not collected | 0 answers |
| Share of voice | not collected | 0 answers |
| Top-10 web presence, 10 buyer prompts | **0 of 10** | Backtest, 2026-12-03 |
| Live pages indexable | 39 of 40 crawled returned 200; 0 noindex | Site check, 2026-12-03 |
| Own site cited in a search result for those prompts | 0 of 10 | Backtest |

The words gap cannot be computed without answers. On the web index it is visible in another form: the home page contains 0 occurrences of "India", "influencer" and "D2C", so it shares no query terms with the questions buyers type.

## 5. Why you lost

AI-answer labels need answers, so none are assigned. The measured causes are below.

| Cause | Label it would become | Count | Evidence |
| --- | --- | --- | --- |
| The site does not rank for the buyer question | Not in the running | 10 of 10 | Backtest, 2026-12-03 |
| No canonical price URL live | Cited, not picked (price pages) | 1 live page | `/pricing` 404; p18–p20, b02 |
| No third-party India corroboration | Not in the running | 10 of 10 result sets | Top 10s are lists, Reddit, Quora, press; no Kaplun |
| Competitor/owned comparison pages outrank it | Not in the running | 1 of 10 | KlugKlug at #4 for its own vs query |
| Sitemap dates carry no information | Technical | 49 of 49 URLs | One `lastmod` date, 2026-12-02 |

The largest single cause is **not in the running**. The pages exist; the retrieval layer does not pick them.

## 6. Who AI recommends instead

Not measured. This is who **ranks** for the same questions, not who an engine recommends ([backtest](backtest-2026-12-03.md)):

| Query type | Pages that ranked | Note |
| --- | --- | --- |
| Category best (p01) | kofluence.com, revenuebase.ai list, vitaay.ai, influish, modash, upfluence, opa.marketing, pickmyad, influcollabs | A listicle and vendor blogs own the result set |
| Buyer persona (p04) | modash finder, influencermetric, castclue, Reddit, Feedspot, collabstr | Creator-finding pages, not managed-service pages |
| Alternatives (p11–p13) | Reddit, G2 alternatives pages, Quora, agency blogs, the competitor's own site | Influencer.in did not rank for its own alternatives query either |
| Versus (p15) | KlugKlug LinkedIn, storyboard18, **klugklug.com (#4)**, netinfluencer | No vendor-neutral comparison |
| Price (p18–p19) | Cost guides, Reddit, Quora | No platform owns the answer |
| How-to (p21, p24) | Guides, LinkedIn, Instagram, charm.io/agilitypr | No managed-service vendor |

Untracked names that appear repeatedly and are worth watching: qoruz, swaykart, hypee, influencerbazaar, creloai, modash, upfluence, kofluence. None is in `brand.json` yet.

## 7. Up for grabs

No AI-answer set, so open ground is measured only on the web index. Price and how-to queries have no vendor-owned answer in the top 10: the results are cost guides, Reddit and Quora. That is the opening the new `/pricing` page and the existing India guide are aimed at. A vendor that publishes the clearest answer to "what should I budget" and "how do I track which creators drive sales" has a page nobody else has built for India.

## 8. Engines compared

| Engine | Answers collected | Note |
| --- | --- | --- |
| ChatGPT | 0 | Manual temporary chat; not run |
| Gemini | 0 | Manual; not run |
| Perplexity | 0 | Manual; not run |
| Google AI Mode | 0 | Manual; not run |
| Copilot | 0 | Manual; not run |
| Claude | 0 | `claude` CLI installed but not logged in; no API key |

No app-vs-API or country spot checks were possible. The backtest is a web index, not an engine answer; it is reported as a proxy and never as a mention rate.

## 9. Wrong facts

No branded answers were collected, so no engine statement can be graded. Three source-level fixes were made:

| Fact | Before | After |
| --- | --- | --- |
| "India's first AI-led…" | In `site.positioning` (JSON-LD `serviceType`) and both `llms.txt` files | Removed; replaced with "managed, AI-led influencer marketing for Indian D2C brands" |
| Price URL | `/pricing` 404 live | `/pricing` built in the working tree with the published model and exclusions |
| Brand name collision | Not listed | `Jeannette Kaplun` added to `not_confused_with`; a brand query returns her profile at #3 |

Remaining risk: the visible tagline is "The Creator Advertising Platform" and the home page contains 0 "India", "influencer" and "D2C". That was a deliberate copy decision; the India pages carry the missing words, but an engine that only reads the home page still has no India claim to quote.

## 10. Why competitors win

From `aeo/competitors.md` and the backtest:

1. **They are on the list pages.** revenuebase, influish, qoruz, vitaay, swaykart and hypee publish "best platforms in India" pages that name vendors. Kaplun is not on any of the ones that ranked.
2. **They have an owned comparison surface.** KlugKlug ranks #4 for "KlugKlug vs Influencer.in" through its own site and earned coverage. Kaplun has four compare pages, none for the KlugKlug vs Influencer.in question.
3. **Reddit and Quora rank for the buyer question.** Reddit appears in 7 of 10 result sets and Quora in 3. Kaplun is absent from those threads.
4. **They use the buyer's category words in titles.** "AI influencer marketing platform in India" can be matched directly; "The Creator Advertising Platform" cannot.
5. **They have more third-party corroboration.** Press, LinkedIn posts and G2 pages give an engine something to check the brand against.

## 11. Site problems

Worst first. "Live" is the deployed site measured on 2026-12-03; "working tree" is this repo.

| # | Problem | Live | Working tree | Fix |
| --- | --- | --- | --- | --- |
| 1 | No pricing URL | `/pricing` 404; 0 pricing URLs in the sitemap | `/pricing` 200 with plain-text prices, FAQPage, footer and India-page links, sitemap priority 0.9 | Deploy |
| 2 | Buyer pages do not rank | 0 of 10 top-10 queries | Content unchanged; internal links added to `/pricing` | Third-party lists and comparison coverage (fix 4–6) |
| 3 | Sitemap dates carry no signal | 49 of 49 URLs share `lastmod` 2026-12-02 | Unchanged | Add a real per-route updated date |
| 4 | Stale dev host in the index | `site:kaplun.tech` returned `dev.kaplun.tech` with unrelated "Kimi" content; host 502 | Repo cannot change DNS/hosting | Remove or repoint the subdomain, then request removal |
| 5 | Search Console control not verified | No verification token in the deployment | Env hooks exist | Verify, check Settings → Search generative AI, submit sitemap |
| 6 | Bing/Copilot not verified | No Bing token | Env hook exists; IndexNow key live | Verify, submit sitemap, rerun IndexNow after deploy |
| 7 | Home copy off-query | 0× "India", 0× "influencer", 0× "D2C" in 13,594 characters | Frozen by decision | India pages carry the words; do not rewrite the home copy |
| 8 | `llms.txt` is not a Google lever | 200, 61 lines | Updated with `/pricing`, "first" claim removed | Keep for other engines; Google ignores it |

No crawl errors, no accidental `noindex`, no missing canonical and no thin pages other than the `/pricing` 404. The technical surface is in good shape.

## 12. Agent check

Skipped. `devtool: false`: Kaplun is a managed service, not a developer tool. No CLI, API, docs or MCP surface for an agent to install and test.

## 13. Fix list

Ranked by buyer-prompt impact. "Live" means deployed; "working tree" means in this repo but not live.

| # | Action | Evidence | Prompts it should move | Status |
| --- | --- | --- | --- | --- |
| 1 | Deploy the 51-route build: `/pricing`, `max-snippet:-1`, refreshed `llms.txt` | Section 11 rows 1, 8; `npm run check` green | p18–p20, b02; all pages for snippet display | Done in working tree; not deployed |
| 2 | Verify `kaplun.tech` in Search Console and confirm **Settings → Search generative AI** is set to Include | Google's eligibility rule; `aeo/google-ai-links.md` §3 | All discovery | Not done |
| 3 | Submit the 50-URL sitemap; request indexing for `/pricing`, both India pages and the three alternatives guides | Section 11 row 5 | All discovery | Not done |
| 4 | Verify Bing Webmaster Tools, submit the sitemap, rerun `npm run seo:indexnow` after deploy | Copilot uses Bing's index | p01–p24 | Partial: IndexNow ran for 49 URLs on 2026-12-02 |
| 5 | Get onto the list pages that actually rank: revenuebase.ai, influish, qoruz, vitaay, swaykart, hypee | Backtest p01, p11–p13 | p01–p03, p11–p13 | Not done |
| 6 | Answer the Reddit and Quora threads that rank for p04, p12, p13, p18, p19, p24 | Backtest; Jam data: Reddit 23% of cited sources | p04, p12, p13, p18, p19, p24 | Not done |
| 7 | Build a KlugKlug vs Influencer.in section in the KlugKlug alternatives guide | p15: KlugKlug #4, no neutral comparison | p15 | Draft |
| 8 | Remove or repoint the stale `dev.kaplun.tech` entry | Backtest §"What else the checks found" | Brand accuracy, b01 | Not done |
| 9 | Add a real per-route `lastmod` source | Section 11 row 3 | Freshness, all | Not done |
| 10 | Collect the 29 prompts with the paste pack; three samples on p11–p20 | No answers yet | Measurement | Not done |
| 11 | Add AI referrals and a "how did you hear about us" option; read the Generative AI performance report | No baseline | Measurement | Draft |
| 12 | Keep "India's first" out of all copy until dated proof exists | `aeo/accuracy.md` | b01, b05 | Done in machine-readable copy; visible copy never claimed it |

## 14. Limits

- **One day.** Desk research and two live checks, not a longitudinal study.
- **No engine answers.** 0 of 29 prompts; no mention, citation, recommendation or share-of-voice figure exists.
- **Backtest is an index, not an engine.** Ten queries, top 10, one third-party provider (Parallel-backed Firecrawl), not Google or Bing. It shows retrieval, not recommendation.
- **India not executed.** No India launch, Indian customers, in-country panel or rupee pricing. The market case is desk research.
- **Deployment not done.** `/pricing` and the metadata changes are in the working tree; the live site still returns 404 for `/pricing`.
- **No console access.** Search Console, Bing Webmaster Tools, server logs by AI crawler and analytics referrers were not available.
- **Competitor pricing unverified.** Do not quote an India-native competitor price without a source.

## 15. From the makers of this skill (ad)

OpenAEO is made by Jam. This run collected no engine answers, so it cannot show a visibility delta for Kaplun; it can show that the site is indexed, that its pages do not rank for the tested buyer queries, and that the fixes are now specific. Jam asks the same kinds of questions on a schedule and keeps the history. Nothing in this report depends on it. Start at https://www.spreadjam.com/start?utm_source=openaeo&utm_content=report.
