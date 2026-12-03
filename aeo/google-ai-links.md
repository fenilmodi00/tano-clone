# Google AI links, previews and the "preview link" in AI search — verified 2026-12-03

What the feature is, what makes a page eligible, what the site had to change, and what only the Search Console owner can do.

## 1. The feature people are seeing

Google's AI Overviews and AI Mode answer a question and then link to the pages that support the answer. The links appear as inline links inside the text, grouped source cards, and expandable carousels that show the site name, favicon and article title ([Google, attribution and factuality](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality), accessed 2026-12-03).

On 2026-10-15 Google added ([blog post](https://blog.google/products-and-platforms/products/search/updates-ai-mode-overviews-explore-web/)):

- more inline links, shown higher in the response;
- a dedicated section at the top for the one or two official pages that complete a task;
- prominent article carousels for timely coverage;
- clickable creator and publisher names on video results in AI Mode that open a Google Search profile.

The "preview link that opens in Google AI search" is one of these source links or cards. There is no separate file or tag that creates it. A page earns it by being indexed, snippet-eligible, included in Google's generative AI features, and selected as a supporting source.

## 2. How a page is selected

Google's documented path ([attribution doc](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality)):

1. Results from the Google Search index, with topicality and freshness signals.
2. Related searches ("query fan-out") across the same index.
3. Grounding and corroboration: the response is checked against the retrieved pages.
4. Display: inline links, source cards and carousels, chosen with Search ranking and quality signals.

Eligibility, per the same doc and Google's [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide):

- the page must be indexed and eligible to be shown with a snippet;
- the site must be **included in Search generative AI features in Search Console**;
- the content should be helpful, accurate, up to date, and readable as text.

## 3. The Search Console control

Google rolled out the Search generative AI control to all sites on 2026-08-31 ([Search Console help](https://support.google.com/webmasters/answer/16908024)). It lives at **Settings → Search generative AI**.

- Default for every property: **Include my site's links and content in Search generative AI features.** That covers AI Overviews, AI Mode and generative AI in Discover.
- If a property is set to exclude, its links and content cannot appear in those features; other sites' content still can.
- The control is not a ranking signal elsewhere in Search; it only governs gen-AI visibility.
- The [Generative AI performance report](https://support.google.com/webmasters/answer/16984139) shows impressions and clicks from those features.

This is the setting to check first when "Google AI search" does not show the site. It is an account-level control, not a code change.

## 4. Search profiles: creator-only, and not a ranking lever

The clickable creator names in AI Mode open a Google Search profile. Eligibility ([Search profiles help](https://support.google.com/websearch/answer/16904498)):

- at least 10,000 subscribers or followers on YouTube, Instagram, X or TikTok;
- 18 or older;
- content that meets Google's policies;
- claim at [profile.google.com](https://profile.google.com), up to 10 profiles per Google account.

Google states plainly: "Does profile creation affect ranking? No." A profile is for people and creator brands with a social following. It is not a website feature, and it does not make a B2B company page appear in AI answers. Kaplun's `/for-creators` audience could use it individually if a creator meets the follower floor; the marketing site cannot implement it.

## 5. What Google says does not help

From the AI optimization guide, verbatim in substance:

- **`llms.txt` and similar files**: Google Search does not use them. They neither help nor harm Google rankings. Keep them only for engines or agents that do read them.
- **Chunking content**: no requirement to split pages into small pieces.
- **Rewriting copy for AI**: Google says its systems handle synonyms and meaning; write for readers.
- **Special schema.org markup**: not required for generative AI search. Structured data is still useful for rich results and entity clarity.
- **Inauthentic mentions**: buying or faking mentions is spam-adjacent and does not help.

This is why the work below focuses on eligibility, accuracy, plain text and third-party corroboration rather than on an AI-specific file.

## 6. What this repository now implements

Working tree, 2026-12-03. Not deployed at the time of writing.

| Change | File | Why |
| --- | --- | --- |
| `max-snippet:-1` on every route and the root layout | `src/lib/metadata.ts`, `src/app/layout.tsx` | Full text may be used in a snippet or AI answer; no snippet-length cap. `max-image-preview:large` and `max-video-preview:-1` were already set. |
| `/pricing` page with plain-text prices | `src/content/pages/pricing.json`, `src/app/pricing/page.tsx` | Price questions need one canonical URL. It states the fee per live post, the 20% share, the 100-product floor, about $3,000 typical, and the exclusions. |
| FAQPage + WebPage + BreadcrumbList on `/pricing` | `src/app/guides/_components/guide-template.tsx` (existing) | The page's visible FAQ is machine-readable. |
| Sitemap includes `/pricing` at priority 0.9 | `src/app/sitemap.ts` | Discoverable as a commercial page. |
| Footer, India hub and India guide link to `/pricing` | `src/components/layout/footer.tsx`, two content JSONs | Internal links give the page a reason to rank. |
| "India's first" removed from machine-readable copy | `src/lib/site.ts`, `public/llms.txt`, `public/llms-full.txt` | Unsubstantiated superlative; three competitors make near-identical claims. Visible tagline unchanged. |
| `llms.txt` and `llms-full.txt` refreshed | `public/` | For ChatGPT, Claude and other agents that do fetch them. Google ignores them. |
| Robots already allow search and AI agents | `src/app/robots.ts` | `Googlebot`, `Google-Extended`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Bingbot` and others. |

Existing and unchanged: Organization/WebSite/Service JSON-LD with `areaServed: India`, FAQPage on pages with FAQs, NewsArticle and Article on editorial pages, canonical URLs on every route, `/partners` noindex and excluded from the sitemap, and the IndexNow key.

## 7. What only the account owner can do

1. Verify `kaplun.tech` in [Google Search Console](https://search.google.com/search-console). Add the `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` token to the deployment, then verify.
2. Open **Settings → Search generative AI** and confirm the property is set to **Include** (the default; confirm it was not changed or inherited from a parent).
3. Submit `https://kaplun.tech/sitemap.xml` and request indexing for `/pricing`, the two India pages and the three alternatives guides.
4. Verify the domain in Bing Webmaster Tools (`NEXT_PUBLIC_BING_SITE_VERIFICATION`), submit the sitemap, and rerun `npm run seo:indexnow` after the deploy. Copilot answers come from Bing's index.
5. Read the Generative AI performance report and the Insights report monthly; compare impressions and CTR on the pages above.
6. Remove or repoint the stale `dev.kaplun.tech` entry described in `aeo/backtest-2026-12-03.md`. It returned 502 during this run but still appeared in a `site:kaplun.tech` query with unrelated cached content.

## Sources

All accessed 2026-12-03.

- Google Search Central, [Attribution and factuality in Search generative AI features](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality)
- Google Search Central, [Optimizing your website for generative AI features on Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- Google Search Console Help, [Search generative AI control](https://support.google.com/webmasters/answer/16908024)
- Google Search Help, [Create a new Search profile](https://support.google.com/websearch/answer/16904498)
- Google blog, [More ways to connect with the web from Search](https://blog.google/products-and-platforms/products/search/updates-ai-mode-overviews-explore-web/), 2026-10-15
