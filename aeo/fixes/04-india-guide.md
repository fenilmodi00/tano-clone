# 05 — India guide (shipped)

**Action:** Ship `/guides/influencer-marketing-india` as the informational India guide: how the market works, finding and checking creators, nano/micro/macro bands, costs, collaboration, measurement and ASCI disclosure.

**Evidence:** `aeo/site-audit.md` check 5. Live: `/guides/influencer-marketing-india` returns 404; the sitemap has 0 India URLs; no footer link. Check 6 records that the cost text exists only inside guides and the home FAQ, with no canonical pricing URL. The page exists in the working tree.

**Prompts it should move:** p18–p24 (price and how-to), especially p21–p24; also p08–p10 (persona/budget).

**Where it goes:** `src/app/guides/influencer-marketing-india/page.tsx`, `src/content/pages/guides/influencer-marketing-india.json`, `src/content/routes.ts`, `src/app/sitemap.ts`, `src/components/layout/footer.tsx`.

**Status:** live in the 50-route production deploy on 2026-12-02.

**Done when live:** 200; indexable; self-canonical; in the sitemap; linked from the India hub and footer; title "Influencer Marketing in India: D2C Brand Guide | Kaplun"; H1 "Influencer marketing in India: a practical guide"; 9 H2s and 6 FAQs; FAQPage schema only for the visible FAQ.

**Content boundary:** cost figures must come from cited public reports or be labelled as ranges/estimates. No invented INR creator rate, no invented customer, no "India's first" claim. The guide answers the buyer's question; it does not compete with the hub for the same head term.
