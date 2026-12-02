# 07 — llms.txt (shipped)

**Action:** Ship `public/llms.txt` with a one-paragraph definition, the managed-service model, India positioning, the two India URLs, the pricing summary, key pages and contact.

**Evidence:** `aeo/site-audit.md` check 9. Live: `https://kaplun.tech/llms.txt` returns 404 with the Next 404 page; the same on the partner host; PerplexityBot also gets 403 on the URL. No `llms.txt` existed in `public/` or `src/app/`. The working tree adds `public/llms.txt`.

**Prompts it should move:** chat-style retrieval for b01 and p01–p05; it gives an engine a short, quotable definition and the correct canonical origin.

**Where it goes:** `public/llms.txt`.

**Status:** live in the 50-route production deploy on 2026-12-02. `llms.txt` and `llms-full.txt` return 200; Cloudflare managed robots is off and PerplexityBot gets 200.

**Done when live:** `https://kaplun.tech/llms.txt` returns 200 `text/plain`; it names `kaplun.tech` as the marketing origin and `partners.kaplun.tech` as the app; its URLs resolve; it states managed-not-self-serve and the published pricing model without INR.

**Open item:** line 3 says "India's first AI-led influencer marketing platform." Either substantiate it (fix 13) or remove it before deploy. The rest of the file is accurate today.

**Maintenance:** update the "Last updated" date and key pages when routes ship. Do not let it become a second, stale copy of the site.
