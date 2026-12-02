# Competitors and why AI answers go to them

**Date:** 2026-12-02. **Method:** desk research from the sources below, plus the live-site
crawl in `aeo/site-check.json`. No live AI-engine answers were collected in this run, so this
is a sourced market map and a set of hypotheses to test, not a measured recommendation rate.
The timeboxed competitor-research agent did not finish; the table below is limited to claims
and pages that were verified in `aeo/tagline.md` or recorded in `aeo/brand.json`.

## The "India's first" claim is already contested

The exact phrase is not unique. At least three Indian platforms already make a first-place
claim, and two more use "AI-led" in their category copy:

| Company | Claim / positioning | Source (accessed 2026-12-02) |
|---|---|---|
| Grynow | "India's First AI Powered Influencer Marketing Platform" | https://www.grynow.in/ai-influencer-marketing-platform-in-india.html |
| Brandzeals | "We've built India's first AI-powered influencer marketing platform" | https://ai.brandzeals.com/about |
| Xley | "India's first AI powered multicultural creator marketing platform" | https://xley.ai/brand |
| Socialveins | "an AI-led influencer marketing platform" | https://www.indianstartuptimes.com/news/trailblazing-founders-powering-influencer-agencies-2026-edition/ |
| Social Tweebs | "a data-driven, AI-led influencer marketing agency" | same Indian Startup Times list |

**Verdict:** do not put "India's first" in a tagline, meta title or H1. Keep it as internal
positioning until there is a dated launch record, independent corroboration and legal sign-off.
The existing marketing copy does not make the claim, and this run preserves it. The claim
still appears in `site.positioning` and `llms.txt`; treat that as a substantiation task before
launch, not as proof.

## Category competitors

| Competitor | What it is | India signal | Pricing | Evidence |
|---|---|---|---|---|
| KlugKlug | India-native influencer-marketing SaaS | India-first product and case studies | unknown | domain recorded in `aeo/brand.json`; not independently verified in this run |
| Influencer.in | Indian influencer-marketing platform / network | India | unknown | domain recorded in `aeo/brand.json` |
| Chtrbox | Indian influencer-marketing agency / platform | India | unknown | domain recorded in `aeo/brand.json` |
| BigBang Social | Indian creator-marketing platform | India | unknown | domain recorded in `aeo/brand.json` |
| GRIN | Creator-management software | Global; used by Indian brands | subscription; public pricing page | https://grin.co/ |
| Aspire | Creator-marketing platform | Global | unknown | https://aspire.io/ |
| Tano | "The Creator Advertising Platform" | Western adtech vocabulary | unknown | https://www.tano.ai/ |
| Agentio | "creator advertising platform" | Western adtech vocabulary | unknown | https://www.beanstalkevents.com/partners/agentio |
| Discovr | "The AI-native platform for creator advertising" | Western adtech vocabulary | unknown | https://getdiscovr.ai/ |

The four India-native tools share the category words Indian buyers type. The global tools win
on comparison pages, listicles and integrations. Kaplun's differentiator is the managed,
AI-led operating model: it runs sourcing, outreach, gifting, tracking and reporting, rather
than selling a dashboard.

## Why competitors are likely to win AI answers

These are hypotheses from the live crawl and desk research; they are not measured AI answers.

1. **They use the buyer's category words in the title.** A page titled "AI influencer marketing
   platform in India" can be quoted for that question. "The Creator Advertising Platform" shares
   no query terms with it. The new India pages fix this without changing the home copy.
2. **They have more third-party mentions.** Grynow, Brandzeals and Xley each publish a first-place
   claim; Indian Startup Times lists Socialveins and Social Tweebs. Kaplun has no equivalent
   Indian list entry found in this pass.
3. **They publish comparison and pricing pages.** GRIN exposes pricing; the India-native tools
   publish service pages. Kaplun's price is quotable inside the home FAQ and the
   creator-programme-cost guide, but there is no `/pricing` URL (see `aeo/site-audit.md`, check 6).
4. **Their pages are indexable.** Kaplun's live pages are `noindex` and canonicalise to the
   partner app. None of the copy or schema work can be cited until that is fixed.

## Pages and profiles to target

| Page / publisher | Why | Kaplun today | Action |
|---|---|---|---|
| Indian Startup Times founder list | Names Socialveins and Social Tweebs with AI-led language | absent | Ask for inclusion with a one-line description and a link to the India page |
| Grynow "AI influencer marketing platform in India" | Owns the exact category query and the first claim | absent | Build a fair comparison page; do not repeat the first claim |
| Brandzeals /about | First-claim page, likely cited for category questions | absent | Same: comparison page and directory profile |
| Xley /brand | First-claim page for multicultural creator marketing | absent | Same |
| Tano / Agentio / Discovr | Share the "creator advertising platform" label | same label, no India proof | Differentiate with India + managed-service + paid-on-results copy on the new pages |
| G2 / Capterra / LinkedIn / Crunchbase | AI engines use profile descriptions | description not verified in this run | Make the one-line description match the new India page: managed, AI-led, India-first, D2C |

No contact or update form was verified for these pages; do not send outreach until the publisher
and route are confirmed.

## Limits

- No live AI-engine answers; no recommendation rate, share of voice or citation share.
- Pricing for most India-native tools is `unknown`; do not quote a number without a source.
- The competitor-research agent was timeboxed and did not complete its independent domain and
  pricing verification. Treat the India-native rows as a starting list, not a census.
- The first-claim sources are the companies' own pages; they are evidence of the claim, not
  evidence that the claim is true.
