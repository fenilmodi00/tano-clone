# Wave 2 — Googlebot + ChatGPT listing pass (2026-12-02)

Read `aeo/brief.md` first. It contains the brand facts, the frozen-copy decision and the
deployment state. This file adds the wave-2 target and ownership.

## Target

- **Primary:** Googlebot (Google Search / AI Overviews) and ChatGPT (OAI-SearchBot and
  ChatGPT-User; ChatGPT search leans on Bing's index).
- **Secondary:** PerplexityBot/Perplexity-User and Claude Code/Claude-SearchBot.
- **Not a goal:** rewriting existing marketing titles, H1s, headings, body copy or the
  "The Creator Advertising Platform" tagline. Existing copy stays frozen.
- **Additive surfaces only:** new guide pages, verification metadata, IndexNow, `llms-full.txt`,
  internal links, docs.

## Facts

- Canonical marketing origin: `https://kaplun.tech`. Partner app: `partners.kaplun.tech`
  (root 307s to `/partners`; never use as the marketing canonical).
- Production env is set: `NEXT_PUBLIC_SITE_URL=https://kaplun.tech`,
  `NEXT_PUBLIC_ALLOW_INDEXING=true`. Not deployed yet.
- Current route count is 47. Wave 2 adds three guide routes, making 50.
- Existing India pages: `/influencer-marketing-india`, `/guides/influencer-marketing-india`.
- Existing India guide covers cost, creator tiers, collaboration, measurement and ASCI.
- Published proof is UK/US/EMEA only. Never invent Indian customers, logos, results or INR rates.
- Pricing: fee per live post + 20% of creator-driven sales; programmes start at 100 seeded
  products/month, typically about $3,000; product, shipping, commissions, rewards, rights and
  media are excluded.

## Competitor facts (public pages, observed 2026-12-02)

Use `docs/SEO-STRATEGY.md` section 3 for the sourced snapshot. Keep every claim fair and dated.
- KlugKlug: influencer discovery/analytics SaaS and global creator database; public pages include
  `/influencer-discovery`, `/detect-fake-followers`, `/blog/lifestyle-influencers-in-india`; no
  public pricing page observed; no managed-service positioning observed.
- Influencer.in: "Best Influencer Marketing Platform & Agency In India"; platform plus agency,
  city/niche creator lists, vernacular campaigns, case studies (Oziva, Puma, PUBG), guides.
- Chtrbox: Mumbai influencer marketing agency; campaign planning/execution; Bharatbox for Tier 2/3;
  Chtr Studios; no public pricing page observed; agency project model.

For all three: say "as observed on 2026-12-02" where the fact could change. Do not state a
competitor price, customer count, reach or feature you have not verified.

## File ownership

- Wave-2 tasks only edit the files named in their task.
- Do not touch: `src/app/layout.tsx`, `src/app/_runtime/consent-*`, `src/components/layout/consent-*`,
  `src/lib/consent.ts`, `src/styles/consent.css`, `next.config.ts`, `vercel.json`.
- The orchestrator owns `src/content/routes.ts`, `scripts/assert-static-output.mjs`,
  `src/components/layout/footer.tsx`, README/AGENTS/ARCHITECTURE counts, formatting and all gates.
- No task runs formatters, lint, typecheck, tests, builds or deploys.

## Acceptance for content tasks

- JSON parses and matches `pageSchema`; only prose/list/table blocks (FAQ is a top-level `faq`
  array).
- 800–1,200 words; direct answer in the first two sentences; 5–6 FAQs; fair comparison table;
  sourced competitor claims; no invented numbers.
- Internal links only to existing routes plus the two India pages; no broken hrefs.
- `page.tsx` imports `buildPageMetadata` and `GuideTemplate` and renders the JSON.
