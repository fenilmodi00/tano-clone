# SEO audit — Kaplun India

Date: 2026-12-02. Scope: 50 static routes in `src/content/routes.ts`, the site-wide metadata and
schema surfaces, the two India pages and three competitor comparisons. Target market: India,
English (`en-IN`).

Evidence: live production crawl of `https://kaplun.tech`, a local production build on
`http://127.0.0.1:3100`, `docs/seo-audit.json`, and the keyword/competitor research in
`docs/SEO-STRATEGY.md`. No Search Console, analytics, backlink or paid keyword-tool access was
available; every number below is either observed or explicitly labelled as a lab measurement.

## Executive summary

The on-page foundation is now indexable and internally consistent: **50 routes, 0 critical SEO
defects, 49 sitemap URLs, one intentional noindex (`/partners`), 22 FAQ pages with FAQPage schema,
and no missing H1, alt or internal-link targets** in the built HTML. Two additive India pages and
three verified competitor comparisons now exist and are internally linked:
`/influencer-marketing-india`, `/guides/influencer-marketing-india` and the KlugKlug, Influencer.in
and Chtrbox alternatives guides.

The production site now serves the new build. Verified live on 2026-12-02: the homepage is
`index, follow`, canonical `https://kaplun.tech`, the sitemap has 49 apex-host URLs, both India
pages and all three alternatives guides return 200, and `partners.kaplun.tech` marketing paths
308-redirect to the apex. The
remaining work is distribution and authority, not indexation plumbing.

Top remaining gaps:

1. **Search Console + Bing Webmaster Tools**: verify the domain, submit the sitemap, request
   indexing for the two India URLs and the main hubs.
2. **Partner-host guard**: the Cloudflare Worker redirects today's marketing paths. Any new
   top-level route must be added to that Worker's route list, or it will fall through to Vercel.
3. **Authority and content depth**: two India pages are a start, not a ranking moat. The strategy
   file lists the next comparison, cost, gifting and market-size pages, plus the digital-PR work
   needed for links.
4. **Measure and iterate**: use Search Console impressions at 14–21 days to decide which existing
   pages get more sections, FAQs and internal links.

Existing titles, H1s, descriptions and visible copy were **left exactly as captured**, by explicit
user instruction. The 16 long titles and 2 description outliers below are recommendations, not
applied changes.

## What changed

| Area           | Change                                                                                                                                                                                    | Files                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Indexation     | Production defaults to indexable; `NEXT_PUBLIC_ALLOW_INDEXING=false` is the kill switch; preview/dev stay opt-in                                                                          | `src/lib/site.ts`, `src/app/robots.ts`                         |
| Canonicals     | Production fallback is `https://kaplun.tech`; `VERCEL_URL` is only used outside production                                                                                                | `src/lib/site.ts`, `src/lib/metadata.ts`                       |
| Sitemap        | 49 indexable URLs; `/partners` excluded; India URLs prioritised; stable `lastmod`                                                                                                         | `src/app/sitemap.ts`                                           |
| Robots         | Explicit allow rules for Google, Bing, OAI-SearchBot, Perplexity, Claude-Search, DuckAssist and others; sitemap + host                                                                    | `src/app/robots.ts`                                            |
| Metadata       | Self-canonical, Open Graph, Twitter, Googlebot preview directives, `en-IN`, geo signals                                                                                                   | `src/app/layout.tsx`, `src/lib/metadata.ts`                    |
| Schema         | Organization, WebSite, Service, ContactPoint, WebPage, BreadcrumbList, FAQPage, NewsArticle, Article                                                                                      | `src/lib/structured-data.ts`, `src/components/seo/json-ld.tsx` |
| FAQ schema     | 22 routes that render a visible FAQ now emit FAQPage                                                                                                                                      | home, guide/compare templates, for-creators                    |
| India pages    | `/influencer-marketing-india` (7 FAQs) and `/guides/influencer-marketing-india` (6 FAQs), linked from the footer and each other                                                           | `src/content/pages/`, route entries                            |
| Comparisons    | `/guides/klugklug-alternatives`, `/guides/influencer-in-alternatives`, `/guides/chtrbox-alternatives`: sourced India competitor comparisons with FAQPage                                  | `src/content/pages/guides/`, route entries                     |
| Partner app    | `/partners` is `noindex, nofollow` and excluded from the sitemap                                                                                                                          | `src/app/partners/page.tsx`, `next.config.ts`                  |
| Partner host   | Cloudflare Worker `partner-host-redirects` sends every marketing path 308 to the apex; `/partners`, `/app`, `/auth`, `/api` and assets stay on the partner app                            | `next.config.ts`, `cloudflare/partner-host-redirects/`         |
| Edge robots    | Cloudflare managed robots disabled for `kaplun.tech`; the origin `robots.txt` serves the allow list and sitemap                                                                           | Cloudflare zone                                                |
| Deployment     | Vercel production deploy `dpl_GMWJRba9BAX69MkPHpSsomWFymy4` aliased to `https://kaplun.tech`; env confirmed `NEXT_PUBLIC_SITE_URL=https://kaplun.tech`, `NEXT_PUBLIC_ALLOW_INDEXING=true` | Vercel CLI                                                     |
| AI discovery   | `public/llms.txt` with the India positioning, pricing facts, links and canonical host                                                                                                     | `public/llms.txt`                                              |
| Internal links | Contextual links from case studies, use cases, news, guides/playbooks/case-study hubs; absolute `www.kaplun.tech` CTAs normalised                                                         | route captured bodies                                          |
| Images         | 83 below-fold images lazy-loaded/async, hero images prioritised, careers thumbnail alt fixed                                                                                              | captured bodies, `study-films.tsx`                             |
| Audit tooling  | `npm run seo:audit` crawls every route and writes `docs/seo-audit.json`                                                                                                                   | `scripts/audit-seo.mjs`                                        |
| Strategy       | India keyword map, competitor set, additive page plan, 90-day order, sources                                                                                                              | `docs/SEO-STRATEGY.md`                                         |

## Live production verification (after deploy)

Observed on `https://kaplun.tech` and `https://partners.kaplun.tech` on 2026-12-02 after the
Vercel production deploy.

| Check                   | Live result                                                                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Homepage robots         | `index, follow`                                                                                                                                    |
| Homepage canonical      | `https://kaplun.tech`                                                                                                                              |
| Use-case canonical      | `https://kaplun.tech/use-cases/creative-velocity`                                                                                                  |
| Sitemap                 | 49 apex-host URLs; both India pages and all three comparison guides present; 0 partner-host URLs                                                   |
| India pages             | `/influencer-marketing-india` 200; `/guides/influencer-marketing-india` 200                                                                        |
| Comparison guides       | `/guides/klugklug-alternatives`, `/guides/influencer-in-alternatives`, `/guides/chtrbox-alternatives` 200 with WebPage, BreadcrumbList and FAQPage |
| JSON-LD                 | Home: Organization, WebSite, Service, FAQPage. India pages: WebPage, BreadcrumbList, FAQPage plus the site graph                                   |
| Partner marketing paths | `/use-cases/creative-velocity`, `/guides/...`, `/sitemap.xml` etc. return **308** to `https://kaplun.tech/...`                                     |
| Partner app paths       | `/partners` 200 with `X-Robots-Tag: noindex, nofollow`; `/app` 200; `/partner/login` 302 to `/auth/sign-in`                                        |
| AI/search robots        | Live `robots.txt` allows Googlebot, Bingbot, OAI-SearchBot, Perplexity, Claude-Search, GPTBot, ClaudeBot and others, and references the sitemap    |
| `/pricing`              | 404; no internal links. The India hub covers cost intent                                                                                           |

`www.kaplun.tech` 308-redirects to the apex host, and `partners.kaplun.tech/` 307-redirects to
`/partners`; both are correct.

## Technical findings after the build

Measured against the live `https://kaplun.tech` build and the local indexable build on `:3100`.

| Check                  | Result         | Notes                                                                                                                                               |
| ---------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routes crawled         | 50             | 45 legacy + 2 India + 3 competitor comparisons                                                                                                      |
| Critical defects       | 0              | No failed route, missing/duplicate title, bad canonical path, unexpected noindex, H1-count defect, sitemap gap or robots disallow-all               |
| Sitemap URLs           | 49             | `/partners` excluded; both India URLs and three comparison guides present                                                                           |
| Noindex routes         | 1              | `/partners`, intentional                                                                                                                            |
| H1 defects             | 0              | Exactly one H1 on every route                                                                                                                       |
| Missing image alt      | 0              | Every `<img>` has an `alt` attribute; decorative images use `alt=""`                                                                                |
| Broken internal links  | 0              | All literal internal hrefs resolve to a route or a known static endpoint                                                                            |
| FAQPage coverage       | 22/22          | Every route with visible FAQ data emits FAQPage                                                                                                     |
| WebPage / Breadcrumb   | 29 / 25 routes | Templates, India pages, comparisons, news and case studies                                                                                          |
| Canonical paths        | 50/50          | Every page self-canonicals to its own path                                                                                                          |
| Canonical origin       | 0 warnings     | Live crawl base is the production origin                                                                                                            |
| Title length >65 chars | 16 warnings    | Titles frozen by user; examples: `/guides/meta-creator-marketing-hub` 78, `/compare/agentio-vs-kaplun` 81, `/guides/meta-muse-creator-marketing` 76 |
| Description >165 chars | 1 warning      | `/careers/senior-account-manager` 187                                                                                                               |
| Description <70 chars  | 1 warning      | `/partners` 43 (noindex)                                                                                                                            |

The live audit reports **0 critical and 18 warnings**: 16 frozen-title lengths and 2 description
lengths. There are no canonical-origin warnings because the crawl base is the production origin.

### Priority pages

| Route                                | Title / description | Canonical             | Robots            | H1  | JSON-LD                                     | Images with alt |
| ------------------------------------ | ------------------- | --------------------- | ----------------- | --- | ------------------------------------------- | --------------- |
| `/`                                  | 41 / 151            | `https://kaplun.tech` | index, follow     | 1   | Organization, WebSite, Service, FAQPage     | 44/44           |
| `/influencer-marketing-india`        | 54 / 156            | self                  | index, follow     | 1   | site graph + WebPage + Breadcrumb + FAQPage | 4/4             |
| `/guides/influencer-marketing-india` | 55 / 150            | self                  | index, follow     | 1   | site graph + WebPage + Breadcrumb + FAQPage | 4/4             |
| `/partners`                          | 17 / 43             | self                  | noindex, nofollow | 1   | site graph                                  | 1/1             |

## Mobile Core Web Vitals (lab)

Local production server, mobile viewport 390×844, 4× CPU throttling, 10 Mbps down / 5 Mbps up,
40 ms latency. This is a lab proxy, not field data.

| Route                                | LCP    | CLS   | Requests | Transfer |
| ------------------------------------ | ------ | ----- | -------- | -------- |
| `/`                                  | 1.21 s | 0.022 | 81       | 4.4 MB   |
| `/influencer-marketing-india`        | 1.83 s | 0.022 | 49       | 1.2 MB   |
| `/guides/influencer-marketing-india` | 1.96 s | 0.022 | 50       | 2.3 MB   |
| `/guides/creator-programme-cost`     | 2.05 s | 0.022 | 49       | 1.2 MB   |
| `/compare/grin-vs-kaplun`            | 1.86 s | 0.022 | 53       | 2.3 MB   |
| `/talk-to-us`                        | 1.43 s | 0.022 | 48       | 1.5 MB   |

LCP and CLS are inside Google's thresholds in this lab run. INP was not measured because no
interaction trace was run; the home page's 4.4 MB mobile transfer and hero video are the first
things to watch in field data.

## On-page and content findings

1. **Titles are frozen but long.** 16 titles exceed 65 characters, mostly guides and comparisons.
   They are not truncation-safe in Google results. Recommendation only: shorten to 50–60 characters
   at the front of the query, keeping one brand suffix, if the copy freeze is ever lifted.
2. **Two description outliers.** `/careers/senior-account-manager` is 187 characters;
   `/partners` is 43 and noindex. The role description should be trimmed first.
3. **India keyword coverage is now additive, not a copy rewrite.** The two India pages target
   platform selection, cost/rates, discovery and alternatives. Existing global pages link to them.
   The strategy file maps 36 query clusters to the two URLs and future pages.
4. **India competitor comparisons are live.** KlugKlug, Influencer.in and Chtrbox alternatives
   pages cite public competitor pages observed on 2026-12-02 and carry a visible re-check note.
   Keep the sources and dates current; do not publish unverified pricing or feature claims.
5. **No `/pricing` page.** High-intent cost queries are handled by the India hub's “What it costs”
   section and the guide. A dedicated pricing page is optional; the safer next step is the India
   cost FAQ and comparison pages.
6. **Internal link depth is thin on detail pages.** Every detail had one index link before this
   pass; contextual case-study/use-case/news links were added. The next wave should add related
   guide links from the remaining detail bodies.
7. **No hreflang needed.** The site is single-language `en-IN`, not a multi-locale set. Do not add
   hreflang until there is a genuinely translated locale.
8. **No Google Business Profile.** Kaplun is an online service without a verifiable public India
   address; a listing would risk suspension. Do not create one.

## Prioritized action plan

### P0 — distribute the live build

1. Verify `kaplun.tech` in Google Search Console and Bing Webmaster Tools; submit
   `https://kaplun.tech/sitemap.xml`.
2. Request indexing for `/`, `/influencer-marketing-india`,
   `/guides/influencer-marketing-india`, `/guides`, `/compare`, `/case-studies` and both use-case
   pages.
3. Confirm Search Console coverage has no unexpected “Excluded by noindex” or “Alternate page with
   proper canonical” for the apex routes. `/partners` is expected to be excluded.
4. Keep the Cloudflare partner-host Worker route list in sync whenever a new top-level marketing
   route is added.

### P1 — first 45 days

5. After 14–21 days, review Search Console impressions for India queries and feed the real query
   wording into additive FAQ blocks and H2s. Do not rewrite captured copy.
6. Add the remaining contextual links from detail pages to the India hub, India guide, cost guide
   and comparisons.
7. Keep the three India comparison pages current: `/guides/klugklug-alternatives`,
   `/guides/influencer-in-alternatives`, `/guides/chtrbox-alternatives`. Every competitor claim
   carries a source URL and an observed date.
8. If field LCP on the home page exceeds 2.5 s, reduce the 4.4 MB mobile payload: compress the hero
   media, lower the number of eager images and review the duplicated marquee markup.

### P2 — 45–90 days

9. Publish the gifting, market-size, beauty-category and vernacular-creator briefs from
   `docs/SEO-STRATEGY.md`.
10. Build the market-size explainer as the linkable asset: the public estimates differ by roughly
    6×, and an original comparison is more linkable than another “top 10 platforms” list.
11. Digital PR to Indian marketing/D2C publications, agency and Shopify-partner cross-links,
    podcast/webinar appearances. No paid links, no large-scale link exchanges.
12. Monthly AI-answer audit: ask the five AEO questions in ChatGPT, Gemini, Perplexity and Google AI
    Overviews; log whether Kaplun or a competitor is cited and which URL is used.

## Verification run

| Command                                           | Result                                                                                                          |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`                            | Pass                                                                                                            |
| `npm run content:check`                           | 50 routes, manifest current                                                                                     |
| `npm run content:validate`                        | 50 pages OK                                                                                                     |
| `npm run lint`                                    | 0 errors, 10 pre-existing script warnings                                                                       |
| `npm run typecheck`                               | Pass                                                                                                            |
| `npm test`                                        | 149 tests passed                                                                                                |
| `npm run assert:static`                           | 50 routes, 0 dynamic, sitemap/robots/manifest/OG present                                                        |
| `npm run check`                                   | Green on the 50-route tree: 50 content routes, lint 0 errors, typecheck, 149 tests, 50 static routes, assert 50 |
| Production deploy                                 | 50-route build live on `https://kaplun.tech`; sitemap 49 URLs, new guides 200                                   |
| `npm run seo:audit -- --base https://kaplun.tech` | 50 routes, **0 critical**, 18 warnings, 49 sitemap URLs, 1 noindex (`/partners`)                                |

The 18 live audit warnings are 16 frozen-title lengths and 2 description lengths. They are
recorded with per-route detail in `docs/seo-audit.json`.

## Brand presentation follow-up (2026-12-05)

A live audit of 52 routes found **0 critical, 18 warnings, 51 sitemap URLs**. The two reported SERP
defects were not missing metadata; they were Google cache and confidence issues:

| Reported                          | Evidence                                                                                                                                                      | Root cause                                                                                                                                                                       | Fix in this tree                                                                                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Old logo in the result            | Google's favicon service returned a pink/teal mark with `Last-Modified: 2026-10-18`; the served icon is the cyan/purple/orange mark, last modified 2026-12-04 | Google cached the pre-rebuild favicon against `/favicon.ico`. Replacing the file in place does not invalidate Google's cache.                                                    | Versioned `/brand/kaplun-icon-v2.*` URLs in the head and manifest, immutable `/brand/` cache, and a build assertion that the homepage declares them and never a build-salted favicon URL. |
| `kaplun.tech` instead of `Kaplun` | The live head already had `WebSite.name = "Kaplun"`, `og:site_name = "Kaplun"` and a title starting with "Kaplun", yet Google printed the domain              | Site names are automated and can lag the home page recrawl. The homepage H1 is the tagline, not the brand, and Google had not yet processed the rebuilt site's identity signals. | `WebSite.alternateName`, the canonical `https://kaplun.tech/` URL, a homepage `WebPage` tied to the Organization, and a 512 px raster Organization logo.                                  |

The remaining owner-only step is Search Console → URL Inspection → request indexing for
`https://kaplun.tech/` and `https://kaplun.tech/influencer-marketing-india`, then allow days to
weeks. Do not add the domain as a site name: Google treats it as an approved label and would keep
printing it. The full runbook is in `docs/SEARCH-ENGINES.md`.

## Limitations

- No Search Console, GA4, backlink or keyword-volume access. Rankings, impressions, field CWV and
  authority were not measured.
- Lab CWV is synthetic; use field data after deploy.
- Production was deployed from this verified tree, which is committed and pushed to `main`; a later
  deploy from `main` reproduces it.
- Titles, H1s, descriptions and visible copy remain the captured originals by user instruction.
  Recommendations in `docs/SEO-STRATEGY.md` that would rewrite them are labelled future-only.
- Cloudflare managed robots is disabled for `kaplun.tech`; the origin `robots.txt` serves the
  allow list. If managed robots is re-enabled, mirror the same allow list and sitemap reference.
- The three comparison guides cover public competitor pages observed on 2026-12-02; competitor
  pricing and features can change, so re-check before relying on a claim.
