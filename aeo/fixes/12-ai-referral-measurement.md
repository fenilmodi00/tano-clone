# 12 — AI referral measurement

**Action:** Measure AI referrals and citations: which engines send visitors, which pages they land on, and whether Kaplun is named, cited or first in the 24 discovery prompts.

**Evidence:** `aeo/site-audit.md` "not checked" note: no analytics, server access logs by AI crawler or Search Console access. Vercel Analytics and SpeedInsights are mounted through the consent-gated `ConsentAnalytics` loader (`src/app/_runtime/consent-analytics.tsx`). Web Analytics is enabled for `kaplun-web`; Speed Insights activates on deploy. No baseline exists today.

**Prompts it should move:** none directly; this is how every prompt's movement is judged.

**Where it goes:** Vercel Analytics referrer/UTM reporting; a server log query for AI crawler user agents; a monthly manual answer audit using `aeo/paste-pack.md`.

**Status:** draft.

**Done when:** a dashboard shows referrals from `chatgpt.com`, `perplexity.ai`, `gemini.google.com` and `copilot.microsoft.com`; a monthly sheet records the 24 discovery answers per engine and whether Kaplun is named, cited or first; branded answers are kept in a separate accuracy sheet. Pages that should have been cited are fixed.

**Rules:** one sample is directional; use the 3-sample rule for p11–p20 and report "2 of 3". Do not compare rates before deploy with rates after deploy as if the site were unchanged. Do not claim causation from a referral spike without a dated answer set.

**Baseline:** zero answers and no deployed AEO surface. Record the first month after deploy as the baseline, not as growth.
