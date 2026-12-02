# 09 — India comparison pages

**Action:** Build fair comparison pages for the India incumbents buyers ask about: KlugKlug, Influencer.in, Chtrbox and BigBang Social, each against Kaplun's managed model.

**Evidence:** `aeo/prompts.md` p11–p17 are alternatives and head-to-head prompts. The existing compare library covers Agentio, GRIN, LTK and ShopMy (`src/content/routes.ts`, footer), not an India incumbent. `aeo/competitors.md` records what each India tool is and warns that most pricing is unknown.

**Prompts it should move:** p11–p14 (alternatives), p15–p17 (competitor vs competitor, where Kaplun can appear as the managed alternative), b04.

**Where it goes:** three guide URLs shipped instead of the compare template: `/guides/klugklug-alternatives`, `/guides/influencer-in-alternatives`, `/guides/chtrbox-alternatives`; linked from the footer and cross-linked to the India hub/guide and cost guide.

**Status:** live for KlugKlug, Influencer.in and Chtrbox on 2026-12-02. BigBang Social remains a P2 brief.

**Done when live:** each page is 200, indexable, self-canonical, in the 49-URL sitemap, with WebPage/Breadcrumb/FAQPage JSON-LD; it states what the competitor does, who it fits and where the models differ; it carries a visible "facts checked" date; it invents no feature, customer or price. All three shipped pages pass these checks. If the competitor publishes no price, write "no public price found".

**Ranking note:** build KlugKlug and Influencer.in first. They own the clearest India category queries. Chtrbox is an agency comparison; BigBang Social is a marketplace comparison. Keep each page to one named incumbent; no generic "top 10" listicle.

**Claim rule:** do not repeat "India's first" on these pages. Compare operating models: managed versus self-serve, programme versus campaign, results-linked fee versus subscription.
