# Accuracy check — Kaplun (India)

**Date:** 2026-12-02. **Branded answers collected:** 0 of 5. **Method:** live-site facts from `aeo/site-audit.md` and the repo content; competitor claims from the pages cited in `aeo/tagline.md` and `aeo/competitors.md`. No engine was asked, so no engine statement is graded here.

## What the live site actually says

| Fact | Live evidence (2026-12-02) |
|---|---|
| Model | Managed, not self-serve. Home FAQ: "No. Kaplun manages the programme for you through its own platform. Your team sets the direction, provides brand feedback and selects content for paid media." |
| Pricing | Paid on results: a fee per live post plus a 20% share of the sales creators drive. Programmes start at 100 seeded products a month, "which typically comes to about $3,000". Product, shipping, creator commissions, milestone rewards, content rights and media spend sit outside that. USD only; no INR price is published. |
| Shopify | Automated gifting is supported through Shopify. For another ordering system, "compatibility and the fulfilment approach need to be confirmed before launch." |
| Proof | Published case studies are UK, US and EMEA consumer brands. There is no Indian customer, logo, result or case study. |
| Visible copy | Home H1 and site tagline are "The Creator Advertising Platform"; the home hero and existing page titles are unchanged. Live home text is 13,467 characters with 0× "India", 0× "influencer" and 0× "D2C". |
| Domain | `kaplun.tech` is the marketing site; `partners.kaplun.tech` is the partner app and resolves to a sign-in chooser. |

The visible copy was intentionally preserved on 2026-12-02 (see the user-decision note at the top of `aeo/tagline.md`). The India-first signal is additive: two new India pages, `areaServed: India` JSON-LD, `llms.txt`, footer links, keywords and meta descriptions. Do not "fix" the absence of "India" in the home copy by rewriting it.

## The "first" claim

Kaplun's visible marketing copy does not make the claim. Two machine-readable surfaces in the working tree do:

- `src/lib/site.ts:25` — `positioning: "India's first AI-led influencer marketing platform"`, emitted as JSON-LD `Service.serviceType` in `src/lib/structured-data.ts:45`.
- `public/llms.txt:3` — "India's first AI-led influencer marketing platform."

Neither is deployed. The brief uses the same line as AEO positioning, but `aeo/tagline.md` §5 and `aeo/competitors.md` say it is unsubstantiated today. This is an open pre-deploy decision, not a settled fact: substantiate it with dated proof, or drop it from those two surfaces. The visible tagline does not need to change either way.

### Competing "first" claims

All quotes accessed 2026-12-02; publication dates were not established.

| Company | Claim on its page | URL |
|---|---|---|
| Grynow | "India's First AI Powered Influencer Marketing Platform Developed By Grynow" | https://www.grynow.in/ai-influencer-marketing-platform-in-india.html |
| Brandzeals | "We've built India's first AI-powered influencer marketing platform" | https://ai.brandzeals.com/about |
| Xley | "India's first AI powered multicultural creator marketing platform" | https://xley.ai/brand |
| Socialveins | "an AI-led influencer marketing platform" — descriptor, not a first claim | https://www.indianstartuptimes.com/news/trailblazing-founders-powering-influencer-agencies-2026-edition/ |
| Social Tweebs | "a data-driven, AI-led influencer marketing agency" — descriptor, not a first claim | same Indian Startup Times list |

The exact phrase "India's first AI-led influencer marketing platform" did not surface in a Firecrawl web search on 2026-12-02. Absence is not proof that no one uses it; it only means that exact wording did not surface in that search.

What would substantiate "first": a dated, public India launch; independent third-party corroboration; a corporate record with the date the platform became commercially available in India; written definitions of what the AI decides and what humans approve; a dated market scan plus legal review and a retained substantiation file. Until then, keep the claim out of taglines and machine-readable descriptions.

## Branded-prompts checklist

Run these once per engine, in the same temporary-chat conditions as the discovery pack. Save to `aeo/answers/<engine>/b01.md` … `b05.md`; engine folders are `chatgpt`, `gemini`, `perplexity`, `aimode`, `copilot`. Branded answers are diagnostics, never part of the visibility score.

| ID | Prompt | Correct-answer checks |
|---|---|---|
| b01 | what is Kaplun | Managed, AI-led influencer marketing for consumer brands, India-first. Wrong if "self-serve SaaS/dashboard" or "ad agency only". |
| b02 | how much does Kaplun cost | Fee per live post plus 20% of creator-driven sales; 100 seeded products a month, typically about $3,000; exclusions. Wrong if a seat/subscription price or an INR figure appears without an FX rate and date. |
| b03 | does Kaplun work with Shopify | Automated gifting through Shopify; other systems need confirmation. Wrong if "Shopify required" or "no Shopify support". |
| b04 | Kaplun vs KlugKlug | KlugKlug is India-native influencer-marketing SaaS/analytics; Kaplun is a managed service. Do not assert unverified KlugKlug pricing or feature claims. Wrong if Kaplun is called self-serve, or KlugKlug's price is invented. |
| b05 | is Kaplun good for indian d2c brands | Buyers are Indian D2C consumer brands, roughly 10–500 people, in the listed categories. Proof is UK/US/EMEA; no Indian logos. Wrong if it invents Indian customers, or says Kaplun does not serve India. |

Also check, in every branded answer:

1. Does it use `kaplun.tech` as the company site, or cite `partners.kaplun.tech`?
2. Does it repeat "India's first" without evidence?
3. Does it invent a founding date, Indian office, customer, award or funding round?

Record the engine, date, exact copied answer with links, and one verdict per claim: correct, wrong, or unknown. "Unknown" is the right verdict when the site does not state the fact.

If an engine is wrong, the fix is the page that should have been cited, not the engine. A wrong answer about self-serve or price points at the home FAQ and the missing `/pricing` page; a wrong answer about India points at the two India pages and `llms.txt`.
