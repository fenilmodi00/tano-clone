# 03 — Verify Search Console and Bing, submit the sitemap

**Action:** Verify the `kaplun.tech` property in Google Search Console and Bing Webmaster Tools, submit `https://kaplun.tech/sitemap.xml`, and request indexing for `/`, `/influencer-marketing-india` and `/guides/influencer-marketing-india`.

**Evidence:** `aeo/site-audit.md` check 12: live `robots.txt` has no `Sitemap:` line. The audit's "not checked" note records that Search Console, Bing Webmaster Tools and server access logs were unavailable. After the deploy fix, the sitemap emits 47 canonical URLs.

**Prompts it should move:** all 24 discovery prompts indirectly. Engines discover pages through their own indexes; submission shortens the gap between deploy and citation.

**Where it goes:** Google Search Console and Bing Webmaster Tools, DNS or HTML verification, sitemap submission. Sitemap URL: `https://kaplun.tech/sitemap.xml`.

**Status:** remaining (account access).

**Done when:** both properties are verified; the sitemap reports success; the two India URLs show as discovered/indexed; Coverage has no unexplained exclusions. Review India queries after 21 days and feed them into page H2s/FAQs rather than creating new URLs.

**Do not:** create a Google Business Profile unless Kaplun has a verifiable India address and can pass verification. `docs/SEO-STRATEGY.md` cites Google's representation guidelines for this. A fake listing would create a worse accuracy problem than the one it solves.
