# 08 — Pricing page

**Action:** Build `/pricing` with the published model in plain text: fee per live post plus 20% of creator-driven sales; programmes start at 100 seeded products a month, typically about $3,000; product, shipping, creator commissions, milestone rewards, content rights and media spend excluded.

**Evidence:** `aeo/site-audit.md` check 6. Live: `/pricing` returns 404 on both hosts; `ROUTES` has no pricing path; the sitemap has 0 pricing URLs. The fee text exists only in the home FAQ, `/compare/grin-vs-kaplun` and `/guides/creator-programme-cost`, so there is no canonical cost URL.

**Prompts it should move:** p18–p20 (price); b02 ("how much does Kaplun cost"). It also supports p07–p08 budget personas.

**Where it goes:** a new content JSON and page (follow the existing content/template pattern), `src/content/routes.ts` (generated), `src/app/sitemap.ts`, footer/nav, and `public/llms.txt`.

**Status:** remaining.

**Done when live:** 200, indexable, self-canonical, in the sitemap; the model, the 100-product floor and the exclusions are visible; FAQPage schema renders for the visible FAQ; links come from the India hub, the India guide and the footer.

**Copy rules:** USD only. If INR is added, state the FX rate and date. Do not invent a seat price, a minimum contract or a discount. Do not edit the frozen home copy to add the link; footer and India-page links are additive and sufficient.

**Why it matters:** price is one of the few questions where a managed service can be quoted precisely. Without a URL, an engine has to assemble the answer from three pages or guess.
