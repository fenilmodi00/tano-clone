# Shipped — Kaplun AEO surface, 2026-12-02 (wave 2)

`npm run check` passes: **50 static routes** (0 dynamic) and **149/149 tests**. The check covers formatting, route-manifest check, content validation, lint, typecheck, tests, build and the static-output assertion.

**Live:** production deployment `dpl_B5QknfPn4U7c2TuYHmzLMBkCDTBU`, aliased to `https://kaplun.tech`. Live checks: home `index, follow`, canonical `https://kaplun.tech`, 49 sitemap URLs, `/partners` noindex and excluded, `llms.txt`/`llms-full.txt` 200, both India pages and the three `/guides/*-alternatives` pages 200 with JSON-LD. Cloudflare managed robots is off; Googlebot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Google-Extended and GPTBot all return 200. `verify:cache` 11/11 and `verify:consent` 27/27 passed live.

## What changed in the working tree

| Area | Files | What shipped |
|---|---|---|
| Indexing and canonical | `src/lib/site.ts` | Production indexing on by default; explicit `NEXT_PUBLIC_ALLOW_INDEXING=false` kill switch; canonical fallback `https://kaplun.tech`; `en_IN`; `areaServed: India`; content date 2026-12-02 |
| Crawl rules | `src/app/robots.ts` | Allow `*` and named search/AI agents; `Sitemap: https://kaplun.tech/sitemap.xml`; `Host` |
| Sitemap | `src/app/sitemap.ts`, `src/content/routes.ts` | 49 sitemap URLs from 50 routes; `/partners` excluded; India and alternatives priorities; two India routes and three alternatives routes added to `ROUTES` |
| Partner app | `src/app/partners/page.tsx` | `/partners` is `noindex, nofollow` |
| India hub | `src/app/influencer-marketing-india/page.tsx`, `src/content/pages/influencer-marketing-india.json` | `/influencer-marketing-india` with title, H1, 7 FAQs and 8 H2s |
| India guide | `src/app/guides/influencer-marketing-india/page.tsx`, `src/content/pages/guides/influencer-marketing-india.json` | `/guides/influencer-marketing-india` with title, H1, 9 H2s and 6 FAQs |
| Schema | `src/lib/structured-data.ts`, `src/components/seo/json-ld.tsx`, `src/app/layout.tsx`, `src/app/page.tsx`, guide/compare/case-study/news templates | Organization, WebSite and Service with `areaServed: India`; WebPage, BreadcrumbList, FAQPage, NewsArticle and Article |
| AI definition | `public/llms.txt`, `public/llms-full.txt` | Concise and full agent context: definition, model, India URLs, pricing, key pages, FAQs and canonical origin |
| Metadata | `src/app/layout.tsx`, `src/lib/metadata.ts`, `src/app/manifest.ts` | `en-IN`, India keywords, `geo.region`/`geo.placename`, larger image previews, author/publisher fields |
| Navigation | `src/components/layout/footer.tsx` | Footer links to the India hub, India guide and three alternatives guides |
| Search/AI submission | `src/lib/metadata.ts`, `scripts/indexnow.mjs`, `docs/SEARCH-ENGINES.md`, `docs/AI-AGENTS.md` | Env-driven Google/Bing verification tags; IndexNow CLI; Search Console/Bing/ChatGPT/Perplexity runbook |

## Deployment values

```
NEXT_PUBLIC_SITE_URL=https://kaplun.tech
NEXT_PUBLIC_ALLOW_INDEXING=true
```

`.env.example` still contains `NEXT_PUBLIC_ALLOW_INDEXING=false` as the local/preview default. Do not copy that value into production: the explicit `false` overrides the production default and returns the site to `noindex`. Production Vercel has `true`.

## Status

- The changes are **committed** (`6062ef5`, plus `4e12fc3` for the IndexNow key/live note) and **deployed** to production `dpl_B5QknfPn4U7c2TuYHmzLMBkCDTBU` on `https://kaplun.tech`.
- Live: 50 routes, 49 sitemap URLs, home/India/alternatives indexable and self-canonical; `/partners` noindex; `llms.txt`/`llms-full.txt` 200; Googlebot/OAI-SearchBot/ChatGPT-User/PerplexityBot/Claude-SearchBot/Google-Extended/GPTBot 200; Cloudflare managed robots off.
- Vercel Analytics and SpeedInsights are mounted through the consent-gated `ConsentAnalytics` loader; Web Analytics is enabled. Live `verify:cache` 11/11 and `verify:consent` 27/27 passed. No AI-referral baseline exists yet (fix 12).
- IndexNow: 49 URLs submitted on 2026-12-02, HTTP 202. Key file live at `https://kaplun.tech/63a277ed920b9485eabd20cf34647aab.txt`.
- Remaining: Search Console/Bing verification tokens and console sitemap submission; live SEO audit doc update; `/pricing`; third-party lists and authority.
