# 04 — India landing page (shipped)

**Action:** Ship `/influencer-marketing-india` as the commercial India hub: what an AI-led platform does, managed versus self-serve, India creator discovery, gifting, reporting, pricing and fit.

**Evidence:** `aeo/site-audit.md` check 5. Live: `/influencer-marketing-india` returns 404, the sitemap has 0 India URLs, the footer has 0 links to it, and the home copy has 0× "India". The page exists in the working tree.

**Prompts it should move:** p01–p05 and p07–p10 (best/platform, buyer-word and persona prompts); it also links into the alternatives and cost pages.

**Where it goes:** `src/app/influencer-marketing-india/page.tsx`, `src/content/pages/influencer-marketing-india.json`, `src/content/routes.ts`, `src/app/sitemap.ts`, `src/components/layout/footer.tsx`.

**Status:** live in the 50-route production deploy on 2026-12-02.

**Done when live:** 200; indexable; self-canonical; in the sitemap; linked from the footer; title "AI-Led Influencer Marketing Platform in India | Kaplun"; H1 "AI-led influencer marketing for India's D2C brands"; WebPage, BreadcrumbList and FAQPage JSON-LD present and matching visible content.

**Content boundary:** managed, not self-serve. Fee per live post plus 20% of creator-driven sales; 100 seeded products a month, typically about $3,000; exclusions. No Indian customer, logo, result or case study. Do not add one. Visible home copy is untouched by design.
