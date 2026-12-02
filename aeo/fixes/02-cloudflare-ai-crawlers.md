# 02 — Allow PerplexityBot and set the AI crawl policy

**Action:** Turn off Cloudflare's managed robots.txt so the origin policy governs, and allow the AI search/user crawlers needed for citations. The origin robots allows Googlebot, OAI-SearchBot, ChatGPT-User, PerplexityBot/User, Claude-Search/User, Google-Extended, Bingbot and the rest.

**Evidence:** `aeo/site-audit.md` checks 2 and 11 recorded the pre-change 403s. Cloudflare `bot-management` now shows `is_robots_txt_managed=false`; live `robots.txt` is the origin allow list with `Host: kaplun.tech` and `Sitemap: https://kaplun.tech/sitemap.xml`. Googlebot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Google-Extended and GPTBot all return 200 on the live India and alternatives pages.

**Prompts it should move:** all 24 discovery prompts; Perplexity and Gemini are directly affected.

**Where it goes:** Cloudflare zone `kaplun.tech` → Bot Management / managed robots.

**Status:** done — live on 2026-12-02.

**Done when:** PerplexityBot, OAI-SearchBot, ChatGPT-User and Googlebot all get `200`; the served `robots.txt` is the origin policy; managed robots remains off. All confirmed live. Re-check if a dashboard change re-enables managed robots or a WAF rule.

**Caveat:** the UA matrix comes from this host's IP with spoofed user agents; Cloudflare verifies some bots by IP. Confirm a regression in the firewall/bot logs before changing a rule.
