# Where Kaplun has to be listed, in priority order — 2026-12-05

There is no "submit to ChatGPT" or "submit to AI search" form. AI answers are assembled from three
layers: the search index (Google, Bing), entity databases and profiles, and third-party pages the
model already trusts (lists, reviews, forums, video). Kaplun is currently missing from all three.
This is the shortest path to being named.

## The listing copy (use the same text everywhere)

**Name:** Kaplun
**Website:** https://kaplun.tech
**One line:** Kaplun is an AI-led influencer marketing service for Indian D2C brands: AI sources
creators, runs outreach and gifting, and reports posts and sales.
**Category:** Influencer marketing platform / managed influencer marketing service.
**Long description (150–200 words):**
> Kaplun runs creator programmes for Indian D2C consumer brands as a managed service. AI agents
> source and score creators, write personal outreach, match products, book delivery, track posts and
> sales, and report what worked. In-house strategists set the guardrails and approve key decisions;
> brands do not operate a self-serve dashboard. Programmes start at 100 seeded products a month and
> are priced as a fee per live post plus 20% of creator-driven sales, typically about $3,000 per
> programme. Kaplun is a proprietorship of Fenil Kapilbhai Nasariwala, registered in Deesa, Gujarat
> (Udyam UDYAM-GJ-04-0097987), and works with consumer brands in beauty, personal care, food and
> beverage, fashion, wellness and home.

**Do not claim:** Indian customers, logos or results (none are published), a self-serve product, or
"India's first".

## Tier 0 — get into the indexes (this week)

| # | Surface | Start here | Why it matters | What to submit |
|---|---|---|---|---|
| 1 | **Google Search Console** | https://search.google.com/search-console | Google AI Mode and AI Overviews only cite pages in Google's index. Today `site:kaplun.tech` returns 0 and the homepage does not appear for `kaplun`. | Add a **Domain** property for `kaplun.tech`, verify by DNS TXT in Cloudflare, submit `https://kaplun.tech/sitemap.xml`, then request indexing for `/`, `/pricing`, `/influencer-marketing-india`, `/guides/influencer-marketing-india`, `/compare`, `/guides/klugklug-alternatives`, and the four playbooks. Check **Settings → Search generative AI** is set to Include. |
| 2 | **Bing Webmaster Tools** | https://www.bing.com/webmasters | Copilot answers come from Bing's index, and ChatGPT search leans on it. Bing has none of the site today. | Import from Search Console or verify with the `msvalidate.01` meta tag, submit the sitemap, and run `npm run seo:indexnow` after the next deploy. |
| 3 | **IndexNow** | `npm run seo:indexnow` in the repo | Pushes changed URLs to Bing/Yandex immediately, instead of waiting for a crawl. | Re-run after every deploy; the key file is already live. |

## Tier 1 — fix the entity (this month)

AI does not know which "Kaplun" this is. Bare `kaplun` returns the surname and a researcher; the
domain query returns a London company. These profiles are how Google, Bing, ChatGPT and Perplexity
disambiguate.

| # | Surface | Start here | Why it matters | What to submit |
|---|---|---|---|---|
| 4 | **Wikidata** | https://www.wikidata.org/wiki/Special:NewItem | The structured entity layer under Wikipedia and many AI knowledge graphs. It is the cleanest way to say "Kaplun the company, not Kaplun the surname". | Item: Kaplun; description "Indian AI influencer marketing company"; official website `https://kaplun.tech`; instance of "business" / "influencer marketing agency"; country India; founded 2026; headquarters Deesa; founder Fenil Kapilbhai Nasariwala. Add `sameAs` to LinkedIn, Crunchbase, G2. |
| 5 | **Crunchbase** | https://www.crunchbase.com/ | Company facts AI cites for "who is behind this". | Organization profile with the one-liner, India, founded 2026, website, LinkedIn, founder. |
| 6 | **LinkedIn company page** | https://www.linkedin.com/company/setup/new/ | A company page is the `sameAs` AI uses to confirm the entity exists. | Logo, one-liner, India, website, industry "Marketing Services", founder. |
| 7 | **G2** | https://www.g2.com/products/new | G2 category pages and reviews are cited in AI answers; G2 now exposes its data to ChatGPT directly. | Category: Influencer Marketing Platforms. Add 5+ reviews from real clients (never fake). Put "managed service, not self-serve" in the first line so the fit is honest. |
| 8 | **Capterra / GetApp** | https://www.capterra.com/vendors/sign-up | Gartner's directory network; heavily crawled and cited. | Same listing, category "Influencer Marketing Software". |
| 9 | **SoftwareSuggest** | https://www.softwaresuggest.com/vendors | India-focused software directory; free vendor listing. | Same listing, India, pricing model, screenshots. |
| 10 | **Techjockey** | https://sell.techjockey.com/ | India software marketplace; buyers compare vendors here. | Seller account, product listing, category "Influencer Marketing Software". |

## Tier 2 — agency directories (this month)

Kaplun is a managed service, so agency directories fit better than SaaS-only ones. AI Mode already
cites Qoruz's agency directory.

| # | Surface | Start here | Why it matters |
|---|---|---|---|
| 11 | **Qoruz agency directory** | https://qoruz.com/agencies | The exact directory AI Mode cites for India influencer agencies. Apply to the partnership programme. |
| 12 | **Clutch** | https://clutch.co/get-listed | High-authority agency directory; reviews required. |
| 13 | **GoodFirms** | https://www.goodfirms.co/join-now | India-friendly agency directory. |
| 14 | **DesignRush** | https://www.designrush.com/agency/join | Agency listing with category pages. |
| 15 | **Sortlist** | https://www.sortlist.com/join | Agency matching; India + global. |
| 16 | **F6S** | https://www.f6s.com/ | Already lists 20 India influencer marketing companies; free company profile. |
| 17 | **Feedspot** | https://influencers.feedspot.com/india-influencer-marketing-agencies/ | "Top 90 India influencer marketing agencies" page. Inclusion is usually paid; decide after the free listings. |
| 18 | **Startup India** | https://www.startupindia.gov.in/ | DPIIT recognition is an entity credential, not an SEO lever. Worth doing once. |

## Tier 3 — the pages AI actually reads (ongoing)

In Jam's audits, YouTube was the most-cited source (74 of 267 answers, 28%) and Reddit second (62 of
267, 23%). Those are examples from Jam's case studies, not targets.

| # | Surface | What to publish | Why |
|---|---|---|---|
| 19 | **YouTube** | Three videos: "AI influencer marketing in India: what it costs", "Kaplun vs a traditional influencer agency", "How Kaplun seeds 100 products a month". Titles in buyer words, description with the one-liner and a link. | YouTube is the most-cited source in Jam's audits and is visible in Google AI Mode. |
| 20 | **Reddit** | Answer 5 threads in r/DesiFounder, r/influencermarketing and r/IndianStartups where someone asks for a platform or agency. Disclose "I work on Kaplun"; answer the question first, link second. | Reddit appears in most India buyer-query result sets. |
| 21 | **Quora** | Answer 5 questions on influencer costs and fake followers in India, with real numbers from the pricing page. | Quora appeared in 3 of the 10 India queries in the 2026-12-03 backtest. |
| 22 | **Press** | Founder story + India launch in Inc42, YourStory, Storyboard18, ET BrandEquity or Afaqs. | These domains are already in the AI Mode citations for the category. |
| 23 | **List pages AI cites** | Ask culturex.ai, Content Cabinet, Hypee, RevenueBase, CollabVue, Swaykart and Feedspot to include Kaplun. Emails are drafted in `aeo/fixes/16-ai-cited-lists.md`. | These are the pages AI Mode quoted while naming Qoruz, Kofluence and Grynow but not Kaplun. |

## What not to do

- Do not buy backlinks, reviews or list placements that promise rankings. Google's spam policies
  cover link schemes, and AI answers are checked against corroborating pages.
- Do not mass-publish AI-written "best influencer marketing platform" posts. The category is already
  full of them and they do not get cited.
- Do not add `llms.txt` as a Google tactic. Google says it does not use it; keep it only for agents
  that read it.
- Do not expect `kaplun` bare to beat Wikipedia/Ancestry for the surname. The winnable queries are
  `kaplun tech`, `kaplun ai`, `kaplun influencer marketing`, `kaplun pricing`, and the India category
  queries. A knowledge panel is the realistic first win for the bare name.
