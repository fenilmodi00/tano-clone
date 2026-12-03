# 14 — Pricing page and full snippets

**Action:** Add `/pricing` with the published model in plain text, allow full snippets on every route, and refresh the machine-readable copy.

**Evidence:** `aeo/site-check-2026-12-03.json` — live `/pricing` 404, 49 sitemap URLs, one `lastmod` date. `aeo/backtest-2026-12-03.md` — 0 of 10 buyer queries return `kaplun.tech`; price queries are won by cost guides. `aeo/google-ai-links.md` §2 — Google requires an indexed, snippet-eligible page; §5 — `llms.txt` is ignored by Google.

**What changed (working tree, 2026-12-03):**

- `src/content/pages/pricing.json` — fee per live post, 20% share of creator-driven sales, 100 seeded products a month, about $3,000 typical, exclusions, seven FAQs, USD-only note.
- `src/app/pricing/page.tsx` — renders the page through `GuideTemplate`; emits WebPage, BreadcrumbList and FAQPage JSON-LD.
- `src/lib/metadata.ts`, `src/app/layout.tsx` — `max-snippet:-1` alongside the existing `max-image-preview:large` and `max-video-preview:-1`.
- `src/app/sitemap.ts` — `/pricing` priority 0.9.
- `src/components/layout/footer.tsx`, `src/content/pages/influencer-marketing-india.json`, `src/content/pages/guides/influencer-marketing-india.json` — links to `/pricing`.
- `src/lib/site.ts`, `public/llms.txt`, `public/llms-full.txt` — "India's first" replaced with a supportable description; pricing link added.
- `scripts/assert-static-output.mjs`, `src/content/routes.ts` — 51 routes, 50 sitemap URLs.

**Verification:** `npm run check` green — format, content manifest, content validation, lint (0 errors), typecheck, 149/149 tests, 51 static routes, 0 dynamic, sitemap/robots/manifest/OG present. Built `/pricing` HTML checked for title, canonical, `max-snippet`, prices and FAQPage JSON-LD.

**Done when live:** `/pricing` returns 200, is indexable and self-canonical, appears in the sitemap, and the Googlebot meta on a production page contains `max-snippet:-1`.

**Copy rules:** USD only. No seat price, minimum contract, discount or INR figure is invented. Product, shipping, creator commissions, milestone rewards, content rights and media spend stay outside the fee.
