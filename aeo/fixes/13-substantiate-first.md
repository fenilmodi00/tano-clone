# 13 — Substantiate or drop "first"

**Action:** Decide whether "India's first AI-led influencer marketing platform" is substantiated. If it is, keep a dated evidence file; if it is not, drop it from the two machine-readable surfaces that carry it.

**Evidence:** `aeo/accuracy.md`. The claim is not in visible marketing copy. It is in `src/lib/site.ts:25` (`positioning`), emitted as JSON-LD `Service.serviceType` in `src/lib/structured-data.ts:45`, and in `public/llms.txt:3`. Grynow, Brandzeals and Xley make near-identical "first" claims (URLs in `aeo/accuracy.md`). Kaplun has no Indian customer, logo, result or case study, and no India launch date was found.

**Prompts it should move:** b01 and b05; any branded answer that repeats the claim. It protects every discovery answer from a correction.

**Where it goes:** `src/lib/site.ts` and `public/llms.txt`. The visible tagline, home H1, footer line and page titles stay unchanged either way, per the user's frozen-copy decision.

**Status:** blocked — needs a user/legal decision plus evidence, not more copywriting.

**Done when either:** (a) a dated India launch record, independent corroboration, a corporate record and legal sign-off are on file, and the claim stays; or (b) both surfaces say "AI-led influencer marketing for India's D2C brands" with no superlative. Do not deploy JSON-LD that asserts "first" while the file is unresolved.

**Safe alternative:** "AI-led influencer marketing for India's D2C brands" preserves the category, market, buyer and mechanism without a factual superlative.
