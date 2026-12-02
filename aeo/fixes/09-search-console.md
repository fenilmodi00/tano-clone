# 03 — Verify Search Console and Bing, submit the sitemap

**Action:** Verify the `kaplun.tech` property in Google Search Console and Bing Webmaster Tools, submit `https://kaplun.tech/sitemap.xml`, and request indexing for `/`, `/influencer-marketing-india` and `/guides/influencer-marketing-india`.

**Evidence:** `aeo/site-audit.md` check 12 recorded the pre-deploy state. Live now: `robots.txt` has `Sitemap: https://kaplun.tech/sitemap.xml`, the sitemap has 49 canonical URLs, and IndexNow accepted all 49 URLs on 2026-12-02 (HTTP 202). Search Console and Bing Webmaster verification tokens were not available, so the properties are not yet verified and the sitemap has not been submitted through their consoles.

**Prompts it should move:** all 24 discovery prompts indirectly. Engines discover pages through their own indexes; submission shortens the gap between deploy and citation.

**Where it goes:** Google Search Console and Bing Webmaster Tools, DNS or HTML verification, sitemap submission. Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_BING_SITE_VERIFICATION` and redeploy. Sitemap URL: `https://kaplun.tech/sitemap.xml`. IndexNow is already submitted; the key file is live at `https://kaplun.tech/63a277ed920b9485eabd20cf34647aab.txt`.

**Status:** partial — IndexNow submitted (HTTP 202); Search Console/Bing verification remains.

**Done when:** both properties are verified; the sitemap reports success; the two India pages and three alternatives guides show as discovered/indexed; Coverage has no unexplained exclusions. Review India queries after 21 days and feed them into page H2s/FAQs rather than creating new URLs.

**Do not:** create a Google Business Profile unless Kaplun has a verifiable India address and can pass verification. `docs/SEO-STRATEGY.md` cites Google's representation guidelines for this. A fake listing would create a worse accuracy problem than the one it solves.
