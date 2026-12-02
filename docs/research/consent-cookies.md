# Consent and cookies for kaplun.tech

**Status:** research note for the consent/cookie implementation on the Kaplun marketing site.
**Snapshot:** 2 December 2026, working tree at `/home/boxd/tano-clone`. Line-level details may move while other agents edit the same files.
**Scope:** the public marketing site (`kaplun.tech`, `lang="en-IN"`, India market, Kaplun Limited as controller). No logged-in product area, checkout, or sensitive-data processing is in scope.
**Not legal advice.** This is an engineering and policy research report, not a legal opinion. Have counsel review the final banner copy and privacy-policy table, especially for India (DPDP) and California (CCPA/CPRA).

All web sources were accessed on **2 December 2026**. Links are collected in [Sources](#sources).

---

## 1. Executive recommendation

### Use

| Decision | Recommendation | Why |
| --- | --- | --- |
| Consent mechanism | Keep the first-party banner and `kaplun_consent` cookie; do not add a third-party CMP for this small surface. | Three categories, five tag integrations (GA4, Google Ads, Meta, RB2B, Vercel), no logged-in area. A CMP would add another script and another processor without solving a problem the current banner does not already solve. Revisit if the vendor list or purposes grow, or if a partner requires IAB TCF. |
| Categories | Strictly necessary, analytics, marketing. Fold “visitor identification” into marketing. | The site already treats RB2B as marketing. A separate RB2B toggle would be a distinction without a difference and would reduce consent rates without improving control. |
| Defaults | Analytics off, marketing off, necessary on. | Non-essential storage must wait for a clear affirmative action. |
| Consent Mode | Basic Consent Mode v2: do not load Google tags before consent; set defaults to denied first anyway. | Avoids pre-consent pings and cookie writes. Advanced mode’s cookieless pings are still processing and are harder to defend on a marketing site. |
| Analytics | GA4 only after analytics consent, with 13-month cookies, `anonymize_ip`, `allow_google_signals: false`. | 13 months is a conservative cap; GA4 defaults to 2 years. |
| Marketing | Google Ads, Meta Pixel, and RB2B only after marketing consent. | All three support advertising, remarketing, or visitor identification; none is strictly necessary. |
| Vercel | Gate Vercel Analytics and Speed Insights behind analytics consent even though they are cookieless. | The contract says to gate them; it also keeps the policy simple and avoids re-review if Vercel changes storage behavior. |
| Record | `kaplun_consent`, 180 days, host-only, `SameSite=Lax`, `Secure` on HTTPS only. | 180 days matches the CNIL’s six-month re-ask benchmark and is shorter than the 13-month ceiling the CNIL uses for exempt analytics. |
| California | Honor Global Privacy Control (GPC) and provide a “Your privacy choices” route if CCPA applies. | CCPA/CPRA is opt-out for sale/sharing, not opt-in for all cookies. The banner can be stricter, but it cannot ignore GPC. |

### Do not use

| Anti-pattern | Why not | Use instead |
| --- | --- | --- |
| A cookie wall or “accept to enter” | Consent is not freely given if access depends on accepting non-essential storage. | Let visitors read the site with analytics and marketing off. |
| Pre-ticked analytics/marketing toggles | Pre-ticked boxes and default-on settings are not valid consent. | Default both toggles off; require an explicit save or accept. |
| “By continuing to browse you accept” | Scrolling, silence, closing the banner, or continued navigation is not a clear affirmative act. | Explicit Accept / Reject / Save choices. |
| A single “Accept” button with “Reject” hidden in a link or second layer | Reject must be as easy and prominent as accept. | Same button component, same size, same row or same column. |
| Loading GA4, Google Ads, Meta, or RB2B on first paint “to see if consent is needed” | The script itself may set cookies or send identifiers before the decision. | Load nothing third-party until the matching category is true. |
| Treating RB2B as “functional” or “essential” because the vendor says so | Vendor classification is not a legal conclusion; the site’s own policy calls it marketing/visitor identification. | Marketing consent only. |
| Using `localStorage` as the source of truth for consent | It is not sent to the server, is harder to audit, and the current contract uses a cookie. | `kaplun_consent` cookie, with one-time legacy migration. |
| A `Domain=.kaplun.tech` cookie | It broadens scope to every subdomain without need. | Host-only cookie; apex and `www` keep separate choices unless a deliberate cross-subdomain design is approved. |
| `HttpOnly` on the consent cookie | The client must read it to gate tags. | Normal first-party cookie, no `HttpOnly`. |
| 2-year GA4 cookies | Longer than needed and inconsistent with the policy table. | 13 months (`cookie_expires: 34128000` seconds). |
| Session replay, heatmaps, fingerprinting, or “visitor intelligence” beyond RB2B | Highly intrusive, likely to require explicit consent and a DPIA, and not needed for this site. | Aggregate analytics plus consented RB2B. |
| “Legitimate interest” as the basis for analytics/marketing cookies | ePrivacy/PECR requires consent for non-essential storage regardless of the GDPR lawful basis. | Consent for the storage; GDPR Art 6(1)(a) for the associated personal-data processing. |

### Current state in one paragraph

The working tree already contains a solid first-party implementation: `src/lib/consent.ts` writes/parses the cookie, migrates the legacy `localStorage` value, and broadcasts changes; `consent-banner.tsx` has summary and preferences views with equal Accept/Reject buttons, a Customise path, granular analytics/marketing toggles, a locked necessary row, and Save choices; `consent-analytics.tsx` gates GA4, Google Ads, Meta, RB2B, Vercel Analytics, and Speed Insights, sets Consent Mode v2 defaults to denied, expires tag cookies on withdrawal, and reloads if vendor code already ran; `next.config.ts` adds third-party CSP sources only when the matching env var is configured; `footer.tsx` and the privacy policy expose `data-consent-open` triggers. Those gaps — the 7-row wildcard table, GPC handling, withdrawal copy, ads-only CSP, category-scoped expiry, cross-tab fallback and stale coordination note — were closed in the same pass; RB2B ingestion origins and the env matrix remain deploy-time verification.

---

## 2. Jurisdiction table

The site is available globally, is built for India, and is operated by a UK company. That combination means the banner should satisfy the strictest common denominator, not just the country of incorporation.

| Jurisdiction | Main instruments | Legal basis for cookies / tracking | Consent consequence for this site |
| --- | --- | --- | --- |
| **UK** | PECR reg 6; UK GDPR Arts 4(11), 6, 7, 13; ICO guidance | Consent before storing/accessing information on a device, unless strictly necessary to provide an information-society service requested by the user. Consent must be UK GDPR-standard: freely given, specific, informed, unambiguous, and easy to withdraw. | Analytics and marketing cookies must be off until consent. Reject must be as easy as accept. A cookie wall is high-risk. “Legitimate interests” does not remove the PECR consent requirement. |
| **EU/EEA (including France)** | ePrivacy Directive 2002/58/EC Art 5(3); GDPR Arts 4(11), 6, 7, 13; EDPB Guidelines 05/2020; CNIL guidance in France | Same structure: prior consent for non-essential storage/access; strictly necessary exception; consent refers to the GDPR definition. CNIL adds practical requirements: equally prominent accept/reject, no dark patterns, purpose-by-purpose choice, easy withdrawal, and a six-month re-ask benchmark. | If the site targets EU/EEA visitors, assume the banner must meet EDPB/CNIL standards even if the company is UK-based. GA4 does not qualify for CNIL’s consent-exempt audience-measurement regime because data is sent to Google and used beyond strict first-party measurement. |
| **India** | Digital Personal Data Protection Act, 2023 (DPDP Act), ss. 4–7; DPDP Rules, 2025, r. 3 (notice) | Consent under s. 4(a) and s. 6: free, specific, informed, unconditional, unambiguous, with a clear affirmative action, limited to what is necessary for the specified purpose. Notice under s. 5. Withdrawal must be as easy as giving consent (s. 6(4)); the fiduciary bears the burden of proving notice and consent (s. 6(10)). There is no ePrivacy-style “strictly necessary cookie” exemption. | Analytics and marketing require consent. Section 7 “certain legitimate uses” (voluntary provision for a requested purpose, State functions, legal obligations, medical emergencies, etc.) does not cover marketing analytics or RB2B. Necessary cookies should be minimal and disclosed; document the basis. Full data-fiduciary obligations start **13 May 2027** (see below), so build now. |
| **US–California** | CCPA/CPRA, Civil Code §§ 1798.100, 1798.135, 1798.140; California AG/CPPA guidance | No general prior opt-in for analytics/marketing cookies for adults. Notice at collection; right to opt out of “sale” and “sharing” (cross-context behavioral advertising); right to limit sensitive personal information; GPC must be honored as an opt-out preference signal. Consent for minors under 16 is opt-in for sale/sharing. Dark patterns do not constitute consent. | If CCPA applies, provide a clear “Do Not Sell or Share My Personal Information” / “Your Privacy Choices” route, honor GPC, and treat Google/Meta/RB2B marketing as opt-out (or stricter opt-in). The current banner’s “Reject all” is a good opt-out, but it is not a CCPA compliance program by itself. |

### 2.1 UK detail

PECR reg 6 is the UK implementation of the ePrivacy storage rule. The ICO’s position is direct:

- tell people the cookies are there, explain what they do and why, and get consent;
- consent must be a clear positive action, not continued browsing;
- non-essential cookies cannot be set on the homepage before consent;
- the strictly necessary exception is narrow: it must be essential to deliver the service the user requested, not merely helpful or convenient for the business.

The ICO’s consent guidance adds the points that matter for this banner: pre-ticked boxes, default settings, silence, inactivity, and general terms acceptance are not consent; a binary choice presented with equal prominence can be a valid affirmative act. It also says consent can degrade over time and should be refreshed at appropriate intervals.

### 2.2 EU/EEA and CNIL detail

ePrivacy Art 5(3) applies to storing or accessing information on a user’s terminal equipment, not only to cookies and not only to personal data. That is why the banner must also consider `sessionStorage` and any SDK that writes to the device.

The EDPB’s Guidelines 05/2020 are the clearest statement of the consent standard:

- consent must be a genuine choice, with no detriment for refusing;
- cookie walls are not valid consent;
- consent must be granular per purpose;
- pre-ticked boxes, silence, inactivity, and scrolling are invalid;
- the controller must be able to demonstrate consent;
- withdrawal must be as easy as giving consent, through the same interface where consent was given.

CNIL’s practical guidance adds:

- accept and reject must be presented at the same level and in the same format;
- purposes must be described before the choice;
- a “customise” path can sit alongside accept/reject, but it must not make rejection harder;
- consent or refusal should be stored for about **six months** before re-asking;
- for consent-exempt audience measurement, cookie life should be capped at **13 months** and collected data at **25 months**;
- the 13-month figure is a condition of the exemption, not a universal statutory maximum for every cookie. This report adopts 13 months for GA4 as a conservative internal cap, not because CNIL universally mandates it for consented analytics.

### 2.3 India detail and timing

The DPDP Act received assent on 11 August 2023. The commencement notification (`G.S.R. 843(E)`, 13 November 2025) brings provisions into force in three phases:

| Date | What starts |
| --- | --- |
| 13 November 2025 | Definitions, Data Protection Board, and selected provisions (ss. 1(2), 2, 18–26, 35, 38–43, 44(1) and (3)). |
| 13 November 2026 | Consent Manager registration (s. 6(9), s. 27(1)(d); DPDP Rules r. 4). |
| **13 May 2027** | The main data-fiduciary duties: ss. 3–5, s. 6(1)–(8) and (10), ss. 7–17, and the corresponding Rules, including r. 3 (notice). |

So, as of 2 December 2026, the consent/notice obligations are not yet fully in force. The site is India-first and should still implement them now: the lead time is short, the banner is already built, and the privacy policy already describes UK/EU-style consent. Do not wait until May 2027 to add the table or the withdrawal path.

For India, the key practical points are:

- **Notice**: s. 5 and DPDP Rules r. 3 require an itemised description of the personal data, the specified purpose(s), and how to exercise rights/withdraw/complain. The privacy-policy table should be detailed enough to serve as that notice for cookie data.
- **Consent**: s. 6(1) requires free, specific, informed, unconditional, unambiguous consent with a clear affirmative action, limited to data necessary for the purpose. This is close to GDPR, but “unconditional” reinforces that marketing consent cannot be bundled with access to the site.
- **Withdrawal**: s. 6(4) requires withdrawal to be comparable in ease to giving consent. The footer + “Reject all” path should be described in the banner.
- **Proof**: s. 6(10) puts the burden on the data fiduciary to prove notice and consent. The `kaplun_consent` cookie plus versioned banner/policy artifacts are the practical record.
- **No cookie-specific exemption**: do not assume “strictly necessary” works the same as PECR. Keep necessary storage to `kaplun_consent` and the per-tab scroll key, disclose both, and treat analytics/marketing/RB2B as consent-based.

### 2.4 US–California detail

CCPA/CPRA applies to for-profit businesses doing business in California that meet at least one threshold:

- more than $25 million in annual gross revenue;
- buy, sell, or share personal information of 100,000+ consumers or households per year;
- derive 50% or more of annual revenue from selling or sharing personal information.

If Kaplun does not meet a threshold, CCPA may not apply today. The site should still honor GPC as a best practice, because it is cheap and because the banner is already global.

If CCPA does apply:

- **Notice at collection** (§ 1798.100): categories of personal information, purposes, whether it is sold or shared, and retention periods.
- **Opt-out of sale/sharing** (§ 1798.135): a clear and conspicuous link on the homepage (or a single “Your Privacy Choices” link) and a page that lets consumers opt out. “Sale” includes disclosure for monetary or other valuable consideration; “sharing” includes cross-context behavioral advertising.
- **GPC**: a user-enabled opt-out preference signal must be honored as a valid request to stop sale/sharing.
- **Minors**: under-16 sale/sharing requires opt-in; the site is B2B, but do not assume no minors.
- **Dark patterns**: hovering, closing, muting, or pausing content is not consent; dark patterns invalidate consent.

The current banner’s “Reject all” can serve as an opt-out route, but only if it is paired with a GPC check and a clear “Your Privacy Choices” description. A cookie banner that only says “we use cookies” is not a CCPA notice.

---

## 3. What valid consent means for this site

| Element | Practical test | What this site must show | Source |
| --- | --- | --- | --- |
| **Freely given** | A genuine choice, no detriment for refusing, no cookie wall, no bundling with access. | The site is fully usable with analytics and marketing off. Reject is on the first layer, not buried. | GDPR Art 4(11), Art 7(4); EDPB 05/2020 ¶13, ¶39–41; ICO consent guidance. |
| **Specific** | Consent is tied to a stated purpose, not “improving the experience” or “marketing purposes” in general. | Separate analytics and marketing choices; banner copy names both; policy table names vendors and purposes. | GDPR Art 6(1)(a); EDPB ¶42–45, ¶55–61; ICO “specific and informed”. |
| **Informed** | The person knows who is collecting, why, what data, how long, and how to withdraw. | Banner links to the cookie section; table lists controller/vendor, category, purpose, duration, party; footer reopens settings. | GDPR Art 13; EDPB ¶64; ICO consent guidance; CNIL recommendation ¶24. |
| **Unambiguous affirmative action** | A deliberate click/tick; no pre-ticked boxes, silence, scrolling, closing, or continued browsing. | Accept/Reject are explicit buttons; toggles default off; the banner has no close button before a choice is stored. | GDPR Art 4(11); EDPB ¶75–86; ICO valid consent (“no opt-out consent”). |
| **Granular** | Separate consent for separate purposes where appropriate. | Analytics and marketing are separate toggles; necessary is locked on; “Accept all” is an optional shortcut, not the only path. | EDPB ¶42–45; CNIL recommendation ¶25–28. |
| **Easy withdrawal** | As easy as giving; same interface; no detriment; processing stops. | Footer “Cookie settings” reopens the same banner; toggles off + Save, or “Reject all,” withdraws; tags are disabled and tag cookies expired. | GDPR Art 7(3); EDPB ¶112–119; ICO consent guidance; CNIL recommendation ¶40–44. |
| **No non-essential storage before consent** | No analytics/marketing cookie, pixel, or SDK before the matching choice. | `ConsentAnalytics` mounts nothing third-party until consent; CSP only permits configured hosts; no GA/Meta/RB2B scripts on first paint. | ePrivacy Art 5(3); PECR reg 6; EDPB ¶90; CNIL guidelines. |
| **Demonstrable** | The controller can show what was consented to, when, and on which version. | `kaplun_consent` stores `v`, choices, `updatedAt`; banner/policy are versioned in git; `v` bumps on material change. | GDPR Art 7(1); EDPB ¶104–108; CNIL recommendation ¶46–48. |
| **Refreshed** | Consent is not assumed forever; re-ask at appropriate intervals or when purposes change. | 180-day Max-Age; no sliding renewal; immediate re-ask if `v` changes; no new vendor under an old consent. | EDPB ¶110–111; ICO “how long does consent last”; CNIL ¶39. |

### 3.1 The three failures to avoid

1. **Pre-consent loading.** A tag that loads before the choice can set `_ga`, `_fbp`, or `_reb2b*` before the user has agreed. This is the most common enforcement finding and the easiest to avoid: load the script only inside the `analytics`/`marketing` branch.
2. **Implied consent.** “By continuing to browse” is not consent in the UK/EU, and it is not a clear affirmative action under India’s DPDP. The banner correctly avoids this; do not add a “close means accept” behavior later.
3. **Asymmetric rejection.** If Accept is a filled primary button and Reject is a text link, the consent is vulnerable even if the cookie is technically optional. The current banner uses the same `ConsentAction` component for both; keep that.

### 3.2 What “informed” means in the banner vs the policy

The banner is the first layer. It does not need to list all 16 cookie names, but it must give a fair account of the purposes and point to the detail. The privacy-policy table is the second layer. A workable split:

- **Banner summary:** “Kaplun uses cookies for analytics and marketing. Analytics and marketing cookies are optional. You can change or withdraw your choice at any time in Cookie settings.”
- **Banner preferences:** necessary locked on; analytics toggle with a one-line purpose; marketing toggle with “including RB2B visitor identification”; link to the cookie table.
- **Privacy policy:** full table with names, setter, category, purpose, duration, party; RB2B opt-out link; GPC/CCPA language if applicable.

The current banner’s summary says “analytics and to improve our marketing,” which blurs the two categories. Change it to name analytics and marketing as separate optional categories, matching the toggles.

---

## 4. Recommended category model

| Category | Default | What belongs here on this site | Consent needed? |
| --- | --- | --- | --- |
| **Strictly necessary** | On, locked | `kaplun_consent` (the consent record itself); `app:scroll:<pathname>` in `sessionStorage` (per-tab scroll restoration). | UK/EU: no, if truly strictly necessary. India: no cookie-specific exemption; keep minimal and disclose. US-CA: no opt-in; notice. |
| **Preferences / functional** | Not used as a separate cookie category today | No dedicated preference cookie. If a theme/language preference is added later, it may be strictly necessary if it is an intrinsic part of the requested service; otherwise it needs consent. | UK/EU: usually consent unless strictly necessary. India: consent unless a s. 7 legitimate use applies. US-CA: no opt-in; notice. |
| **Analytics** | Off | GA4 `_ga`, `_ga_<container-id>`; Vercel Analytics; Speed Insights. | UK/EU: yes (GA4 is not CNIL-exempt). India: yes. US-CA: no prior opt-in for adults; opt-out if it becomes “sharing.” |
| **Marketing** | Off | Google Ads `_gcl_au`; Meta `_fbp`, `_fbc`; RB2B’s 10 first-party cookies. | UK/EU: yes. India: yes. US-CA: opt-out of sale/sharing; GPC; minors opt-in. |

### 4.1 Why no separate “visitor identification” category

RB2B is not a site function; it identifies a business visitor (and, in the US, potentially an individual) so sales can follow up. That is marketing, not necessary or functional. The site’s own privacy policy already says:

> “Marketing and visitor identification: help us understand which businesses visit the Website, so we can follow up with relevant information about our Service.”

and:

> “RB2B only runs if You have accepted marketing Cookies.”

Keep that. A separate RB2B toggle would create a third optional category, lower consent rates, and still leave the same legal question. Fold it into marketing and make the label explicit (“Marketing and visitor identification”).

### 4.2 Why no separate “performance” category

Vercel Analytics and Speed Insights measure page performance and traffic. They are analytics for consent purposes, even though they are cookieless. Keeping them in analytics means one toggle, one policy explanation, and one gate.

### 4.3 What would justify a new category

Add a category only if the site adds a genuinely different purpose that users would reasonably want to control separately, for example:

- advertising personalisation vs ad measurement;
- email marketing vs on-site marketing;
- a separate “functional” preference that is not strictly necessary.

Do not add a category for a single vendor. Categories are user-facing purposes, not vendor names.

---

## 5. Cookie and storage inventory

### 5.1 Cookies

All cookies below are **first-party** on the site’s own host. “First-party” means the cookie is set on `kaplun.tech` (or the deployment host), not on a third-party domain. Google, Meta, and RB2B may also set cookies on their own domains; those are outside this inventory.

| Cookie / prefix | Set by | Category | Purpose | Duration | Party |
| --- | --- | --- | --- | --- | --- |
| `kaplun_consent` | Site JS (`src/lib/consent.ts`) | Strictly necessary | Stores the consent state and the `updatedAt` record for proof. | 180 days | First-party |
| `_ga` | Google Analytics 4 (`googletagmanager.com/gtag/js`) | Analytics | Distinguishes users for GA4 measurement. | **13 months configured**; Google default 2 years | First-party |
| `_ga_<container-id>` | Google Analytics 4 | Analytics | Persists GA4 session state. | **13 months configured**; Google default 2 years | First-party |
| `_gcl_au` | Google Ads / Conversion Linker (`gtag.js`) | Marketing | Ad conversion attribution and click measurement. | 90 days | First-party |
| `_fbp` | Meta Pixel (`connect.facebook.net/en_US/fbevents.js`) | Marketing | Browser identifier for Meta advertising and measurement. | 90 days | First-party |
| `_fbc` | Meta Pixel | Marketing | Stores the `fbclid` click identifier for attribution. | 90 days | First-party |
| `_reb2bgeo` | RB2B | Marketing (visitor identification) | Location-based identification and matching. | 20 days | First-party |
| `_reb2bloaded` | RB2B | Marketing (visitor identification) | Prevents duplicate script executions; load-status flag. | 1 second | First-party |
| `_reb2bref` | RB2B | Marketing (visitor identification) | Visit attribution; stores the referring URL. | 15 days | First-party |
| `_reb2bsessionID` | RB2B | Marketing (visitor identification) | Active session management; temporary session identifier. | 30 minutes | First-party |
| `_reb2buid` | RB2B | Marketing (visitor identification) | Persistent visitor identification; unique visitor ID. | 360 days | First-party |
| `_reb2bfxf` | RB2B | Marketing (visitor identification) | Internal identification framework/tracking data. | 1 month | First-party |
| `_reb2btd` | RB2B | Marketing (visitor identification) | Identity resolution; visitor resolution data. | 1 month | First-party |
| `_reb2bli` | RB2B | Marketing (visitor identification) | Session-to-identity linking; internal record linkage. | 1 month | First-party |
| `_reb2bresolve` | RB2B | Marketing (visitor identification) | Temporary identity-resolution buffer. | 2 days | First-party |
| `_reb2butk` | RB2B | Marketing (visitor identification) | Long-term cross-session identification; persistent token. | 1 year | First-party |

**Notes on the table**

- **`kaplun_consent`** is the only necessary cookie. It must be readable by client JS, so it is not `HttpOnly`. It is host-only: no `Domain` attribute.
- **GA4:** Google’s documented default for `_ga` and `_ga_<container-id>` is **2 years**. The site configures `cookie_expires: 34128000` (≈395 days, 13 months) and `cookie_update: false` so the expiry is relative to the first visit, not extended on every page view. Without that override, the policy table’s “13 months” would be inaccurate.
- **`_gcl_au`:** Google’s ad-cookie reference lists 90 days. It may be accompanied by `_gcl_aw` (also 90 days) if Google Ads conversion tracking is enabled; add a row if it appears in production.
- **`_gid`:** A 24-hour Google Analytics cookie used by some Google tags/Universal Analytics. The current runtime expires it on withdrawal, but GA4 normally uses `_ga`/`_ga_<container-id>`. Add it only if observed.
- **Meta:** Meta’s Cookies Policy table lists `_fbp; _fbc` at **90 days**; Meta’s developer docs also recommend a 90-day `_fbc` expiry. Meta may set `fr` and other cookies on `facebook.com`; those are third-party and not set by this site.
- **RB2B:** All 10 are first-party per RB2B’s cookie reference. The vendor says they contain no PII (names, emails, phone numbers), but a cookie ID combined with IP/browser/page data can still identify a visitor or business. Treat them as personal data where the law does.
- **`_reb2b*` wildcard:** The privacy policy currently has one `_reb2b*` row. Replace it with the 10 individual rows above; a wildcard is not a useful disclosure for a visitor trying to understand durations and purposes.
- **No other cookies were observed in the code.** The Next.js marketing site has no auth/session cookie, no cart, no locale cookie, and no A/B testing cookie.

### 5.2 Cookieless measurement

Vercel Analytics and Speed Insights do **not** get cookie rows, but they are still gated:

| Tool | Storage | What Vercel documents | Gate |
| --- | --- | --- | --- |
| Vercel Analytics | No third-party cookies; visitor identified by a hash from the request; session lifespan discarded after 24 hours; first-party intake. | Aggregated, anonymous page views; no cross-site reconstruction. | Analytics consent only; `<Analytics />` is rendered only when `consent.analytics` is true. |
| Speed Insights | No cookie row; anonymous data points; no cross-page session reconstruction. | Route, URL, network speed, browser, device, country, Web Vitals. | Analytics consent only; `<SpeedInsights />` is rendered only when `consent.analytics` is true. |

If Vercel changes either SDK to write to cookies or local storage, add a row and re-evaluate the gate. Do not assume “cookieless” means “no consent” forever; ePrivacy applies to storage/access, and the contract already chooses the stricter path.

### 5.3 Other terminal storage

| Key | Set by | Category | Purpose | Duration | Party |
| --- | --- | --- | --- | --- | --- |
| `app:scroll:<pathname>` (`sessionStorage`) | `src/hooks/use-scroll-memory.ts`; read by the inline script in `src/app/layout.tsx` | Functional / strictly necessary | Restores the scroll offset after a full reload of the same path. | Tab session; cleared when the tab closes. | First-party |

This is **not a cookie**, but ePrivacy/PECR applies to storing information on terminal equipment by any means. The key contains no identifier, is scoped to the tab, and only restores the position the visitor was already viewing. Treat it as strictly necessary/functional and disclose it in the policy. If counsel takes a strict view of “strictly necessary,” either gate it behind consent or drop the scroll restoration; do not leave it undocumented.

`localStorage.consent` is the **legacy** key (`accepted` / `rejected`). It is migrated once to `kaplun_consent` and removed. It should not appear as an active storage item in the policy, but the migration should stay in the code until the legacy population is negligible.

---

## 6. RB2B: vendor classification vs site policy

This is the most important vendor-specific decision on the site. RB2B’s documents do not all say the same thing.

| Source | What it says | Consequence |
| --- | --- | --- |
| RB2B, *RB2B Cookie Information* | “If your website uses a consent management platform … classify RB2B cookies as **functional** or **essential** cookies. This ensures they can be set prior to user consent where your policy permits.” | The vendor suggests a no-consent classification. That is a vendor recommendation, not a legal determination. |
| RB2B, *Ensure GDPR Compliance…* | “RB2B sets session cookies such as `_reb2bloaded` and `_reb2bsessionID` before obtaining user consent. These cookies are specifically designed not to store any personal identifiable information (PII). … Full user identification … only begins after explicit user consent.” | The vendor itself acknowledges pre-consent storage. That is exactly the ePrivacy/PECR risk the banner is supposed to prevent. |
| RB2B, *Considerations When Controlling RB2B’s Functionality…* | “The best practice is to ensure that your RB2B tracking script loads only after the user has accepted the cookie usage policy.” | The vendor’s integration guidance is stricter than its cookie-classification guidance. Follow this one. |
| Kaplun privacy policy | “Marketing and visitor identification: help us understand which businesses visit the Website …”; “RB2B only runs if You have accepted marketing Cookies.” | The site has already chosen the stricter treatment: marketing consent, not functional/essential. |

### Recommendation

1. **Classify RB2B as marketing**, not necessary/functional. Load the script only when `marketing === true`.
2. **Do not load RB2B on first paint** to “check” consent. The vendor’s own GDPR article says the script can set `_reb2bloaded` and `_reb2bsessionID` before consent; the only reliable way to prevent that is not to load it.
3. **Delete all `_reb2b*` cookies on withdrawal.** The current runtime’s `TAG_COOKIE_PATTERNS` includes `/^_reb2b/` and `expireTagCookies()` runs on withdrawal; keep that.
4. **List all 10 cookies** in the privacy table. A `_reb2b*` wildcard is not enough when the durations range from one second to one year.
5. **Keep the RB2B opt-out link** (`https://app.retention.com/optout/`) in the policy, in addition to the banner. RB2B’s own consent page also recommends prominent opt-out language.
6. **Consider geo-gating international tracking.** RB2B says person-level identification is US-only; outside the US it identifies the company. If the site enables international company-level identification, the EU/UK analysis still applies to the company-level data. If the sales team does not need EU/UK identification, disable it rather than rely on a banner.
7. **Do not use the vendor’s “no PII in cookies” statement as a conclusion.** A cookie ID plus IP, browser, page, and time can identify a visitor or a business. The site’s policy already treats visitor identification as personal data; keep that.

The current code already follows the strict path: `enableRb2b()` is called only from `enableMarketing()`, and `disableMarketing()` removes the RB2B script and expires `_reb2b*`. The remaining work is disclosure and GPC, not architecture.

---

## 7. Consent UX checklist, mapped to the banner

| Check | Requirement | Current banner | Action |
| --- | --- | --- | --- |
| Accept all on the first layer | A clear affirmative path to grant everything. | Summary has “Accept”; preferences has “Accept all.” | Keep. |
| Reject all on the first layer | Reject must be as easy as accept. | Summary has “Reject” (both categories false); preferences has “Reject all.” | Keep. Rename summary buttons to “Accept all” / “Reject all” for clarity. |
| Equal prominence | Same size, same style, same level. | Both use `ConsentAction` with `data-variant="secondary"`, same size; preferences stacks them in one column with the same component. | Keep. Do not make Accept a filled primary and Reject a text link. |
| Customise | A clear route to purpose-by-purpose choice. | “Customise” text button opens the preferences view. | Keep; consider making it a secondary button rather than a text link so it is easier to hit on mobile. |
| Granularity | Separate analytics and marketing. | Two toggles, independent; necessary separate and locked. | Keep. |
| No pre-ticked boxes | Optional categories off on first visit. | `NO_CHOICE = { analytics: false, marketing: false }`; toggles render unchecked before a choice. | Keep. |
| Necessary always on | Necessary row visible and not switchable. | Disabled, checked `Strictly necessary` checkbox with copy “Required for the site to work.” | Keep. |
| Save choices | An explicit save after customising. | “Save choices” calls `saveConsent(draft)`. | Keep. |
| Reopen from footer | A persistent, obvious route to change the choice. | Footer button has `data-consent-open`; banner listens for clicks and the `consent-open` event. | Keep. Also add the same trigger in the privacy policy (already present). |
| Withdraw as easy as give | Same interface; no detriment; immediate effect. | Footer → preferences → toggles off + Save, or “Reject all.” Tags are disabled and cookies expired. | Add one line to both views: “You can change or withdraw your choice at any time in Cookie settings.” |
| No dark patterns | No misleading hierarchy, no “close means accept,” no guilt copy. | No close button before a choice is stored; Accept/Reject equal; no pre-tick. | Keep. Rename the post-choice “Close” to “Cancel” so it is clear that unsaved toggle changes are discarded. |
| Informed first layer | Purposes, controller, withdrawal, link to detail. | Summary names analytics/marketing but blurs them (“improve our marketing”); links to privacy policy top; no withdrawal sentence. | Change copy to name analytics and marketing separately; deep-link to `/privacy-policy#collecting-using-your-personal-data`; add withdrawal sentence. |
| No non-essential before consent | No third-party script before the choice. | `ConsentAnalytics` returns `null` for Vercel; GA/Ads/Meta/RB2B load only inside enable functions; CSP permits hosts but does not load them. | Keep; verify each env-configured build in DevTools. |
| Consent record | Cookie with choices, version, timestamp. | `kaplun_consent` with `v`, `necessary`, `analytics`, `marketing`, `updatedAt`; 180 days. | Keep. |
| Cross-tab | A change in one tab applies in others. | `saveConsent` / `clearConsent` post on `BroadcastChannel("kaplun-consent")`; `subscribeConsent` listens. | Keep; add a `focus`/`visibilitychange` re-read as a fallback for browsers without BroadcastChannel. |
| Expiry | Re-ask after a reasonable period. | 180-day Max-Age; `updatedAt` resets on save; no sliding renewal. | Keep. |
| GPC | Honor a user-enabled opt-out signal if CCPA applies. | No `navigator.globalPrivacyControl` handling. | Add: if GPC is on, default marketing to false and do not load marketing tags until an explicit opt-in; add “Your Privacy Choices” copy. |
| CCPA opt-out link | Clear route to opt out of sale/sharing. | Footer says “Cookie settings”; no “Do Not Sell or Share” / “Your Privacy Choices” link. | Add a labeled link in the footer legal row and privacy policy if CCPA applies. |
| Mobile hit targets | Buttons usable on 390px. | `consent.css` stacks actions in a column; existing harness verified 390px. | Keep; re-check after copy changes. |
| Focus management | Keyboard users can reach and leave the banner. | Region is focusable; reopen focuses it; close restores focus to the trigger. | Keep. |

### 7.1 What the banner does well

- It does not render until hydration and only when there is no stored choice, so it does not flash for returning visitors.
- It has no close button on the first visit, which avoids “close means reject/accept” ambiguity.
- Both optional categories are off by default; the necessary row is visibly locked.
- Accept and Reject use the same component and styling, which is the single most important anti-dark-pattern choice.
- The preferences view is reachable from the first layer via “Customise,” and the footer reopens it with the stored choice pre-filled.
- The tag runtime treats withdrawal as a state change, not just a UI change: it updates Consent Mode, expires cookies, removes RB2B, and reloads if vendor code already executed.

### 7.2 What to change before launch

1. **Copy:** name analytics and marketing separately; add “You can change or withdraw your choice at any time in Cookie settings”; link to the cookie table, not just the policy top.
2. **Labels:** “Accept”/“Reject” → “Accept all”/“Reject all” on the summary, matching the preferences view.
3. **Close:** label the post-choice “Close” as “Cancel” and discard draft changes explicitly, or save on close. Do not let a visitor think toggles were saved when they were not.
4. **GPC:** add the check and a visible “Your Privacy Choices” route if CCPA applies.
5. **Table:** expand the privacy policy table to the full inventory in §5.1, with setter and party columns.

---

## 8. Consent record, proof, versioning, retention

### 8.1 Exact record

The cookie is the source of truth:

```text
Name:     kaplun_consent
Value:    encodeURIComponent(JSON.stringify(state))
State:    { v: 1, necessary: true, analytics: boolean, marketing: boolean, updatedAt: ISO-8601 }
Attributes: Path=/; Max-Age=15552000; SameSite=Lax
           + Secure only when location.protocol === "https:"
           no Domain; no HttpOnly
```

Example value before encoding:

```json
{
  "v": 1,
  "necessary": true,
  "analytics": false,
  "marketing": false,
  "updatedAt": "2026-12-02T09:15:00.000Z"
}
```

Example response header on HTTPS:

```http
Set-Cookie: kaplun_consent=%7B%22v%22%3A1%2C%22necessary%22%3Atrue%2C%22analytics%22%3Afalse%2C%22marketing%22%3Afalse%2C%22updatedAt%22%3A%222026-12-02T09%3A15%3A00.000Z%22%7D; Path=/; Max-Age=15552000; SameSite=Lax; Secure
```

`Max-Age=15552000` is 180 days. `Path=/` makes the cookie available site-wide. `SameSite=Lax` is sufficient because the cookie is only read by the site’s own JS; there is no cross-site POST that needs it. `Secure` is conditional so local HTTP development still works.

### 8.2 Field-by-field

| Field | Value | Why it exists | Do not store |
| --- | --- | --- | --- |
| `v` | `1` | Schema/policy version. Bump when purposes, vendors, categories, or retention materially change. Old versions are invalid and trigger the banner. | A free-text policy URL or unbounded version string. |
| `necessary` | `true` | Makes the necessary category explicit and prevents a malformed state from disabling it. | A user-editable value. |
| `analytics` | boolean | Gates GA4, Vercel Analytics, Speed Insights. | A third state such as “maybe.” |
| `marketing` | boolean | Gates Google Ads, Meta, RB2B. | A separate RB2B flag; RB2B is inside marketing. |
| `updatedAt` | ISO-8601 string | Proof of when the choice was recorded; expiry baseline. | IP address, user agent, page URL, email, user ID, fingerprint. |

Cookie attributes are part of the record too: `Path=/`, `Max-Age=15552000`, `SameSite=Lax`, `Secure` on HTTPS, host-only. Do not add `Domain=.kaplun.tech` unless a deliberate cross-subdomain consent design is approved; it broadens the cookie’s scope and can create inconsistent choices between `www` and apex.

### 8.3 Proof

GDPR Art 7(1) puts the burden on the controller to demonstrate consent. EDPB Guidelines 05/2020 ¶108 suggests keeping a record of consent statements, when they were received, and the information provided at the time. CNIL recommends versioned code/screenshots, hashes, audits, or CMP configuration records.

For this static marketing site, the practical proof package is:

1. **Per-user record:** the `kaplun_consent` cookie with `v`, choices, and `updatedAt`. It is sent to the server on each request, so server logs can show it existed, but do not log the cookie header alongside IP/user-agent without a retention and access plan.
2. **Versioned banner and policy:** the banner copy, privacy-policy table, and category model live in git. Tag releases. `v: 1` in the cookie maps to the release that introduced this model. A later material change bumps `v` to `2`; old cookies become invalid and the banner reappears.
3. **No extra identifiers:** do not add a consent ID, fingerprint, or cross-site identifier just to prove consent. The cookie is enough for a marketing site; adding identifiers increases privacy risk and data-retention obligations.
4. **Client-clock caveat:** `updatedAt` comes from the visitor’s clock. If precise proof matters, log the server receipt time (without IP) or accept the limitation. Do not pretend the client timestamp is tamper-proof.
5. **Retention:** keep the per-user cookie for 180 days. Keep versioned banner/policy artifacts for as long as the consent model is relied on, then per counsel’s retention policy. Do not keep discarded consent records “just in case” beyond a documented period.

If counsel requires stronger proof than a client-side cookie, the next step is a first-party consent endpoint that stores a random consent ID, choices, version, and server timestamp. That is a backend and privacy-surface change; it is not necessary for the current static site and should be a deliberate decision, not a default.

### 8.4 Versioning

`CONSENT_VERSION = 1` is the current schema. Bump it when any of the following changes:

- a new optional category is added (for example, advertising personalisation);
- a new vendor is added under analytics or marketing;
- a vendor’s purpose or data use materially changes;
- the retention period changes;
- the banner’s category model or policy table changes in a way that affects what the visitor agreed to.

When `v` changes, the old cookie must not be silently reused. The current `isConsentState` check requires `record.v === CONSENT_VERSION`; an old cookie returns `null`, so the banner shows. That is the correct behavior. Keep the old `v` mapping documented in the changelog so the team can explain what a historical cookie meant.

Do not add a new vendor under an existing consent. EDPB ¶110 and the ICO’s “no evolving consent” position both require a fresh choice when purposes or processing change. This is also why the privacy table must be updated in the same release as the code, not later.

### 8.5 Expiry and refresh

- **180 days** from `updatedAt`, enforced by `Max-Age=15552000`. No sliding renewal on page views; the cookie expires 180 days after the choice, not 180 days after the last visit.
- On expiry, the browser drops the cookie; `readConsent()` returns `null`; the banner shows again.
- A new save resets `updatedAt` and `Max-Age`.
- A rejection is stored for 180 days too. Do not re-prompt on every visit; CNIL recommends keeping both consent and refusal choices for about six months so visitors are not solicited again immediately.
- A material policy/vendor change triggers an immediate re-ask even if the 180 days have not elapsed. Bump `v`; the old cookie is invalid.
- CNIL’s six-month benchmark supports 180 days. EDPB does not set a fixed period but says consent should be refreshed at appropriate intervals. 180 days is a defensible middle ground; do not extend to 13 months just because the cookie could live that long.

### 8.6 Cross-tab withdrawal

The current implementation uses three channels:

1. **Same tab:** `saveConsent` / `clearConsent` dispatch `kaplun:consent-change` with `detail = state` or `detail = null`.
2. **Other tabs:** `saveConsent` / `clearConsent` post the same state on `BroadcastChannel("kaplun-consent")`; `subscribeConsent` listens and updates the runtime.
3. **Fallback:** `subscribeConsent` also listens for `storage` events for the legacy `consent` key and the cookie name. A cookie write does **not** fire a `storage` event, so the BroadcastChannel is the real cross-tab mechanism. Add a `focus` / `visibilitychange` re-read for browsers where BroadcastChannel is unavailable.

On withdrawal, the runtime should:

- update Google Consent Mode to denied for the withdrawn category;
- call `fbq("consent", "revoke")` for Meta;
- remove the RB2B script;
- expire `_ga`, `_ga_*`, `_gid`, `_gcl_au`, `_fbp`, `_fbc`, `_reb2b*`;
- reload after an analytics downgrade (Vercel/GA may have queued a pageview), and after a marketing downgrade if Meta/RB2B/Ads already executed, so the vendor cannot keep collecting from an in-memory queue.

The current `disableAnalytics` / `disableMarketing` functions do this, with one caveat: `disableAnalytics` calls `expireTagCookies()` unconditionally, so withdrawing analytics while keeping marketing also deletes marketing cookies. That is safe from a consent perspective (over-deletion, not under-deletion) but breaks marketing measurement. Scope the expiry by category: analytics withdrawal expires analytics cookies; marketing withdrawal expires marketing cookies; withdrawing both expires both.

### 8.7 What not to store

Do not put any of the following in the consent cookie or a companion cookie “for proof”:

- IP address, user agent, device fingerprint;
- page URL or referrer;
- email address, name, company, or form data;
- a persistent cross-site identifier;
- a copy of the privacy policy text.

The cookie should answer one question: “What did this browser agree to, on which version, and when?” Everything else belongs in the privacy policy or a separate, documented records system.

---

## 9. Google Consent Mode v2

### 9.1 Signals and mapping

| Signal | What it controls | Site category | Default | Granted when |
| --- | --- | --- | --- | --- |
| `analytics_storage` | Google analytics cookies/identifiers. | Analytics | `denied` | `analytics === true` |
| `ad_storage` | Google advertising cookies/identifiers. | Marketing | `denied` | `marketing === true` |
| `ad_user_data` | Sending user data to Google for online advertising. | Marketing | `denied` | `marketing === true` |
| `ad_personalization` | Personalised advertising. | Marketing | `denied` | `marketing === true` |
| `functionality_storage` | Site functionality (language, UI state). | Necessary | `granted` | Always |
| `security_storage` | Authentication/security/fraud prevention. | Necessary | `granted` | Always |

`personalization_storage` is not used by this site; leave it unset or denied unless a real personalisation feature is added.

### 9.2 Required ordering

The order is not cosmetic. Google’s documentation is explicit: if the consent code runs out of order, the defaults do not work.

1. **Set defaults before any Google tag loads.** With `gtag.js`, call `gtag('consent', 'default', {...})` before `gtag('js')` and before `gtag('config', ...)`. The defaults should be `denied` for all four advertising/analytics signals; `functionality_storage` and `security_storage` can be `granted`.
2. **Do not load the Google tag before consent.** This is basic consent mode. The current runtime loads `gtag.js` only inside `enableAnalytics()` or `enableMarketing()`.
3. **Update after the choice.** Call `gtag('consent', 'update', {...})` with the granted category. Do it on the page where the choice is made, before any navigation.
4. **Update on withdrawal.** Set the withdrawn signals back to `denied`; expire cookies; reload if needed.
5. **Persist the choice.** The cookie is the persistence; Consent Mode itself does not store the choice.

If a consent banner loads asynchronously, `wait_for_update` (for example, 500 ms) gives it time to call `update` before tags fire. The current runtime sets `wait_for_update: 500` in the defaults.

### 9.3 Basic vs advanced

| Mode | What happens | Recommendation |
| --- | --- | --- |
| **Basic** | Google tags do not load until the user interacts; no data is sent before consent, not even consent state. | **Use this.** It matches the site’s “no non-essential script before consent” rule. |
| **Advanced** | Google tags load on page open with default `denied`; cookieless pings are sent before consent; tags switch to full measurement after consent. | Do not use unless counsel explicitly approves pre-consent pings. It improves modeling but creates a pre-consent data flow that is harder to explain. |

The current implementation is basic mode. `ensureGoogleDefaults()` sets the defaults, and the Google script is loaded only by `enableAnalytics()` / `enableMarketing()`. Keep that architecture.

### 9.4 Current implementation map

- `DENIED_CONSENT` and `GOOGLE_DENIED_SIGNALS` start from denied.
- `ensureGoogleDefaults()` creates `window.dataLayer`/`gtag`, records a one-time flag, and pushes `consent default` with `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization` denied; `functionality_storage`/`security_storage` granted; `wait_for_update: 500`.
- `enableAnalytics()` calls `gtag('consent', 'update', { analytics_storage: 'granted' })` and loads GA4 with `cookie_expires: 34128000`, `cookie_update: false`, `anonymize_ip: true`, `allow_google_signals: false`, `allow_ad_personalization_signals: false`.
- `enableMarketing()` calls `gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' })` and loads Google Ads, Meta, and RB2B.
- `disableAnalytics()` updates `analytics_storage` to denied, expires tag cookies, and always requests one reload (Vercel/GA loaders may already have queued a pageview). `disableMarketing()` updates the ad signals to denied, calls `fbq('consent', 'revoke')`, removes the RB2B script, expires tag cookies, and requests a reload only if Meta/RB2B/Ads had already loaded.

One implementation note: `enableMarketing()` loads `gtag.js` from `www.googletagmanager.com` for Google Ads. The CSP must allow that host when **either** GA or Ads is enabled. The current `next.config.ts` adds it only under `GA_ENABLED`; see §10.5.

Two further hardening options, not yet in the runtime:

- Set `ads_data_redaction: true` and leave URL passthrough off when marketing is denied. `ad_storage: denied` already stops Google Ads cookies, but redaction also removes GCLID/DCLID from ad-click pings and URLs. This is a good belt-and-braces setting for a consent-first site.
- Treat `fbq('consent', 'revoke')` as Meta’s Limited Data Use signal, not as a GDPR erasure. The reliable stop is the reload plus the removal of the pixel/RB2B scripts when consent is withdrawn. Keep the `revoke` call, but do not rely on it alone.

---

## 10. Implementation map

### 10.1 Cookie writer and reader

| Concern | Implementation | Status |
| --- | --- | --- |
| Cookie name | `kaplun_consent` (`CONSENT_COOKIE`). | Implemented. |
| Value | `encodeURIComponent(JSON.stringify(state))`. | Implemented. |
| Attributes | `Path=/; Max-Age=15552000; SameSite=Lax`; `Secure` on HTTPS only; no `Domain`; no `HttpOnly`. | Implemented. |
| Read | Parse `document.cookie`, decode, `JSON.parse`, validate `v === 1`, `necessary === true`, booleans, non-empty `updatedAt`. | Implemented. |
| Invalid/missing | Return `null`; banner shows. | Implemented. |
| Legacy migration | `localStorage.consent` `accepted` → both true; `rejected` → both false; write cookie; remove legacy key. | Implemented. |
| Save | New `updatedAt`; write cookie; remove legacy; dispatch `kaplun:consent-change`; BroadcastChannel. | Implemented. |
| Clear | `Max-Age=0`; dispatch `null`; BroadcastChannel. | Implemented API; no UI uses it. “Reject all” saves false instead, which preserves a rejection record. |
| Expiry | 180 days; no sliding renewal. | Implemented. |

### 10.2 Gate map

| Tag | Loaded when | Consent Mode | Cookies expired on withdrawal |
| --- | --- | --- | --- |
| GA4 (`_ga`, `_ga_<container-id>`) | `analytics === true` and `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set. | `analytics_storage: granted`; ad signals denied. | `_ga`, `_ga_*`, `_gid`. |
| Google Ads (`_gcl_au`, optional `_gcl_aw`) | `marketing === true` and `NEXT_PUBLIC_GOOGLE_ADS_ID` is set. | `ad_storage`, `ad_user_data`, `ad_personalization: granted`; analytics depends on its own category. | `_gcl_au`, `_gcl_aw` if present. |
| Meta (`_fbp`, `_fbc`) | `marketing === true` and `NEXT_PUBLIC_META_PIXEL_ID` is set. | `fbq('consent', 'grant')`; `fbq('consent', 'revoke')` on withdrawal. | `_fbp`, `_fbc`. |
| RB2B (`_reb2b*`) | `marketing === true` and `NEXT_PUBLIC_RB2B_SCRIPT_URL` is set. | N/A (not a Google tag). | All `_reb2b*`; script removed. |
| Vercel Analytics | `analytics === true`; `<Analytics />` is rendered only then. | N/A. | No cookie. |
| Speed Insights | `analytics === true`; `<SpeedInsights />` is rendered only then. | N/A. | No cookie. |
| `sessionStorage` scroll key | Always; it is necessary/functional. | N/A. | Not a cookie; cleared on tab close. |

### 10.3 CSP

The current `next.config.ts` builds the CSP conditionally from env vars, which is the right shape: an unconfigured build should not allowlist vendor origins it never loads.

| Source group | Current hosts | Used by |
| --- | --- | --- |
| `script-src` GA | `https://www.googletagmanager.com` | GA4 `gtag.js`. |
| `script-src` Ads | `https://www.googleadservices.com`, `https://googleads.g.doubleclick.net`, `https://www.google.com` | Google Ads conversion/remarketing. |
| `script-src` Meta | `https://connect.facebook.net` | Meta Pixel `fbevents.js`. |
| `script-src` RB2B | `configuredOrigin(NEXT_PUBLIC_RB2B_SCRIPT_URL)` | RB2B script (vendor docs use a CloudFront host). |
| `connect-src` GA | `https://*.google-analytics.com`, `https://*.analytics.google.com`, `https://www.googletagmanager.com` | GA4 collection. |
| `connect-src` Ads | `https://www.googleadservices.com`, `https://googleads.g.doubleclick.net`, `https://www.google.com` | Google Ads collection. |
| `connect-src` Meta | `https://www.facebook.com` | Meta Pixel events. |
| `connect-src` RB2B | `https://*.rb2b.com`, `https://*.retention.com` | RB2B ingestion. |
| `img-src` GA/Ads/Meta | GA analytics hosts; Ads hosts; `https://www.facebook.com` | Pixels/beacons. |

Two CSP notes:

1. **Ads-only builds:** `enableMarketing()` loads `gtag.js` from `https://www.googletagmanager.com` for Google Ads. The current CSP adds `googletagmanager.com` to `script-src` only under `GA_ENABLED`. If `NEXT_PUBLIC_GOOGLE_ADS_ID` is set without `NEXT_PUBLIC_GA_MEASUREMENT_ID`, the Ads script is blocked. Add the host when either GA or Ads is enabled. This is a code change outside this document’s scope; flag it to the owner of `next.config.ts`.
2. **RB2B ingestion:** RB2B does not publish a static CSP allowlist in its public docs; its troubleshooting article says to ask the dashboard support agent for the required domains. The current `*.rb2b.com` / `*.retention.com` list may be incomplete if the script posts to a CloudFront or `b2b.fyi` host. Capture the actual network requests after a marketing-consented load and add only those origins. Do not add `https:`.

### 10.4 Privacy-policy table

The rendered privacy page uses `src/app/privacy-policy/_components/captured-body.tsx`. The page imports `privacy-policy.json` for metadata, so the JSON prose is a mirror for content validation; update both if the copy changes.

Current state in the working tree:

- `COOKIE_ROWS` has 7 rows: `kaplun_consent`, `_ga`, `_ga_<container-id>`, `_gcl_au`, `_fbp`, `_fbc`, `_reb2b*`.
- Columns are Cookie / Category / Purpose / Duration.
- There is no Provider/setter column and no first/third-party column.
- `_reb2b*` is a wildcard, not the 10 names.
- Vercel Analytics/Speed Insights are described in a paragraph below the table, not as cookie rows (correct).
- The table uses `wire-table-scroll hp-prose-table` and `wire-table`, which are the right existing classes.

Target state:

| Column | Content |
| --- | --- |
| Cookie / prefix | Exact name, or a prefix only where the name is dynamic (`_ga_<container-id>`). |
| Provider / setter | Site JS, Google Analytics 4, Google Ads, Meta Pixel, RB2B. |
| Category | Strictly necessary / Analytics / Marketing (visitor identification). |
| Purpose | Short, plain-language purpose. |
| Duration | Exact, in days/months/years; no “varies.” |
| Party | First-party (all rows here); note third-party cookies on vendor domains separately. |

Add a short paragraph above the table:

> “We use first-party cookies set on this site. The table lists each cookie, who sets it, why, and how long it lasts. Analytics and marketing cookies are optional and only run after you consent. You can change or withdraw your choice at any time in Cookie settings.”

Add a short paragraph below the table:

> “Vercel Analytics and Speed Insights are cookieless, first-party measurement tools. They only run after you give analytics consent. We also store a per-tab scroll position in `sessionStorage` (`app:scroll:<pathname>`) so a reload returns you to the same place; it is not a cookie and is cleared when you close the tab.”

If CCPA applies, add:

> “California residents: you can opt out of the sale or sharing of personal information, including through a browser-based Global Privacy Control signal. Use ‘Your Privacy Choices’ in the footer or email privacy@kaplun.tech.”

### 10.5 Open items to verify before launch

These are engineering verification items, not legal conclusions. They are specific to the current working tree and may already be fixed by the time this is read.

Implementation status after the consent pass: items 1, 3, 4, 6, 7, 8 and 9 are implemented; item 2 is implemented as a hard GPC marketing block (no separate “Your Privacy Choices” route); items 5 and 10 remain deploy-time verification that needs a configured RB2B account and env matrix.

1. **Expand the privacy table.** Replace the `_reb2b*` wildcard with the 10 rows in §5.1; add Provider/setter and Party columns; add the `sessionStorage` paragraph; keep Vercel as a paragraph, not a cookie row.
2. **Add GPC handling if CCPA applies.** Read `navigator.globalPrivacyControl`; if true, do not load marketing tags until an explicit opt-in, and surface a “Your Privacy Choices” link. Do not treat GPC as analytics opt-out unless the analytics data is also sold/shared.
3. **Add withdrawal copy.** Both banner views should say the choice can be changed or withdrawn at any time in Cookie settings. Link to the cookie section, not just `/privacy-policy`.
4. **Fix the Ads-only CSP.** Add `https://www.googletagmanager.com` to `script-src` when `NEXT_PUBLIC_GOOGLE_ADS_ID` is set, even if GA is not. The current conditional only covers `GA_ENABLED`.
5. **Verify RB2B connect-src.** Load RB2B with marketing consent and inspect the network panel; add the actual ingestion origins. RB2B’s public CSP article does not publish a fixed list.
6. **Scope cookie expiry by category.** `disableAnalytics()` currently expires all tag cookies, including marketing cookies, even when marketing is kept. Expire analytics cookies for an analytics withdrawal and marketing cookies for a marketing withdrawal.
7. **Add a cross-tab fallback.** BroadcastChannel is the real mechanism because cookie writes do not fire `storage` events. Add a `focus`/`visibilitychange` re-read for browsers without BroadcastChannel.
8. **Rename “Close” to “Cancel.”** On the preferences view, closing after toggling discards the draft; make that explicit, or save on close. Do not let the visitor believe the toggles were saved.
9. **Update `docs/coordination/ConsentDrawer.md`.** It still describes the old `localStorage` `accepted`/`rejected` contract. The current contract is the `kaplun_consent` cookie. A stale coordination note is how a future agent reintroduces the old behavior.
10. **Test the four env configurations.** None configured; GA only; Ads only; Meta/RB2B only; all configured. For each, confirm no third-party request before consent, the right requests after consent, cookie deletion on reject, 180-day cookie expiry, and cross-tab propagation.

---

## 11. Privacy-policy copy: ready-to-port table

Use this as the source of truth for §10.4. The wording is deliberately plain; keep the durations exact.

| Cookie | Set by | Category | Purpose | Duration | Party |
| --- | --- | --- | --- | --- | --- |
| `kaplun_consent` | Kaplun site | Strictly necessary | Stores your cookie choices and when you made them. | 180 days | First-party |
| `_ga` | Google Analytics 4 | Analytics | Distinguishes visitors for site measurement. | 13 months | First-party |
| `_ga_<container-id>` | Google Analytics 4 | Analytics | Keeps GA4 session state. | 13 months | First-party |
| `_gcl_au` | Google Ads | Marketing | Measures ad conversions and attribution. | 90 days | First-party |
| `_fbp` | Meta Pixel | Marketing | Identifies a browser for Meta advertising and measurement. | 90 days | First-party |
| `_fbc` | Meta Pixel | Marketing | Stores the Meta click ID for attribution. | 90 days | First-party |
| `_reb2bgeo` | RB2B | Marketing (visitor identification) | Location-based business identification. | 20 days | First-party |
| `_reb2bloaded` | RB2B | Marketing (visitor identification) | Prevents duplicate script runs. | 1 second | First-party |
| `_reb2bref` | RB2B | Marketing (visitor identification) | Records the referring URL for attribution. | 15 days | First-party |
| `_reb2bsessionID` | RB2B | Marketing (visitor identification) | Manages the active visit session. | 30 minutes | First-party |
| `_reb2buid` | RB2B | Marketing (visitor identification) | Recognises a returning visitor. | 360 days | First-party |
| `_reb2bfxf` | RB2B | Marketing (visitor identification) | Internal identification framework. | 1 month | First-party |
| `_reb2btd` | RB2B | Marketing (visitor identification) | Resolves visitor identity. | 1 month | First-party |
| `_reb2bli` | RB2B | Marketing (visitor identification) | Links a session to an identity record. | 1 month | First-party |
| `_reb2bresolve` | RB2B | Marketing (visitor identification) | Temporary identity-resolution buffer. | 2 days | First-party |
| `_reb2butk` | RB2B | Marketing (visitor identification) | Long-term cross-session identification token. | 1 year | First-party |

Then add:

> “We also use `sessionStorage` under the key `app:scroll:<pathname>` to remember your scroll position for the current tab so a reload returns you to the same place. This is not a cookie; it is cleared when you close the tab.”

And:

> “Vercel Analytics and Speed Insights are cookieless, first-party measurement tools. They only run after you give analytics consent.”

And, if CCPA applies:

> “California residents can opt out of the sale or sharing of personal information, including through a Global Privacy Control signal. Use ‘Your Privacy Choices’ in the footer or email privacy@kaplun.tech.”

Do not describe RB2B as “functional” or “essential” in the policy. The policy already says “Marketing and visitor identification”; keep that language consistent with the table and the banner.

---

## 12. What this means in practice

- **A visitor who rejects** should see no GA4, Google Ads, Meta, or RB2B request; the only cookies should be `kaplun_consent` (necessary) and the per-tab `sessionStorage` key. Vercel Analytics/Speed Insights should not render.
- **A visitor who accepts analytics only** should get `_ga`/`_ga_<container-id>` and Vercel Analytics/Speed Insights, but no `_gcl_au`, `_fbp`, `_fbc`, or `_reb2b*`.
- **A visitor who accepts marketing only** should get `_gcl_au`/`_fbp`/`_fbc`/`_reb2b*` and no GA4 `_ga` cookies. Google Ads may still load; `analytics_storage` stays denied.
- **A visitor who withdraws** should see the tag scripts stop, the tag cookies expire, and the relevant Consent Mode signals flip to denied. If vendor code already executed, a reload is the reliable way to stop in-memory queues.
- **A returning visitor within 180 days** should not see the banner; the stored choice applies. After 180 days, the cookie expires and the banner returns.
- **A visitor who changes their mind in another tab** should see the change apply in the first tab via BroadcastChannel; if not, a focus re-read is the fallback.

---

## Sources

All web sources accessed **2 December 2026**.

### Law and regulators

- GDPR Art 4(11) (definition of consent): https://gdpr-info.eu/art-4-gdpr/
- GDPR Art 6 (lawfulness): https://gdpr-info.eu/art-6-gdpr/
- GDPR Art 7 (conditions for consent): https://gdpr-info.eu/art-7-gdpr/
- GDPR Art 13 (information to be provided): https://gdpr-info.eu/art-13-gdpr/
- ePrivacy Directive 2002/58/EC, Art 5(3): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32002L0058
- EDPB, Guidelines 05/2020 on consent under Regulation 2016/679 (v1.1, 4 May 2020): https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf
- ICO, Cookies and similar technologies (PECR guidance): https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies
- ICO, Consent: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/consent/
- ICO, What is valid consent?: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/consent/what-is-valid-consent/
- CNIL, Cookies et traceurs : comment mettre mon site web en conformité ?: https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/comment-mettre-mon-site-web-en-conformite
- CNIL, Recommandation 2020-092 (consolidated 16 January 2026): https://www.cnil.fr/sites/cnil/files/2026-01/recommandation_cookies_consolidee.pdf
- CNIL, Cookies et traceurs : que dit la loi ?: https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi
- DPDP Act, 2023 (MeitY gazette PDF): https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf
- DPDP Rules, 2025 (MeitY gazette PDF): https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf
- DPDP Act commencement notification, G.S.R. 843(E), 13 November 2025: https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf
- CCPA § 1798.100 (notice at collection): https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.100
- CCPA § 1798.135 (opt-out methods): https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.135
- CCPA § 1798.140 (definitions, including sale/share/consent): https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1798.140
- California AG, CCPA: https://oag.ca.gov/privacy/ccpa
- California AG, Global Privacy Control: https://oag.ca.gov/privacy/ccpa/gpc

### Google

- Google, Consent mode overview: https://developers.google.com/tag-platform/security/concepts/consent-mode
- Google, Set up consent mode on websites: https://developers.google.com/tag-platform/security/guides/consent
- Google Analytics Help, GA4 cookie usage on websites: https://support.google.com/analytics/answer/11397207
- Google, Advertising and measurement cookies (including `_gcl_au`): https://business.safety.google/adscookies/

### Meta

- Meta, ClickID and the `fbp`/`fbc` parameters: https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/fbp-and-fbc
- Meta, Cookies Policy (table lists `_fbp; _fbc` at 90 days): https://www.facebook.com/privacy/policies/cookies/
- Meta, About cookie settings for the Meta Pixel: https://www.facebook.com/business/help/471978536642445
- Meta, Cookie consent resource: https://developers.facebook.com/docs/privacy

### Vercel

- Vercel, Web Analytics privacy and compliance: https://vercel.com/docs/analytics/privacy-policy
- Vercel, Speed Insights privacy and compliance: https://vercel.com/docs/speed-insights/privacy-policy

### RB2B

- RB2B, Cookie Information (10 cookies and durations): https://support.rb2b.com/en/articles/9910029-rb2b-cookie-information
- RB2B, Ensure GDPR compliance while managing cookie consent and international visitor tracking: https://support.rb2b.com/en/articles/11933759-ensure-gdpr-compliance-while-managing-cookie-consent-and-international-visitor-tracking
- RB2B, Considerations when controlling RB2B’s functionality with your cookie policy banner: https://support.rb2b.com/en/articles/9611828-considerations-when-controlling-rb2b-s-functionality-with-your-cookie-policy-banner
- RB2B, Cookie consent for website visitor identification: https://www.rb2b.com/cookie-consent
- RB2B, Troubleshooting: check for Content Security Policies (CSP) issues: https://support.rb2b.com/en/articles/11793916-troubleshooting-check-for-content-security-policies-csp-issues
- RB2B, Install guide for Next.js: https://support.rb2b.com/en/articles/9116902-rb2b-install-guide-for-next-js

### Repository files reviewed

- `src/lib/consent.ts` — cookie parse/serialize, legacy migration, events, BroadcastChannel.
- `src/app/_runtime/consent-analytics.tsx` — Consent Mode v2 defaults, tag gating, cookie expiry, reload-on-withdrawal.
- `src/components/layout/consent-banner.tsx` — summary/preferences UI, toggles, save/close behavior.
- `src/components/layout/footer.tsx` — `data-consent-open` footer trigger.
- `src/app/privacy-policy/_components/captured-body.tsx` — current privacy-policy copy and 7-row cookie table.
- `src/content/pages/privacy-policy.json` — mirror copy for the legal route.
- `next.config.ts` — conditional CSP for consent-gated vendors.
- `src/hooks/use-scroll-memory.ts` and `src/lib/scroll.ts` — `sessionStorage` scroll key.
- `src/app/layout.tsx` — `ConsentBanner`, `ConsentAnalytics`, and the inline scroll-restore script.
- `docs/coordination/ConsentDrawer.md` — older consent/drawer coordination note (stale on the consent storage contract).
- `docs/ARCHITECTURE.md` — shell/client-island context.

---

*Prepared as engineering research, not legal advice. The final banner copy, privacy-policy table, and jurisdiction-specific wording should be reviewed by counsel before launch.*
