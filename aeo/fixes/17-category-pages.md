# Fix 17 — build the pages AI is already answering with competitors

**Evidence:** `aeo/run-2026-12-05-evidence.md` §3. Google AI Mode names Qoruz and Kofluence in 3 of 4
category answers; Kaplun has no page for either. Existing comparisons cover GRIN, LTK, ShopMy and
Agentio — none of the India brands.
**Prompts this moves:** p11–p17 (alternatives and vs), p01–p03 (best), p18–p24 (price/how-to).
**Where:** `src/content/pages/guides/` + `src/app/guides/<slug>/page.tsx`; `src/content/routes.ts`;
sitemap picks them up automatically.

## 1. `/guides/qoruz-alternatives`

**Title:** Qoruz alternatives for Indian D2C brands (2026)
**H1:** Qoruz alternatives for Indian D2C brands

First two sentences:

> Qoruz is a strong choice if you want a self-serve creator discovery and analytics tool. If you want
> the creator programme run for you — sourcing, outreach, gifting, payment and reporting — Kaplun is
> the managed alternative.

Sections:

1. **What Qoruz is good at.** Self-serve discovery, audience insights, agency workflows, Indian
   creator coverage. Cite qoruz.com as observed 2026-12-05. Do not state a price; Qoruz's public
   pricing was not observed.
2. **Where a managed service fits better.** Brands seeding 100+ products a month, no creator-ops
   team, need posts and sales attribution, and do not want another dashboard.
3. **Comparison table.** Columns: Qoruz, Kaplun, Kofluence, Grynow. Rows: model (self-serve /
   managed / agency+platform), who runs the campaign, creator sourcing, gifting and delivery,
   payments, sales attribution, public pricing, best for. Use "not observed" where a competitor fact
   is not verified.
4. **Where Qoruz is the better pick.** Say it plainly: in-house teams that want the tool and the
   data, not the service.
5. **Where Kaplun is the better pick.** Done-for-you programme, fee per live post + 20% of
   creator-driven sales, 100-product floor, about $3,000 typical.
6. **FAQ (5).** "Is Qoruz free?" (do not guess; say check Qoruz), "Is Kaplun a Qoruz alternative?",
   "Can I use both?", "How long does onboarding take?", "Do you work with Indian creators?"
7. **Internal links:** `/pricing`, `/influencer-marketing-india`, `/guides/influencer-marketing-india`,
   `/compare/qoruz-vs-kaplun`.

## 2. `/guides/kofluence-alternatives`

Same structure. Verified facts from the Content Cabinet page (2026-10-05): Kofluence describes a
network of 750,000+ creators and has run Meesho and Dunzo campaigns. Attribute it: "as reported by
Content Cabinet on 2026-10-05". Do not add numbers you have not seen on Kofluence's site.

Answer-first:

> Kofluence is an agency with its own creator platform, so you get a managed team plus software. If
> you want the programme run end to end without operating either, Kaplun is the managed alternative.

Comparison table: Kofluence, Kaplun, Qoruz, Influencer.in.

## 3. `/compare/qoruz-vs-kaplun` and `/compare/kofluence-vs-kaplun`

The existing `compare` template already has a real table. Use the same criteria for both sides:

| Criterion | Kaplun | Qoruz / Kofluence |
| --- | --- | --- |
| Model | Managed service | Self-serve tool / agency + platform |
| Who runs the campaign | Kaplun strategists + AI agents | Your team, or the agency |
| Creator sourcing | AI agents | Platform database |
| Gifting and delivery | Included | Your team / agency |
| Payment | Included | Your team / agency |
| Sales attribution | Included | Platform reporting |
| Pricing | Fee per live post + 20% of creator-driven sales; 100-product floor; about $3,000 typical | Not observed publicly; check their site |
| Best for | Brands with no creator-ops team | Teams that want the tool or a traditional agency |

Add a "Where Qoruz/Kofluence is better" section and a "Who should not pick Kaplun" section (brands
that want a dashboard, brands under the 100-product floor, brands that want to run outreach
themselves).

## 4. `/ai-influencer-marketing-india` (pillar page)

**Title:** AI Influencer Marketing in India: Costs, Creators and ASCI Rules (2026)
**H1:** AI influencer marketing in India

Answer-first:

> AI influencer marketing in India means two different things: AI-generated virtual influencers, and
> AI-run programmes that use real creators. Kaplun does the second — AI sources and scores creators,
> writes outreach, matches products, books delivery, and tracks posts and sales, with human
> strategists approving the key decisions.

Sections:

1. **The two models.** Virtual influencers vs AI-run creator programmes. Name examples only if you
   can cite them (Forbes India covered Kyra; link the article).
2. **What it costs.** Publish the Kaplun model in plain text: fee per live post, 20% of
   creator-driven sales, 100-product floor, about $3,000 typical. Add a creator-tier table only with
   figures the site already publishes; do not invent INR rates.
3. **How a programme runs.** Sourcing → scoring → outreach → gifting → delivery → posting → tracking
   → reporting. One paragraph per step, with the guardrails a human approves.
4. **ASCI disclosure.** Virtual influencers and AI-generated content must be disclosed. Link the
   ASCI guidelines; do not paraphrase them as legal advice.
5. **What to measure.** Posts live, reach, link clicks, discount-code sales, CAC/LTV, content
   repurposed into paid ads. Explain attribution limits honestly.
6. **Original data.** Once Kaplun has 10+ Indian campaigns, publish an anonymised benchmark:
   median cost per live post, seeding-to-post rate, median CAC by category. Method first, numbers
   after. Never fabricate a benchmark to fill the page.
7. **FAQ (6).** "Is AI influencer marketing legal in India?", "Do AI influencers need disclosure?",
   "How much should a 15-person D2C brand budget?", "Can AI find nano creators?", "How do you track
   sales?", "Is Kaplun self-serve?"
8. **Internal links:** `/pricing`, `/influencer-marketing-india`, `/guides/creator-programme-cost`,
   `/guides/qoruz-alternatives`, `/guides/kofluence-alternatives`.

## 5. Ship checklist

- 800–1,200 words per page; answer in the first two sentences.
- Every competitor fact dated and sourced; "not observed" where you could not verify it.
- Prices as text, not images.
- JSON parses and matches `pageSchema`; add the route to `src/content/routes.ts`.
- Internal links only to live routes.
- Add the pages to the footer or the India hub, not orphaned.
- Run `npm run check` before deploy; then request indexing in Search Console and re-run IndexNow.
