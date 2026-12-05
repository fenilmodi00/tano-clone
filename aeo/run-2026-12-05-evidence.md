# Evidence — Google and AI search for Kaplun, 2026-12-05

Live checks run against `https://kaplun.tech` and Google (`gl=in`, `hl=en`) from a non-personalised
proxy. Google AI Mode answers are quoted from the rendered Search page. One sample per query.
This is a spot check, not a full 24-prompt audit.

## 1. Index status

| Check | Result |
|---|---|
| `site:kaplun.tech` on Google | **About 0 results.** "Your search - site:kaplun.tech - did not match any documents." |
| `"kaplun.tech"` exact on Google | **About 0 results.** |
| `"Kaplun" "creator advertising platform"` | **About 4 results**, including two `kaplun.tech/playbooks/*` pages. |
| Bing `site:kaplun.tech` | No Kaplun page. Bing returned 39,800 unrelated results and ignored the operator. |
| Googlebot fetch of `/` | HTTP 200, 456,656 bytes. Cloudflare serves it; no bot challenge. |
| Live `<meta name="robots">` | `index, follow`. Canonical `https://kaplun.tech`. |
| Google site verification tag | **Absent.** |
| Bing (`msvalidate.01`) verification tag | **Absent.** |

Reading: Google has indexed at least a few deep playbook pages, but not enough of the site for the
`site:` operator to return anything, and the homepage does not surface for `kaplun`. Bing appears to
have none of it. The site is reachable; the gap is discovery and authority, not crawl access.

## 2. What Google shows for the brand

### Query `kaplun`

AI Mode answer (verbatim excerpt):

> **Kaplun** is an Eastern European surname, most common among Ashkenazi Jews and frequently found
> in places like Ukraine, Russia, and Israel. … **Variant of Kaplan** … Notable People: **Evelyn
> Kaplun**, Israeli actress …

Organic top 10: Rusprofile personal records (multiple), cadmaster.ru author page, a Google knowledge
panel for "Dmitrii Kaplun, Researcher". `kaplun.tech` does not appear.

### Query `"kaplun.tech"`

AI Mode answer (verbatim excerpt):

> **kaplun.tech** is the web domain for **Kaplun Limited**, a software company registered in London,
> England. … located at 74 Margravine Gardens, London. … partner portal … register and log into the
> platform using social media accounts from Facebook, Instagram, Twitter, or LinkedIn.

This is wrong for the current site. The live privacy policy and terms say: "Kaplun — Proprietorship
of Fenil Kapilbhai Nasariwala, 36, N.R. Park, Deesa, Banas Kantha, Gujarat 385535, India (Udyam
UDYAM-GJ-04-0097987)". Google is quoting a stale or a different entity.

### Query `kaplun ai influencer marketing`

AI Mode answer (verbatim excerpt):

> **Kaplun** is an AI-driven creator marketing platform that helps brands run large-scale influencer
> partnerships and gifting campaigns. … AI agents handle creator sourcing, personalized outreach,
> product gifting, and performance optimization. … searches across 230 million creators … 10 to
> 1,000+ creators per campaign …

So AI Mode can describe the company correctly when the query contains both the brand and the
category. The organic top 10 for the same query contains no `kaplun.tech` URL; it is all articles
about AI in influencer marketing.

## 3. What Google shows for the category

### Query `ai influencer marketing india`

AI Mode answer (verbatim excerpt):

> AI influencer marketing in India covers both **virtual/AI-generated influencers** … and
> **AI-powered platforms** … **Platforms & Agencies:** Tools and agencies operating in this space
> include **Starbuzz.ai, Kofluence, and Moris Media**.

Organic top 10: footprynt.ai, Reddit r/creators, Reddit r/IndianArtAI, Quora, nomaddigitalbureau,
Forbes India, Instagram, yuverse.ai, contenaissance, a PDF paper. No Kaplun.

### Query `best influencer marketing platform in india`

AI Mode answer named, in order: **Qoruz, Kofluence, Grynow, Chtrbox, Confluencr, Influencer.in**.
No Kaplun.

### Query `best ai influencer marketing platform for d2c brands in india`

AI Mode answer named: **Hobo.Video, Maarg AI (FootPrynt), Qoruz, Starbuzz.ai, Kofluence, Hypee**.
No Kaplun. Sources cited included `hypee.co.in`, `adyogi`, `footprynt.ai`.

### Query `ai influencer marketing` (global head term)

No AI Mode answer was returned in this run. Organic results are explainer articles, not vendor
pages: "Top 9 Marketing Products in AI Influencers", "AI Influencers: What They Are", "What Is AI
Influencer Marketing: A-to-Z Beginner's Guide", etc. This is a content term, not a product term.

## 4. The list pages AI cites

| Page | Kaplun present? | What it names |
|---|---|---|
| `revenuebase.ai/companies/influencer-marketing-platforms/india` | **No** (0 mentions in 108,900 chars) | 25 of 1,318 India-based platforms |
| `collabvue.com/blog/influencer-marketing-platforms-in-india` | **No** | CollabVue, Plixxo, Winkl, Influencer.in, OPA, Qoruz, StarNgage, Billo, Kofluence, AdsGuru |
| `culturex.ai/blog/best-influencer-marketing-platforms/` | Not checked for inclusion; cited by AI Mode for p01 | Category comparison |
| `hypee.co.in` "Best Influencer Marketing Platforms in India for Small Brands (2026)" | Not checked; cited by AI Mode for p02 | Hypee, Qoruz and others |
| `qoruz.com/agencies/category/influencer-marketing-agency` | Not checked | Agency directory; accepts agency listings |
| `influencers.feedspot.com/india-influencer-marketing-agencies/` | Not checked | "Top 90" India agencies (paid inclusion) |

No G2, Capterra, Crunchbase, Product Hunt or Wikidata profile for this Kaplun surfaced in any
search. That does not prove none exists; it proves none is discoverable for the brand query.

## 5. Site facts behind the result

- Homepage `<title>`: `Kaplun — The Creator Advertising Platform`. No "AI", "influencer marketing"
  or "India" in the title.
- Homepage meta description: "Kaplun runs creator programmes for consumer brands like a performance
  channel: sourcing, outreach, gifting, payment and reporting, all handled for you." No India, no
  "AI influencer marketing".
- There is no `/about` or `/company` page. The legal entity appears in the footer, privacy policy and
  terms only.
- Sitemap: 51 URLs, 51 with `lastmod`, 2 distinct dates, newest 2026-12-05 (site check 2026-12-05).
- Existing comparison pages: `grin`, `ltk`, `shopmy`, `agentio` — all global tools. No page for
  Qoruz, Kofluence, Grynow, Chtrbox (vs), Influencer.in (vs) or Hypee, the brands AI actually names
  for India.

## 6. Limits

- One Google sample per query, one day, one non-Indian proxy with `gl=in`. Personalised results and
  a real Indian IP can differ.
- AI Mode is one engine. ChatGPT, Gemini, Perplexity and Copilot were not collected; Perplexity now
  puts a sign-up wall in front of its answer, and ChatGPT/Gemini/Copilot need a logged-in session.
- No Search Console, Bing Webmaster Tools or server-log access. Index coverage is inferred from
  public queries only.
- Ranking is not recommendation. An AI answer can cite a page and still recommend another vendor.
