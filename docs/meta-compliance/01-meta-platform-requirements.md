# Meta Platform Requirements and App Review Audit

**Product:** Kaplun for Creators — `creator-dashboard/`, deployed at `https://partners.kaplun.tech`
**Audit date:** 2026-12-04
**Status:** Research/audit only. No application code was changed.
**Scope:** Meta Platform Terms, Developer Policies, App Review, business verification, Instagram Platform
(Unified Login, Instagram Login, Facebook Login for Business), permissions, webhooks, data deletion,
and the product's current implementation.

> **Update 2026-12-04 (business identity):** the entity is **Kaplun**, a proprietorship of
> **Fenil Kapilbhai Nasariwala**, Udyam **UDYAM-GJ-04-0097987**, 36, N.R. Park, Deesa, Banas Kantha,
> Gujarat 385535, India. The repository no longer describes itself as a reference build, and the
> legal pages, footer, Organization JSON-LD, contact page and `llms` files publish this identity.
> Findings below that assume "Kaplun Limited", the London address or a provenance mismatch are
> superseded by `11-business-identity.md`.

---

## 0. How to read this document

### 0.1 Evidence standard

- Every external requirement is cited to a Meta or Instagram primary source by short source ID and
  full URL. **All URLs were accessed on 2026-12-04.** The source register is in Appendix A.
- Exact quotations are in quotation marks. `…` marks an omission; brackets mark added context.
- Repo claims cite `path:line`. Paths beginning `worker/`, `db/`, `shared/`, `src/features/`,
  `src/lib/`, or `docs/` are relative to `creator-dashboard/` (the product). Paths beginning
  `src/app/` or `src/content/` are the marketing site at the repository root. Where a citation could
  be ambiguous it is written with the `creator-dashboard/` prefix.
- Items that could not be verified from the repository or a public page are marked **UNVERIFIED**.
  Dashboard-only state (app mode, verification status, saved configuration, uploaded icon) is
  UNVERIFIED unless a repo artifact proves it.
- This document distinguishes:
  - **[HARD]** — a Meta requirement whose absence blocks App Review, Live mode, Advanced Access, or
    creates a policy violation.
  - **[REVIEW]** — a reviewer expectation or quality bar; not a formal switch, but a common rejection
    cause.
  - **[GUIDANCE]** — recommended practice, not enforced by a specific documented gate.
  - **[AMBIGUOUS]** — Meta's own documents conflict or the clause does not exist in current primary
    sources. Resolve in the dashboard or with counsel; do not treat as settled.

### 0.2 Severity

| Severity | Meaning                                                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **P0**   | Blocks submission or production, or creates a likely Platform Terms / Developer Policies violation. Fix before submitting.               |
| **P1**   | Likely App Review rejection or a material compliance gap. Fix before submission where feasible; otherwise document a reviewed exception. |
| **P2**   | Operational, evidentiary, or hardening gap. Does not block submission but should be closed before scale.                                 |

### 0.3 Bottom line

The product can plausibly pass App Review **only if it commits to one Meta login path, treats itself
as a Tech Provider serving business portfolios, and finishes the App Review package before
submitting**. The current repository is **not submission-ready**: the reviewer account and
per-permission screencasts do not exist, the app has not been through Live OAuth or a real send, the
Meta dashboard state (app type, verification, saved configuration, icon) is unverified, and the
repository still calls itself a "reference build… not affiliated with Kaplun Limited" while the
legal pages claim Kaplun Limited (`README.md:3`). The live deployment is also the old state; all
current fixes are working-tree only.

The legal surfaces improved during this audit. A new `/terms` route and a substantially rewritten
Instagram/Meta privacy section are present in the working tree, and the deletion callback now stores
the Meta app-scoped user id, deletes the residual webhook/postback/operational rows, cascades the
account's campaigns/logs/clicks/snapshots, and records a status record. Those changes remove the
earlier "no terms / wrong privacy policy / deletion deletes nothing" blockers, but they do not by
themselves prove the callback end to end, and they still need counsel review and dashboard wiring.
See §4.10 and §4.15 for the remaining gaps.

> **Working-tree note:** `src/app/privacy-policy/_components/captured-body.tsx`,
> `src/app/terms/page.tsx`, `src/content/routes.ts`, and `creator-dashboard/worker/routes/meta.ts`
> were being edited while this audit was written. This document evaluates the working-tree text as
> read on 2026-12-04. Re-read those files before submitting; do not treat this audit as a frozen
> snapshot of a moving branch.

---

## 1. Which Meta access path the product is on

### 1.1 The product currently implements two mutually exclusive Meta paths

`creator-dashboard/docs/INSTAGRAM_AUTH.md:45-51` states:

> "The app has two provider modes, both Meta OAuth paths behind `INSTAGRAM_AUTH_MODE`."

| Mode                | Login                              | Token                                  | API host              | Scopes requested                                                                                                                             |
| ------------------- | ---------------------------------- | -------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `unified` (default) | Facebook Login for Business dialog | Business Integration System User token | `graph.facebook.com`  | `instagram_basic`, `instagram_manage_messages`, `instagram_manage_comments`, `instagram_manage_insights`                                     |
| `instagram_login`   | Business Login for Instagram       | Instagram long-lived token (60 days)   | `graph.instagram.com` | `instagram_business_basic`, `instagram_business_manage_messages`, `instagram_business_manage_comments`, `instagram_business_manage_insights` |

The code agrees: `creator-dashboard/worker/routes/instagram.ts:130-140` defines exactly those two
scope arrays. The authorize URL is built at `creator-dashboard/worker/routes/instagram.ts:454-475`:
Instagram Login uses `https://www.instagram.com/oauth/authorize` with `scope`; Unified uses
`https://www.facebook.com/dialog/oauth` with `config_id`, `override_default_response_type=true`, and
`prompt=login`.

### 1.2 Meta does not allow both paths in one app

The Instagram App Review page is explicit: **"Your app can either use Facebook Login or Instagram
Login but not both."** [S9]

Therefore the two-mode code is not a runtime choice within one Meta app. It is either:

1. **One Unified Login app** — the `instagram_login` branch is dead/legacy code and must not be
   configured; or
2. **Two Meta apps** — one per login path, each with its own App Review, business verification, and
   credentials; or
3. **A migration** from Instagram Login to Unified Login, where the old path is retained only while
   existing clients reconnect.

This is a **P0 decision**. A single app that configures both will fail review or produce a login flow
the reviewer cannot reproduce.

### 1.3 New apps cannot set up Instagram Login

The migration guide says: **"New apps. Newly created apps can't set up the Instagram API with
Instagram Login."** [S22] It also says existing Instagram Login integrations keep working and there
is no end date yet. [S22]

There is a conflicting statement in the app-creation guide: "**API setup with Instagram login** is
automatically added to your app." [S33] This is **[AMBIGUOUS]**. The safe reading for a new app is:
**Unified Login is the only path available**, and the Instagram Login branch cannot be the submission
path. Verify the actual dashboard tab before spending review effort.

Also note: "Test users aren't supported" for Unified Login; a real Instagram professional account is
needed for testing. [S22]

### 1.4 The product is a Business app, not a Consumer app

The Instagram app-creation guide requires: "Your app must be a business type app to be able to add
the Instagram product. Select **Business**." [S33] The App Types page defines Business as "for apps
that help businesses, creators, and organizations manage their presence and advertise on Meta's
Social Technologies apps." [S15]

So:

- **App type:** Business. App types cannot be changed. [S15]
- **Use case:** `Other`, then add the Instagram product. [S33]
- **Not** a Consumer app. There is no consumer-app route to the Instagram product.
- **Platform:** Web. Meta says "Web or mobile Web is the only platform that currently supports
  Instagram API with Instagram Login" [S9], and BISU configurations "can only request logins from web
  surfaces" [S23]. The product is a web SPA, so this is satisfied; do not add native platforms to the
  review.
- "Consumer-facing requirements" still apply because the app has end users and processes end-user
  data (privacy policy, deletion, consent, age).

### 1.5 Meta's operational classification is Tech Provider

The Platform Terms define a Tech Provider as "a Developer of an App whose primary purpose is to
enable Users thereof to access and use Platform or Platform Data." [S1 §12.s] A Client is "the User
of a Tech Provider's App." [S1 §12.e]

Two operational facts pull this product into the Tech Provider path:

1. It uses a **Business Integration System User Access Token** (`unified` mode). Meta's Facebook
   Login for Business comparison table labels that token type **"Tech Providers only."** [S23]
2. The Instagram App Review development-scenario table says **"I am a Tech Provider and my app serves
   multiple businesses"** requires Advanced Access and App Review, for both Instagram Login and
   Facebook Login. [S9]

The product is multi-tenant: each creator workspace is a separate tenant
(`creator-dashboard/docs/PRODUCT_POSITIONING.md:18`, `:41`), and the app is not restricted to one
business. Under Meta's model, each creator is a **Client** and must have, or create, a business
portfolio. [S16][S23]

**Hard consequence:** the Unified Login flow requires the client to "select their business
portfolio" and requires "access to the business portfolio that owns the Instagram assets."
[S16][S19] A solo creator without a business portfolio cannot complete the flow until they create
one. The product's positioning says it is for individual creators, not companies/agencies
(`docs/PRODUCT_POSITIONING.md:18`, `:26-33`). That positioning is compatible with Meta only if the
product onboards the creator **as an individual business-portfolio owner**, not as a company or
agency actor. This is an onboarding/product-copy problem, not a reason to use the wrong token type.

**[AMBIGUOUS / counsel]** Whether the legal definition in Platform Terms §12.s applies to a dashboard
whose primary purpose is analytics/inbox rather than "enabling access to Platform" is arguable. But
Meta's operational gates (BISU token, multi-business App Review scenario) treat it as Tech Provider.
Plan for the stricter classification.

### 1.6 Recommended path

**Recommendation: submit a single Unified Login app as a Tech Provider.** Reasons:

- Meta recommends Unified Login for new integrations and ships new features only there. [S8][S16]
- New apps cannot set up Instagram Login. [S22]
- Unified Login uses the `instagram_*` permission family, which is the family listed in the main
  Permissions Reference and the Instagram App Review page. [S9][S26]
- Instagram Login's `instagram_business_manage_insights` is not in the App Review available-permission
  list and not in the Permissions Reference (see §3.5), creating an approval dead end. [S9][S26]

If the product must support existing Instagram Login grants, do it as a **separate legacy app** with
its own review, or finish the migration and delete the branch.

---

## 2. Hard requirements for App Review and production access

### 2.1 The gate chain

Meta's App Review page describes two components: **app verification** and **permissions review**. An
app must pass both; since June 12, 2023, Advanced Access also requires **business verification** and
**data handling questions**. [S4]

The chain for this product is:

1. Business app created and connected to a business portfolio.
2. Business verification completed for that portfolio.
3. App settings complete (icon, privacy policy, terms, deletion, category, purpose, contact).
4. Permissions requested with successful API calls, per-permission descriptions, and screencasts.
5. Data handling questions answered.
6. Reviewer access and step-by-step test instructions supplied.
7. App Review submitted and approved.
8. App switched to Live/published only after approval.
9. Annual Data Use Checkup and ongoing review maintained.

### 2.2 Requirement table

| ID      | Requirement                                                                                                                                                                                                                            | Source               | Current product evidence                                                                                                                                                                                                             | Status                          |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------- |
| **H1**  | App Review is required before any app user without a role on the app can use it. Unapproved permissions can only be requested from role users.                                                                                         | [S3]                 | README lists "Meta review package" as pending (`creator-dashboard/README.md:47`).                                                                                                                                                    | **Not met**                     |
| **H2**  | Business Verification is required for Advanced Access and for apps that let other businesses access their own data.                                                                                                                    | [S10]                | No verification evidence in repo; dashboard UNVERIFIED.                                                                                                                                                                              | **Not evidenced**               |
| **H3**  | App must be a **Business** type app; app type cannot be changed.                                                                                                                                                                       | [S15][S33]           | No app-type artifact in repo; dashboard UNVERIFIED.                                                                                                                                                                                  | **UNVERIFIED**                  |
| **H4**  | App settings must include: 1024×1024 app icon, Privacy Policy URL, App Category, Business Email, App Purpose, Terms of Service URL, User Data Deletion URL. Terms URL, icon, category, and app purpose are required to switch to Live. | [S11][S4]            | `/terms` and `/privacy-policy` routes now exist (`src/app/terms/page.tsx`; `src/content/routes.ts:401-421`). No 1024×1024 product icon asset in `creator-dashboard/public`; dashboard fields UNVERIFIED.                             | **Partial**                     |
| **H5**  | App must be publicly accessible; reviewer must be able to load it and log in. "If we are unable to access your app to test it, your entire submission will be rejected."                                                               | [S3][S6]             | Email-OTP-only sign-in (`src/features/auth/sign-in-page.tsx:13-60`); no reviewer test account or shared inbox documented.                                                                                                            | **Not met**                     |
| **H6**  | At least one successful API call per requested permission within 30 days of submission; the "Request advanced access" button stays disabled until Meta logs it.                                                                        | [S5]                 | Live Meta OAuth and real sends are listed as pending (`README.md:47`); unit tests do not count.                                                                                                                                      | **Not met**                     |
| **H7**  | Each permission needs its own description and its own screen recording; missing recording = not approved for that permission.                                                                                                          | [S5][S7]             | No screencast artifacts in repo.                                                                                                                                                                                                     | **Not met**                     |
| **H8**  | Data handling questions must be answered when prompted for Advanced Access.                                                                                                                                                            | [S13]                | No answers documented.                                                                                                                                                                                                               | **Not met**                     |
| **H9**  | A data deletion callback **or** a data deletion instruction URL must be configured. The callback must initiate deletion and return `{url, confirmation_code}`.                                                                         | [S12]                | Callback at `worker/routes/meta.ts:278-345`; deletion logic `:171-204`; status endpoint `:250-276`; returns `{url, confirmation_code, removed}`. End-to-end signed-request test still missing (see R10-R12).                         | **Partial**                     |
| **H10** | App must be in Live mode / published after approval. Development mode only serves role users.                                                                                                                                          | [S14][S29]           | Dashboard state UNVERIFIED.                                                                                                                                                                                                          | **UNVERIFIED**                  |
| **H11** | Ongoing review and annual Data Use Checkup apply to apps with Advanced Access.                                                                                                                                                         | [S31][S13]           | No owner/calendar/evidence.                                                                                                                                                                                                          | **Not met**                     |
| **H12** | App verification: reviewers test that the app works, follows the described use case, and meets the quality bar.                                                                                                                        | [S4]                 | Product is feature-complete for analytics/inbox/automation, but reviewer path is not provisioned.                                                                                                                                    | **Partial**                     |
| **H13** | Privacy policy must be active, public, non-geoblocked, linked in the dashboard, and must explain data, purposes, and deletion.                                                                                                         | [S1 §4.a-b]          | Policy now has Instagram/Meta data, purposes, AI, retention and deletion sections (`src/app/privacy-policy/_components/captured-body.tsx:519-820`). Needs counsel review and dashboard URL confirmation.                             | **Partial**                     |
| **H14** | Maintain administrative, physical, and technical safeguards; report security incidents via Meta's form.                                                                                                                                | [S1 §6.a-b]          | AES-256-GCM token custody (`docs/INSTAGRAM_AUTH.md:219-228`); no incident-response runbook in repo.                                                                                                                                  | **Partial**                     |
| **H15** | Unified Login app must be owned by a business portfolio; client must have access to the business portfolio owning the Instagram assets.                                                                                                | [S16][S19]           | No portfolio ownership evidence; product onboarding does not mention business portfolios.                                                                                                                                            | **Not met**                     |
| **H16** | Redirect URI must exactly match the URI saved in the Login configuration and the app's valid OAuth redirect URIs.                                                                                                                      | [S19][S21]           | Documented exact-match procedure (`docs/INSTAGRAM_AUTH.md:300-338`); dashboard UNVERIFIED.                                                                                                                                           | **UNVERIFIED**                  |
| **H17** | Webhooks require the app to be published/Live and, for production, business verification; endpoint must be HTTPS, validate `X-Hub-Signature-256`, return 200, and dedupe.                                                              | [S29]                | Signature verification at `worker/instagram/webhook.ts:76-101`; 200/401/500 behavior at `worker/routes/webhooks.ts:397-508`.                                                                                                         | **Code met; config UNVERIFIED** |
| **H18** | The submitting entity must be authentic and must not impersonate another business; the app name, icon, policy, and controller must match the entity that owns the app.                                                                 | [S2 §1.01-1.04][S11] | `README.md:3` says "This is a **reference build**, not a deployment of Kaplun and not affiliated with Kaplun Limited"; the policy/terms claim Kaplun Limited (`src/app/privacy-policy/...:290-292`, `src/app/terms/page.tsx:30-38`). | **P0 blocker outside code**     |
| **H19** | Every fix must be deployed before review; reviewers test the live app, not the working tree.                                                                                                                                           | [S3][S6]             | `docs/meta-compliance/07-verified-status.md` records that all fixes are in the working tree, not deployed; live callbacks/policies are the old state.                                                                                | **Not met**                     |
| **H20** | Keep the DPA/SCC, transfer map, security evidence, incident process, deletion evidence and AI disclosure for the Data Use Checkup and ongoing review.                                                                                  | [S13][S31][S1 §6]    | No consolidated evidence pack; subprocessor table exists in the privacy policy (`captured-body.tsx:172-214`).                                                                                                                        | **Partial**                     |

Meta also limits how often you can submit: **3 submissions in progress at one time** per developer
and per business portfolio, **15 submissions in any rolling 30-day period** for a developer, and
**30** for a business portfolio. A rejected submission consumes a slot, so do not submit a
deliberately incomplete package. [S3]

### 2.3 Reviewer expectations (not hard switches)

These are [REVIEW] items. They do not appear as a dashboard gate, but Meta's own guidance says
submissions fail when they are missing.

- Use English UI; add captions/tooltips if not. [S5][S7]
- Record in 1080p or better; record only the app window; omit audio. [S5]
- Use the mouse, increase cursor size, explain non-obvious buttons. [S5]
- Show the **complete login flow**, the **permission grant**, and the **data use** for every
  permission. [S7]
- Do not use a fake Facebook account; fake accounts cause rejection. [S6]
- Do not submit while the app still looks under development; "if your app appears incomplete…
  your submission will be rejected." [S6]
- Do not request permissions "you might need later." [S6]
- If the app uses Facebook Login, reviewers will try to locate it; if they cannot, the entire
  submission is rejected. [S6]

### 2.4 Document conflicts that affect planning

| Conflict                            | What Meta says                                                                                                                                                                            | Consequence                                                                                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Business apps and app modes         | App Types says "Business apps do not have app modes and instead rely exclusively on access levels" [S15]; App Modes and Unified Login docs require "Live mode"/published [S14][S18][S29]. | [AMBIGUOUS] Verify the actual dashboard toggle. Submit only after review either way.                                                                             |
| New app + Instagram Login           | App-creation guide says Instagram Login is automatically added [S33]; migration guide says new apps cannot set it up [S22].                                                               | [AMBIGUOUS] Treat Instagram Login as unavailable until the dashboard proves otherwise.                                                                           |
| Test users                          | App Review says Meta tests with its own test accounts [S5]; Unified Login says test users are not supported [S22].                                                                        | [AMBIGUOUS] Reviewer may need a real professional account; plan a dedicated test portfolio.                                                                      |
| Insights scope availability         | Insights docs require `instagram_business_manage_insights` [S24][S25]; Permissions Reference and Instagram App Review list omit it [S26][S9].                                             | **P0 ambiguity** for Instagram Login; moot on Unified Login.                                                                                                     |
| Unused-permission expiry            | Platform Terms §7.e.iii says access may be suspended after 28 days of non-use [S1]; Permissions Reference says 90 days [S26].                                                             | Keep every approved scope exercised; do not request unused scopes.                                                                                               |
| Access verification                 | Old Access Verification page says it is "no longer required" and points to an October 9, 2026 retirement post [S32].                                                                      | Do not budget for legacy Tech Provider access verification; business verification still applies.                                                                 |
| Standalone Instagram Platform Terms | `https://developers.facebook.com/documentation/instagram-platform/terms` returns an empty documentation shell; no separate Instagram Platform Terms document was found.                   | The governing documents are the Platform Terms, Developer Policies, Instagram Terms of Use, and product docs. Cite those, not an imagined standalone terms page. |

---

## 3. Permission-by-permission analysis

### 3.1 What the product requests

`creator-dashboard/worker/routes/instagram.ts:130-140`:

```ts
const SCOPES = {
  instagram_login: [
    "instagram_business_basic",
    "instagram_business_manage_messages",
    "instagram_business_manage_comments",
    "instagram_business_manage_insights",
  ],
  unified: [
    "instagram_basic",
    "instagram_manage_messages",
    "instagram_manage_comments",
    "instagram_manage_insights",
  ],
} as const;
```

The Unified Login dialog sends `config_id`, not this array; the array is the Worker's expected set.
`docs/INSTAGRAM_AUTH.md:50` says the Unified scopes come "from the Login configuration."
`worker/routes/instagram.ts:741` records `[...SCOPES.unified]` as the expected set after exchange.

`business_management` is **not** in the code array. It is documented as a required addition to the
Meta Login configuration for the business ID and assigned-account lookup
(`docs/INSTAGRAM_AUTH.md:300`). The code depends on it at
`worker/instagram/meta.ts:684-700`: `GET /me/assigned_instagram_accounts` "comes back empty unless
the login configuration also includes business_management (issue #104)."

### 3.2 Unified Login permissions

The **private-app exception** does not apply. Meta allows a private app that reviewers cannot test
(intranet, no UI, or no Facebook Login for Business) to request only `instagram_basic` and
`instagram_manage_comments`. [S8] This product has a public web UI and implements login, so it is
expected to support the full four-scope story, not the private-app shortcut.

Meta's allowed usage and screencast requirements below are from the Permissions Reference [S26].
For Unified Login, Meta's own permission table also lists these as the `instagram_*` family. [S18]

#### `instagram_basic`

- **Allowed usage:** "Get basic metadata of an Instagram Business account profile, for example
  username and ID." [S26]
- **Screencast requirement:** "Demonstrate the complete Facebook login process on your app platform,
  showing how your app user grants your app this permission and selects their Instagram account."
  [S26]
- **Product use:** profile and media reads; overview and post lists. API contract at
  `docs/INSTAGRAM_AUTH.md:148-149`; profile read at `:151`.
- **Visible feature:** Overview header/avatar, media list, Reel analytics.
- **Gap:** The screencast must show **Facebook Login**, not only an Instagram-branded "Connect"
  button. The product's button is labeled "Connect Instagram"
  (`src/features/settings/components/instagram-accounts-card.tsx:145-157`). Reviewers may not
  recognize it as Facebook Login. [REVIEW] Use the official Facebook Login for Business button or add
  an unambiguous "Log in with Facebook" step for the recording.

#### `instagram_manage_messages`

- **Allowed usage:** "Business that want to retrieve threads and messages from its Direct inbox";
  "manage messages with their customer"; "use third-party CRM tools to manage its IG Direct inbox."
  [S26]
- **Screencast requirement:** login; "Demonstrate your app sending a message to an Instagram user, and
  demonstrate the Instagram inbox client (either web or mobile app) receiving and displaying the sent
  message"; "Generate a cURL request that you can integrate into your app platform to send a
  message." [S26]
- **Product use:** inbox conversations and thread reads, DM send, auto-reply DMs. API contract at
  `docs/INSTAGRAM_AUTH.md:152-154`.
- **Visible feature:** Inbox, auto-reply campaign delivery, DM logs.
- **Gap:** The screencast requires a **native Instagram inbox** receive demonstration. The reviewer
  test account needs a second Instagram account to receive the DM. This must be provisioned, not
  described. [REVIEW→P0 for submission logistics]

#### `instagram_manage_comments`

- **Allowed usage:** "Read, update and delete comments of Instagram Business accounts." [S26]
- **Screencast requirement:** login; "Demonstrate creating a new comment, updating an existing
  comment and deleting a comment"; "Show how this appears both in your app and the native Instagram
  app." [S26]
- **Product use:** comment webhooks, recent-comment reconciliation, **public reply** creation
  (`worker/instagram/meta.ts:432-445`; delivery leg at `worker/delivery/engine.ts:673-684`), and
  private replies/DMs. No update/delete/hide comment feature was found.
- **Visible feature:** auto-reply campaign public reply text; comment-triggered DMs.
- **Gap:** Product can demonstrate **create** (reply) but not **update** or **delete**. This is a
  direct mismatch with the recorded screencast expectation. [P1] Either add hide/delete/update
  controls with a visible UI, or prepare a written dependency/partial-use justification and accept a
  possible partial approval.

#### `instagram_manage_insights`

- **Allowed usage:** "Get metadata of an Instagram Business account"; "Get data insights"; "Get story
  insights." [S26]
- **Screencast requirement:** login; "Demonstrate getting insights for the app user's Instagram
  professional account metadata, posts, photos, and videos"; "Demonstrate getting insights for an
  Instagram professional account's public profile metadata and media on behalf of the app user's
  Instagram professional account." [S26]
- **Product use:** account metrics, demographics, follower history, Reel/media analytics. API contract
  at `docs/INSTAGRAM_AUTH.md:148`; implementation comments at
  `worker/instagram/meta.ts:801-860`.
- **Visible feature:** Overview KPIs, audience, reach, engagement, Reel analytics.
- **Gap:** None on Unified Login. The screencast must show account-level insights, media insights, and
  the public-profile metadata read. The product has all three surfaces.

#### `business_management`

- **Allowed usage:** "Manage business assets such as an ad account"; "Claim ad accounts." [S26]
- **Screencast requirement:** login; "Demonstrate how a business can access ads performance data on
  your app platform after granting the permission"; "Showcase that the ads performance data, such as
  Impressions, Conversions, Spend, Clicks, and Reach, are displayed…" [S26]
- **Product use:** only `GET /me/assigned_instagram_accounts` to discover the Instagram account
  assigned by the business portfolio (`worker/instagram/meta.ts:684-700`). No ad account, ads data, or
  business asset management UI exists.
- **Meta allowance for dependencies:** "If the permission is requested as a dependency of another main
  permission… please specify the main permission in the use case description." [S26]
- **Gap:** The product is requesting an ads-oriented permission with no ads feature. Even with a
  dependency explanation, the screencast cannot show ads performance. [P1] Prefer to avoid
  `business_management` if the assigned-account read can be done without it; if it is unavoidable,
  submit it explicitly as a dependency of `instagram_basic`/Unified Login and show the business
  portfolio → Instagram account assignment screen instead of ads data. Confirm with Meta support
  before submitting.

### 3.3 Instagram Login permissions

The legacy path is documented in the Instagram Login overview [S20] and its get-started guide [S34].
Meta's Instagram App Review page lists the available Advanced Access permissions for Instagram Login
as: `instagram_business_basic`, `instagram_business_content_publishing`,
`instagram_business_manage_comments`, `instagram_business_manage_messages`. [S9] Meta spells the
publishing scope `instagram_business_content_publishing` there while the runtime scope is
`instagram_business_content_publish`; the product requests neither, so this does not affect the
submission. It is another example of Meta's own naming inconsistencies.

#### `instagram_business_basic`

- **Allowed usage:** "Get basic metadata of an Instagram Business account profile." [S26]
- **Screencast:** complete Instagram login; show basic metadata such as username and ID. [S26]
- **Product use:** profile/media reads. Same surfaces as `instagram_basic`.
- **Gap:** None, if Instagram Login is available at all.

#### `instagram_business_manage_messages`

- **Allowed usage:** "View, manage, and respond to messages"; "Use third-party CRM tools to manage
  messages." [S26]
- **Screencast:** complete Instagram login; send a message; show the native Instagram inbox receiving
  it; generate a cURL request. [S26]
- **Product use:** inbox, DM send, auto-reply.
- **Gap:** Same native-inbox evidence requirement as the Unified scope.

#### `instagram_business_manage_comments`

- **Allowed usage:** "Read, update and delete comments of Instagram Business accounts." [S26]
- **Screencast:** complete Instagram login; create, update, and delete a comment; show both app and
  native Instagram. [S26]
- **Product use:** read comments; create public replies; no update/delete/hide.
- **Gap:** Same create/update/delete mismatch as the Unified scope. [P1]
- Note: the Permissions Reference description for this row mistakenly describes
  `instagram_business_content_publish` ("create organic feed photo and video posts"). [S26] The
  allowed-usage and screencast columns are the usable parts. Treat the description as a Meta copy
  defect, not as permission to publish.

#### `instagram_business_manage_insights` — the approval dead end

- **Required by Meta's own insights docs:** the Instagram Insights guide lists, for Instagram Login,
  `instagram_business_basic` + `instagram_business_manage_insights`. [S24] The IG User Insights
  reference repeats the same pair. [S25]
- **Absent from the Permissions Reference:** a full-text search of the 99,945-character Permissions
  Reference found no `instagram_business_manage_insights` row. [S26]
- **Absent from the Instagram App Review available-permission list:** the Instagram Login list ends at
  `instagram_business_manage_messages`. [S9]
- **Product requests it** at `worker/routes/instagram.ts:133` and documents it at
  `docs/INSTAGRAM_AUTH.md:51`.
- **Consequence:** on Instagram Login, the product needs a permission that Meta's review surface does
  not list for Advanced Access. It may be auto-granted with `instagram_business_basic`, may be
  reviewable only through a different surface, or may be a documentation defect. This is
  **[AMBIGUOUS/P0]** and is one more reason to choose Unified Login. If Instagram Login is retained,
  open a Meta support case and capture the answer in the submission notes.

### 3.4 Scope-to-feature matrix

| Scope                       | Visible feature                            | Evidence                                                                | Matching review story?                         |
| --------------------------- | ------------------------------------------ | ----------------------------------------------------------------------- | ---------------------------------------------- |
| `instagram_basic`           | Profile, media, Reel list                  | `docs/INSTAGRAM_AUTH.md:148-149`, `:156`                                | Yes, but login button wording needs work       |
| `instagram_manage_messages` | Inbox, DM send, auto-reply                 | `docs/INSTAGRAM_AUTH.md:152-154`                                        | Yes, if native inbox is shown                  |
| `instagram_manage_comments` | Comment-triggered automation, public reply | `worker/instagram/meta.ts:432-445`, `worker/delivery/engine.ts:673-684` | Partial: create only, no update/delete         |
| `instagram_manage_insights` | Overview, demographics, Reel analytics     | `docs/INSTAGRAM_AUTH.md:148`                                            | Yes                                            |
| `business_management`       | Assigned Instagram account discovery only  | `worker/instagram/meta.ts:684-700`                                      | No: no ads asset feature                       |
| `instagram_business_*`      | Same features on the legacy host           | `docs/INSTAGRAM_AUTH.md:51`                                             | Partial; insights scope unavailable for review |

### 3.5 Scopes the product correctly does **not** request

No content publishing (`instagram_content_publish` / `instagram_business_content_publish`), no ads
management/read, no `pages_*`, no hashtag/business discovery, no `instagram_manage_contents` or
`instagram_manage_engagement`. This is consistent with the product boundaries in
`docs/PRODUCT_POSITIONING.md:41-50`. Keep it that way: "Only select permissions that your app needs to
function as intended. Selecting unneeded permissions is a common reason for rejection." [S26]

---

## 4. Instagram Platform and Developer Policies obligations

This section maps the obligations that actually affect this product. Where a commonly assumed rule
does not exist in current primary sources, it says so instead of inventing it.

### 4.1 Authorized access and acting on the client's behalf

**Platform Terms §5.b.ii.1 [S1]:**

> "You will only use Platform and Process Platform Data on behalf of and at the direction of your
> Client on whose behalf you access it to help such Client to use Platform or Process Platform Data
> in accordance with these Terms and all other applicable terms and policies ('Client's Purpose'),
> and not for your own purposes or another Client's or entity's purposes."

**Platform Terms §5.b.ii.2 [S1]:** Platform Data maintained for one Client must be kept separate from
other Clients.

**Product evidence:** workspace-scoped queries and role gates; `docs/INSTAGRAM_AUTH.md:3-8` says a
connection belongs to a workspace, not a browser user; API contract requires a live session and
owner/admin for connect/disconnect (`docs/INSTAGRAM_AUTH.md:137-145`).

**Gap:** none architectural. But the product must be able to prove workspace isolation on request.
[P2] Keep a short isolation test/evidence pack (tenant A cannot read tenant B's account, media,
conversation, campaign).

### 4.2 No scraping

**Instagram Terms of Use [S30]:**

> "You can't attempt to create accounts or access or collect information in unauthorized ways."
>
> "This includes creating accounts or accessing or collecting information in an automated way
> without our express permission, regardless of whether such automated access or collection is
> undertaken while logged-in to an Instagram account."

**Platform Terms §3.a.vi [S1]:** prohibits attempting to "decode, circumvent, re-identify,
de-anonymize, unscramble, unencrypt, reverse hash, or reverse-engineer Platform Data."

**Product evidence:** all Instagram reads go through documented Graph endpoints in
`worker/instagram/meta.ts`; no HTML scraper, headless browser, or unofficial endpoint was found. The
webhook path is official (`worker/routes/webhooks.ts:1-20`).

**Gap:** none. Do not add "profile enrichment" or "competitor tracking" via scraping later; that would
change the compliance posture.

### 4.3 No proxy

There is **no express "no proxy" clause** in the current Platform Terms or Developer Policies. The
closest hard constraints are:

- **Platform Terms §3.c** limits sharing of Platform Data to law, Service Providers, User consent, or
  (for non-Restricted data) third parties bound by contract. [S1]
- **Platform Terms §5.b.ii.4** limits a Tech Provider's sharing to the Client, law, its Service
  Provider, or the Client's service provider at the Client's direction. [S1]
- **Platform Terms §6.a.iv** prohibits transferring or sharing Meta user IDs, access tokens, or app
  secrets except with a Service Provider. [S1]

**Product evidence:** the product exposes workspace-scoped read-only REST/MCP keys for auto-reply
campaign data (`src/features/integrations/integrations-page.tsx:46-57`, `:217`). The exposed tools are
campaign list/detail/stats, not raw Instagram tokens or message bodies
(`src/features/integrations/integrations-page.tsx:46-57`). Public reports are aggregate-only and
explicitly exclude DM copy, comment text, IP hashes, and full destination URLs
(`worker/routes/public.ts:20-26`).

**Assessment:** not a general Instagram proxy today, but it is third-party access to derived Platform
Data. [P2] Require the key issuer to accept terms that prohibit resale/proxy use, and keep raw message
content out of the API. If the API ever exposes conversations or comment text, treat it as a sharing
event under §3.c/§5.b and obtain counsel review.

### 4.4 No competing product

There is **no current express "don't build a competing product" clause** in the Platform Terms or
Developer Policies. The old Instagram Platform Policy language is not present in the current
documents. The closest rule is Developer Policies §6.2 [S2]:

> "Don't use the Instagram Platform to simply display User Content, import or backup content, or
> manage Instagram relationships, without our prior permission."

**Product evidence:** the product is a management/automation tool for the creator's own professional
account, not a display-only viewer, importer, or backup service. Its prior permission is the App
Review grant itself. [S2][S9]

**Assessment:** low risk. Do not add bulk export/backup, "Instagram feed embedder", or follower
management as core features without a new review; those move toward §6.2 territory.

### 4.5 No sale or licensing of Platform Data

**Platform Terms §3.a.iv [S1]:**

> "Selling, licensing, or purchasing Platform Data."

**Platform Terms §2.a [S1]:** "You will not sell, transfer, or sublicense Platform to anyone."

**Product evidence:** no data resale, no data broker integration, no advertising product. The product
charges (if at all) for the workspace software, not for data. Service keys are workspace-scoped and
not sold as a data feed (`src/features/integrations/integrations-page.tsx:217`).

**Gap:** [P2] The rewritten privacy policy now says "We do not sell it" about Meta platform data
(`src/app/privacy-policy/_components/captured-body.tsx:611-616`), and the terms prohibit reselling or
redistributing Meta data (`src/app/terms/page.tsx:83-87`). Add the same one-line prohibition to the
terms' acceptable-use list for clarity, and keep it consistent if the product ever adds a paid data
feature.

### 4.6 No ad targeting or profile building

**Platform Terms §3.a.v [S1]:**

> "Processing Platform Data without valid User consent in order to build or augment user profiles for
> any purpose."

**Platform Terms §3.a.viii [S1]:** processing for purposes other than the permitted purposes in the
Developer Docs is prohibited.

**Developer Policies §10.7 [S2]** (advertising data) prohibits retargeting and mixing ad data across
platforms. It applies to advertising data, not to this product's organic insights, but the principle
is the same.

**Product evidence:** the product has no Meta Pixel, no `fbq`, no ad account integration, and no
audience upload. A text search of `creator-dashboard/src` and `worker` found no Meta pixel or ads
code. The **marketing site** contains Meta Pixel code in its consent runtime
(`src/app/_runtime/consent-analytics.tsx:37-46`), but it is a separate application and there is no
code path that feeds Instagram Platform Data into it. Keep that separation: do not add the creator's
Instagram audience or insights as a pixel audience.

**Gap:** [P2] The rewritten policy now states that Meta platform data is not used "for advertising or
ad targeting" (`src/app/privacy-policy/_components/captured-body.tsx:611-616`). Keep the architecture
separation described above and add the same sentence to the terms. The remaining review risk is
evidentiary: be ready to show that no Instagram data reaches the marketing pixel or any ad audience.

### 4.7 AI training and AI processing

There is **no express "no AI training" clause** in the current Platform Terms or Developer Policies.
The binding constraint is purpose limitation: **§3.a.viii** prohibits processing Platform Data "for
purposes other than the applicable permitted purposes set forth in Meta's Developer Docs." [S1]
Training a model on Platform Data is a new purpose and is not in the allowed usage of any of the
requested permissions. [S26]

**Product evidence:** the "Draft with AI" assistant sends a bounded prompt and up to 24 recent Reel
candidates (captions clipped to 500 characters) to Workers AI; it does not train a model
(`worker/domain/auto-reply/assistant.ts:1-10`, `:95-120`;
`shared/auto-reply/assistant.ts:28`; route at `worker/routes/auto-reply-assistant.ts:1-12`). Captions
are treated as untrusted data and clipped.

**Assessment:**

- Inference for drafting is within the product's purpose. The privacy policy now discloses the
  Workers AI transfer, states that no comments/DMs/identifiers/tokens are included, and says the
  content is not used to train models (`src/app/privacy-policy/_components/captured-body.tsx:581-594`).
  That closes the earlier disclosure gap.
- [P1] Still confirm Cloudflare/Workers AI is engaged as a Service Provider bound to use the data only
  to provide the service, and keep the "no training" representation true in the contract as well as
  the policy.
- Do **not** use Instagram comments, DMs, captions, or insights to train, fine-tune, or evaluate a
  model. That is a new purpose under §3.a.viii and needs Meta approval and likely counsel review.
- **[COUNSEL]** Whether the model provider's standard retention/training terms satisfy §5.a
  (Service Provider written agreement) is a contract question, not an engineering one.

### 4.8 Minimum age

**Instagram Terms of Use [S30]:**

> "You must be at least 13 years old."

**Product evidence:** the privacy policy says "Our Service does not address anyone under 13"
(`src/app/privacy-policy/_components/captured-body.tsx:843-846`), but the new terms say "You may use
the Service only if you are at least 18 years old" (`src/app/terms/page.tsx:49-52`). The sign-in flow
has no age gate (`src/features/auth/sign-in-page.tsx:13-60`). The product relies on Instagram's own
age requirement because only professional account holders can connect.

**Gap:** [P2] Fix the 13-vs-18 inconsistency before publishing the terms; a reviewer or a
data-protection authority will treat the stricter 18+ term as the operative representation, which
then conflicts with the privacy policy's 13+ statement. Pick one floor per jurisdiction. Do not build
birthdate collection unless counsel requires it; a contractual representation plus Instagram's gate is
proportionate for a creator tool. [COUNSEL] Jurisdiction-specific age limits may be higher than 13.

### 4.9 User notice and consent

**Developer Policies §1.07 [S2]:**

> "Obtain consent from people before publishing content or taking any other action on their behalf."

**Developer Policies §5.2.a [S2]:** do not contact people in Instagram Messaging without legally
sufficient consent/opt-in. **§5.2.b** requires an opt-out mechanism and immediate respect for opt-out
requests. [S2]

**Platform Terms §3.b.ii [S1]:** it must be clear to the User why Restricted Platform Data is
requested.

**Product evidence:** the creator initiates the connection from Settings
(`src/features/settings/components/instagram-accounts-card.tsx:136-166`) and Meta's consent screen
lists the permissions. Auto-reply campaigns are creator-created and reviewed before saving
(`src/features/auto-reply-campaigns/auto-reply-campaign-builder-page.tsx:367-407`). Inbound comments
and messages open the messaging window; the delivery engine recognizes a closed window
(`worker/delivery/engine.ts:400`, `:1352-1356`).

**Gaps:**

1. [P1] **Automated-message disclosure.** The Instagram overview says automated chat experiences must
   disclose that a person is interacting with an automated service when required by law, and
   recommends it even when not required. [S8] The product's DM templates do not enforce an
   "automated" disclosure. Add a default disclosure line or a campaign-level requirement, at least
   for California/Germany-facing creators.
2. [P1] **Opt-out.** No STOP/opt-out keyword suppression or block list was found in the delivery
   engine. Developer Policies §5.2.b requires an ongoing, immediately respected opt-out. Relying on
   the creator to notice is not a mechanism. Add a suppression list keyed by Instagram-scoped user ID
   and honor it before every automated send.
3. [P2] **Consent copy at connect.** The Settings card says only "Accounts this workspace can reply
   from. Disconnecting removes its stored token."
   (`src/features/settings/components/instagram-accounts-card.tsx:136-141`). Add a short plain-language
   statement of what will be read (profile, media, insights, comments, DMs) and who in the workspace
   can see it.

### 4.10 Data deletion

**Platform Terms §3.d.i.1 [S1]:**

> "Update or delete Platform Data promptly after receiving a request from us or the User to do so and
> give Users an easily accessible and clearly marked way to ask for their Platform Data to be
> modified or deleted."

**Platform Terms §3.d.i.2.d [S1]:** delete when "a User requests their Platform Data be deleted or no
longer has an account with you."

**Platform Terms §4.b [S1]:** the privacy policy must explain "how Users may request deletion of that
data. The right to request deletion must be available to all Users who can access your App."

**Data Deletion Callback docs [S12]:** the callback must "Initiate the deletion of any data your app
has from Facebook about the user" and return `{url, confirmation_code}`; failure can result in the
callback being removed or the app disabled.

**Product evidence (current working tree):**

- Route and status endpoint: `creator-dashboard/worker/routes/meta.ts:278-345`.
- Matching: `worker/routes/meta.ts:151-169` calls `findInstagramAccountsByMetaUserId`; the store
  matches `meta_user_id` first, then `ig_user_id`
  (`worker/platform/db/postgres/instagram-store.ts:235-253`). Grants created before migration `0004`
  fall back to a bounded `debug_token` scan (`worker/routes/meta.ts:110-149`).
- Deletion: `worker/routes/meta.ts:171-204` deletes the residual workspace tables, purges the Valkey
  insights cache, then deletes the matching `instagram_accounts` rows.
- Residual cleanup: `worker/platform/db/postgres/instagram-store.ts:401-440` removes
  `instagram_webhook_events`, `auto_reply_postback_deliveries`, and `operational_events`.
- Cascade: deleting an `instagram_accounts` row cascades campaigns, tracked links, link clicks, DM
  logs and follower snapshots through the FKs in `db/schema.ts:288-290`, `:377-385`, `:412-423`,
  `:551-559`.
- Audit record: `meta_deletion_requests` stores only a code hash and an HMAC of the Meta user id
  (`db/schema.ts:236-251`); the status page reads it through `handleDeletionStatus`
  (`worker/routes/meta.ts:250-276`).
- User-facing page: `creator-dashboard/src/features/workspace/data-deletion-page.tsx:1-315` now
  documents the three deletion routes and the status states (`completed`, `no_match`, `failed`).

**Findings:**

1. [P1] **The end-to-end callback is still unproven.** The unit tests exercise the route, but no
   captured `signed_request` from Meta has been replayed, and no test asserts that a Unified
   app-scoped id reaches the right row through the real callback. The code path is now plausible; the
   runtime fact is **UNVERIFIED**. Record one real (or synthetic HMAC-valid) Unified deletion and one
   Instagram Login deletion, then keep the status codes and row counts as evidence.
2. [P1] **Residual cleanup is workspace-wide, not account-wide.** `deleteMetaData` collects every
   workspace id that owns a matched account and calls `deleteResidualMetaDataForWorkspace`
   (`meta.ts:178-190`), which deletes webhook events, postback deliveries and operational events for
   the **whole workspace** (`instagram-store.ts:401-422`). If a workspace has two connected accounts
   and one person requests deletion, the other account's residual rows are deleted too. That is
   over-deletion, not under-deletion, but it is still processing without a request. Scope the
   residual delete to the matched account ids, or document why workspace-level cleanup is the
   intended unit.
3. [P1] **Downstream stores are not addressed.** Appwrite Storage, queue payloads and any report
   exports are not touched by the callback. The privacy policy lists Appwrite as an object-storage
   subprocessor (`src/app/privacy-policy/_components/captured-body.tsx:190-195`). If any stored blob
   or queued job contains Platform Data, it must be deleted or invalidated. This is UNVERIFIED; do
   not claim "all data" until it is checked.
4. [P2] **Legacy Unified scan is bounded.** Only 200 accounts and one page are scanned
   (`worker/routes/meta.ts:24-27`, `:110-149`). If the legacy population is larger, some pre-`0004`
   grants will not match. Either migrate all legacy rows once, or raise the bound with a measured
   cost.
5. [P2] **Deauthorize is a token/derived-data wipe, not deletion.** `deauthorizeMetaData` clears the
   token and residual rows but keeps the account row (`meta.ts:207-235`). That is the right semantics
   for a deauthorization event; keep the page and docs explicit that a deauthorize is not the same as
   a deletion request.

**Remediation direction:** keep the current `meta_user_id` write and cascade design, but add a real
signed-request integration test, scope residual cleanup to the matched account, audit Appwrite/queue
storage for Platform Data, and capture the status page for both `completed` and `no_match` in the
review evidence pack.

### 4.11 Token handling

**Platform Terms §6.a.iv [S1]:**

> "You must protect and not transfer, share, or solicit Meta user IDs, access tokens, or app secrets,
> but you may share with a Service Provider who helps you build, run, or operate your App."

**Unified Login authentication doc [S17]:** keep tokens on the server; don't put them in client code,
logs, URLs, or analytics; store with the client business ID, Instagram account IDs, and `config_id`;
use a variable-length column because token length changes.

**Product evidence:** AES-256-GCM with a versioned `v1.<iv>.<ciphertext>` envelope; tokens decrypted
only in the Worker; never returned to the browser or logged
(`docs/INSTAGRAM_AUTH.md:219-228`). Token cache is not on the insights path
(`docs/INSTAGRAM_AUTH.md:267-270`).

**Gaps:**

- [P1] Unified tokens cannot be refreshed (`docs/INSTAGRAM_AUTH.md:226-228`). The product relies on
  reconnect when the token expires. That is allowed, but the UX must make reconnect obvious; a
  silent 409 is a review-quality issue.
- [P2] The product does not store `config_id` or `client_business_id` on the account row, despite
  Meta recommending both for token management. [S17] Add them for rotation/debuggability.
- [P2] No key-rotation procedure for `INSTAGRAM_TOKEN_KEY` is documented. Add one before scale.

### 4.12 Webhook use

**Instagram webhook setup [S29]:** HTTPS endpoint, verify `hub.verify_token`, validate
`X-Hub-Signature-256` over the raw payload, return `200 OK`, retry for up to 36 hours, and dedupe
notifications. The app must be published/Live for notifications; production requires business
verification. Field availability is permission-gated: `comments` requires
`instagram_manage_comments`; `messages`, `messaging_postbacks`, and `messaging_seen` require
`instagram_manage_messages`. [S27][S28]

**Product evidence:** signature verification with timing-safe compare over both app secrets
(`worker/instagram/webhook.ts:76-101`); GET handshake and POST handling with 200/401/500
(`worker/routes/webhooks.ts:397-508`); event dedupe via `instagram_webhook_events.event_key`
(`db/schema.ts:468-494`); raw payload nulled after 24 hours and event rows deleted after 7 days
(`worker/platform/db/postgres/retention.ts:32-43`).

**Gaps:**

- [P2] The route accepts either app secret. That is pragmatic for dual-mode, but once the product
  picks one path, verify only that path's secret to reduce ambiguity.
- [P2] The subscription is per-account, but Meta sends every field selected at app level; the docs
  note "You cannot select fields for each app user account." [S29] The product's account-level
  `webhook_subscribed` flag is therefore not a field-level control. Document that.

### 4.13 Rate limits

**Instagram Platform overview [S8]:** non-messaging calls are limited by
`4800 * Number of Impressions` per rolling 24 hours; Conversations API 2 calls/second/account;
private replies 750/hour/account for post/reel comments; Send API 100/second for text.

**Product evidence:** delivery limiter uses 750 private replies/hour
(`worker/delivery/rate-limit.ts:24-36`); pacing via `COMMENT_DM_MAX_PER_HOUR`; 429/backoff handling in
the delivery engine. Insights are cached for 30 minutes (`docs/INSTAGRAM_AUTH.md:267-270`) and a
90-day read fans out to three windows.

**Gaps:**

- [P2] No app-level budget for the `4800 * impressions` formula. A viral creator can have a very high
  budget, but a low-impression account has a low one; the product should surface Meta's
  `X-App-Usage`/`X-Business-Use-Case-Usage` headers and back off rather than retrying blindly.
- [P2] Rate-limit behavior is not part of the reviewer script. Add a line in the test instructions:
  "If the app is throttled, wait and retry; the UI shows a retry state."

### 4.14 Public content

**Developer Policies §6.1 [S2]:** comply with owners' restrictions on Instagram photos/videos.
**§6.2 [S2]:** don't use the platform to simply display, import, backup, or manage relationships
without prior permission.

**Product evidence:** the product reads only the connected professional account's own media,
comments, messages, and insights. It does not use hashtag search, Business Discovery, or public
content access. Public reports are aggregate-only (`worker/routes/public.ts:20-26`).

**Gap:** [P2] Comment webhooks require the account to be public; private accounts do not receive
comment/mention notifications. [S29] The product should warn the creator at connect time if the
account is private, instead of silently producing no comment automations.

### 4.15 Privacy policy and terms as Tech Provider contracts

**Platform Terms §5.b.ii.4.a [S1]:** a Tech Provider may share Platform Data with its Client only if
it "first contractually prohibit[s] such Client from Processing Platform Data in a way that would
violate these Terms."

**Platform Terms §5.b.ii.7 [S1]:** notify the Client of Meta communications about a User's data
request.

**Product evidence (current working tree):**

- A Terms of Service page now exists at `src/app/terms/page.tsx`; the route is `/terms`
  (`src/content/routes.ts:417-422`).
- The terms say "By creating an account or using the Service, you agree to these terms"
  (`terms/page.tsx:30-38`), require authority to bind a business (`:40-44`), prohibit scraping and
  reselling Meta data (`:70-90`), require compliance with the Meta Platform Terms and Developer
  Policies (`:94-97`), and describe the Instagram authorization and revocation (`:99-113`).
- The rewritten privacy policy states that Meta platform data is used only for the creator's own
  connected account and invited collaborators, and that it is not sold, used for advertising/ad
  targeting, scraped, or used to train AI models
  (`src/app/privacy-policy/_components/captured-body.tsx:611-616`).
- Sign-in shows a Terms link (`src/features/auth/components/sign-in-layout.tsx:33-35`); there is no
  separate checkbox that records acceptance (`src/features/auth/sign-in-page.tsx:13-60`).

**Findings:**

1. [P1] **The contract text exists but acceptance is browsewrap.** The "by using the Service you
   agree" formula can form a contract, but it produces no acceptance record. For §5.b.ii.4.a evidence,
   add a clickwrap at workspace creation or first Instagram connect, store user id, workspace id,
   terms version, and timestamp. This is an evidence/contract-enforcement gap, not a missing page.
2. [P1] **The terms do not use the Tech Provider/Client framing explicitly.** They say the creator
   authorizes Kaplun and Kaplun uses the data only to provide the Service, which is functionally
   close to §5.b.ii.1. Add one sentence: "Kaplun acts as a Tech Provider on behalf of the workspace
   owner (the Client) and processes Meta platform data only at the Client's direction." This makes the
   mapping unambiguous for a reviewer or auditor.
3. [P1] **The terms' acceptable-use list omits ad targeting and AI training.** The privacy policy
   covers both, but the contract should too. Add "use Meta data for advertising, retargeting, building
   user profiles, or training models" to the prohibited list.
4. [P2] **The §5.b.ii.7 notification process is not implemented.** There is no workflow to tell a
   Client when Meta contacts Kaplun about that Client's data request. Add an operational runbook and a
   contact path.
5. [P2] **The Terms of Service URL in the App Dashboard is still UNVERIFIED.** The page exists, but
   the dashboard field must be set to `https://kaplun.tech/terms` before Live. If it is not set, this
   becomes P0 because the field is required to switch to Live [S11].

**Remediation:** keep the current terms/privacy text, add clickwrap acceptance and the three missing
contract sentences, set the dashboard URLs, and have counsel review the combined terms + privacy +
DPA set. Do not describe the current browsewrap as sufficient evidence until the acceptance record
exists.

### 4.16 Security and incident response

**Platform Terms §6.a [S1]:** safeguards meeting or exceeding industry standards; an easily accessible
way to report vulnerabilities; prompt remediation.
**§6.b [S1]:** report unauthorized Processing or incidents via Meta's incident form as soon as
practicable.

**Product evidence:** AES-GCM token custody, HttpOnly `__Host-` session cookie, CSRF origin checks,
webhook HMAC, tenant-scoped queries (`docs/INSTAGRAM_AUTH.md:380-394`).

**Gaps:** [P2] No public security contact, vulnerability disclosure policy, or incident runbook in the
repo. Add `security@kaplun.tech` (or a `/security` page) and a one-page incident procedure with Meta's
form URL. This is also a Data Use Checkup question.

### 4.17 Retention

**Platform Terms §3.d.i.2.a [S1]:** delete Platform Data when retention is no longer necessary for a
legitimate business purpose consistent with the terms.

**Product evidence:** `worker/platform/db/postgres/retention.ts:32-70` implements: raw webhook payloads
nulled after 24h; webhook events deleted after 7d; DM logs 30d; link clicks 90d; operational events
14d; expired sessions; follower snapshots 1y. The rewritten privacy policy now publishes the same
periods in a table and says the clock starts when the data is written and a deletion request shortens
it (`src/app/privacy-policy/_components/captured-body.tsx:130-170`, `:748-760`). Account deletion
cascades campaigns, logs, clicks and snapshots and purges the residual tables (§4.10).

**Gaps:**

- [P2] Campaign and analytics rows have no time-based expiry; the privacy table says "until the
  workspace is deleted." That is a stated retention rule, but it should be reviewed against a
  legitimate-business-purpose test and the Client contract. If a campaign contains comment text or
  message text, consider a shorter content-retention rule.
- [P2] The sweep is a cron; if it fails, data persists. Add an alert on missed sweeps and record the
  last successful run.
- [P2] Retention starts from `created_at`, not from account disconnection. That is now disclosed and
  defensible because disconnection deletes the account-derived rows; keep the two paths tested
  together.

### 4.18 Annual Data Use Checkup and ongoing review

### 4.18 Annual Data Use Checkup and ongoing review

**Data handling questions [S13]:** required for Advanced Access; annual Data Use Checkup required for
apps published live with a use case or advanced permissions.
**Ongoing reviews [S31]:** Meta periodically reviews apps; it will ask for testing instructions;
privacy policy must be publicly accessible; failure to respond can deactivate the app.

**Product evidence:** none. No owner, calendar, or evidence pack.

**Gap:** [P1] Assign an owner and a recurring calendar entry. Keep the reviewer test account, test
instructions, privacy policy URL, and screencasts current; the same instructions are reused for DUC
and ongoing review. [S31]

---

## 5. Common rejection reasons for this app category

The reasons below are Meta's documented common mistakes [S6][S7], applied to this product.

| #   | Rejection reason                                                               | Why it applies here                                                                                                                                                                                                                                     | Evidence / remediation                                                                                                                                                                                          |
| --- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **App inaccessible / reviewer cannot log in**                                  | Sign-in is email OTP only; there is no reviewer account or shared inbox. Meta says if it cannot access the app, "your entire submission will be rejected." [S6]                                                                                         | Create a dedicated review workspace with a real email inbox the reviewer can access; put credentials and the OTP retrieval steps in the App Verification instructions. Do not use a personal Meta account. [S5] |
| 2   | **Facebook Login not located**                                                 | Unified Login uses the Facebook dialog, but the UI button says "Connect Instagram" (`instagram-accounts-card.tsx:145-157`). Meta reviewers look for Facebook Login and reject if they cannot find it. [S6]                                              | Add an unambiguous "Continue with Facebook" / Facebook Login for Business button before the dialog, or record the exact click path and label it in the screencast.                                              |
| 3   | **Missing screencast for a permission**                                        | No screencasts exist; README says the review package is pending (`README.md:47`). "Any requested permission or feature missing a screen recording will not be approved." [S5]                                                                           | Record one video per scope, each showing login → grant → the exact feature. Do not reuse one video for multiple permissions. [S5]                                                                               |
| 4   | **Permission not actually used**                                               | `business_management` has no ads feature; `instagram_business_manage_insights` has no review surface. "If you request permissions… that your app does not use… your submission will not be approved." [S9]                                              | Remove `business_management` if possible; otherwise submit it as a documented dependency. Choose Unified Login so insights uses `instagram_manage_insights`.                                                    |
| 5   | **Screencast does not match the permission's required actions**                | The comments screencast asks create/update/delete; the product only reads and replies. [S26]                                                                                                                                                            | Add hide/delete/update comment controls or narrow the claim and accept partial approval. Do not record a private reply and call it comment moderation.                                                          |
| 6   | **Privacy policy or terms is internally inconsistent**                         | The privacy policy says under-13 (`captured-body.tsx:843-846`); the terms say 18+ (`src/app/terms/page.tsx:49-52`). The terms also lacks the Tech Provider/Client framing and the ad-targeting/AI-training prohibitions that the policy states. [S1 §4] | Align the age floor, add the Tech Provider and prohibited-use sentences, and have counsel review the combined set before submitting. See R8/R9.                                                                 |
| 7   | **Terms page exists but is not proven in the dashboard or by acceptance**      | `/terms` now exists (`src/app/terms/page.tsx`), but the App Dashboard Terms URL is UNVERIFIED and sign-in has no clickwrap record (`sign-in-page.tsx:13-60`). [S11]                                                                                     | Set the dashboard URL, add clickwrap at workspace creation, and keep the acceptance record. See §4.15.                                                                                                          |
| 8   | **Business verification incomplete**                                           | Advanced Access requires it; the app cannot access data it does not own until verification. [S10]                                                                                                                                                       | Start verification early; it can take days and needs business documents. Assign an admin with Business Manager admin rights.                                                                                    |
| 9   | **App still looks under development**                                          | README lists live OAuth, real sends, Playwright, and the Meta package as pending (`README.md:47`). "If your app appears incomplete… your submission will be rejected." [S6]                                                                             | Finish the live path and remove placeholder/empty states before submitting. Seed the review workspace with real data.                                                                                           |
| 10  | **Fake account**                                                               | Creating a fake Facebook account to test is explicitly rejected. [S6]                                                                                                                                                                                   | Use a real business portfolio and a real Instagram professional account. Do not buy or borrow accounts.                                                                                                         |
| 11  | **Data deletion callback untested or over-broad**                              | The callback now matches `meta_user_id`, cascades account data and records a status, but no real signed request has been replayed; residual cleanup is workspace-wide. [S12][S1]                                                                        | Replay one Unified and one Instagram Login deletion, scope residual cleanup to the matched account, and keep the status page evidence.                                                                          |
| 12  | **App name/icon uses Meta brands**                                             | Basic Settings prohibits Facebook/Instagram names and logos in the app name/icon. [S11]                                                                                                                                                                 | "Kaplun for Creators" is fine; do not use the Instagram glyph in the 1024×1024 app icon.                                                                                                                        |
| 13  | **Requesting permissions for later**                                           | The product has no publishing/ads features; do not add them "for later." [S6]                                                                                                                                                                           | Keep the four scopes (plus the dependency) only.                                                                                                                                                                |
| 14  | **Reviewer cannot reproduce the feature because the test account has no data** | Analytics/inbox/automation screens are empty on a fresh account.                                                                                                                                                                                        | Use a review account with media, comments, and messages; or provide a seeded demo path. Document what the reviewer should see.                                                                                  |
| 15  | **Test users unsupported on Unified Login**                                    | Meta's App Review says it uses its own test accounts, but Unified Login says test users are not supported. [S5][S22]                                                                                                                                    | Provide a real Instagram professional account inside a dedicated test business portfolio, with credentials the reviewer can use. This is an [AMBIGUOUS] area; confirm with Meta support.                        |
| 16  | **Entity/provenance mismatch or impersonation**                                | The repo says "reference build… not affiliated with Kaplun Limited" (`README.md:3`); the policy/terms claim Kaplun Limited. Meta requires an authentic business and prohibits deceptive identity. [S2 §1.01-1.04]                                       | Align the app owner, business portfolio, policy controller and public claims before submitting; get counsel sign-off.                                                                                           |
| 17  | **Reviewing the old, undeployed state**                                        | The fixes are working-tree only (`07-verified-status.md`); reviewers test the live hosts. [S3][S6]                                                                                                                                                      | Deploy, migrate, backfill and re-verify the live callbacks/legal pages before submitting.                                                                                                                       |

---

## 6. Requirement → product evidence → gap register

| ID  | Requirement (source)                                                                                   | Product evidence                                                                                                                                                         | Gap / risk                                                                                                                     | Severity                      |
| --- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| R1  | One login path per app; Facebook Login or Instagram Login, not both (S9)                               | Two modes in `docs/INSTAGRAM_AUTH.md:45-51`; scopes at `worker/routes/instagram.ts:130-140`; both authorize URLs at `:454-475`                                           | Runtime switch cannot be submitted as one app. Pick Unified Login; delete or split the other branch.                           | **P0**                        |
| R2  | New apps cannot set up Instagram Login (S22)                                                           | `instagram_login` mode still present and documented                                                                                                                      | Dead/blocked path for a new app; misleading setup docs.                                                                        | **P0**                        |
| R3  | Unified Login requires a client business portfolio (S16, S19, S23)                                     | Positioning is individual creators, no company/agency (`PRODUCT_POSITIONING.md:18`, `:26-33`); no portfolio onboarding                                                   | Solo creators without a portfolio cannot connect. Add business-portfolio creation guidance to onboarding.                      | **P0**                        |
| R4  | Business app type; app type cannot change (S15, S33)                                                   | No artifact; dashboard UNVERIFIED                                                                                                                                        | If the app was created as Consumer, it cannot add Instagram; a new app is required.                                            | **P0**                        |
| R5  | App Review + Advanced Access for non-role users (S3, S9)                                               | Review package pending (`README.md:47`)                                                                                                                                  | No submission evidence.                                                                                                        | **P0**                        |
| R6  | Business Verification before Advanced Access (S10)                                                     | No evidence                                                                                                                                                              | Verification not started/evidenced; blocks all non-role access.                                                                | **P0**                        |
| R7  | Terms of Service URL required to go Live (S11)                                                         | `/terms` route and page now exist (`src/content/routes.ts:417-422`, `src/app/terms/page.tsx`)                                                                            | Page exists; dashboard URL UNVERIFIED; no clickwrap acceptance; terms needs Tech Provider/Client and prohibited-use sentences. | **P1**                        |
| R8  | Privacy Policy URL required; policy must explain data, purposes, deletion (S1 §4; S4; S11)             | Policy rewritten with Instagram/Meta data, purposes, deletion and AI sections (`src/app/privacy-policy/_components/captured-body.tsx:519-846`)                           | Content now matches the product; needs counsel review and dashboard URL confirmation.                                          | **P1**                        |
| R9  | Privacy policy must be accurate and consistent with actual processing (S1 §4.c-d)                      | Policy states no sale, no ad targeting, no scraping, no AI training (`captured-body.tsx:611-616`), and publishes retention periods (`:748-760`)                          | Age floor conflicts with terms (13 vs 18); deletion claims must be proven against the callback; counsel review outstanding.    | **P1**                        |
| R10 | Data deletion instruction URL or callback (S12)                                                        | Callback `meta.ts:278-345`; status endpoint `:250-276`; comprehensive page `data-deletion-page.tsx:1-315`                                                                | Instructions/status page now covers initiation and outcomes. Needs end-to-end proof and dashboard URL confirmation.            | **P2**                        |
| R11 | Callback must delete all app data about the user (S12; S1 §3.d)                                        | `meta.ts:171-204` purges residual rows and deletes the account; FKs cascade campaigns/logs/clicks/snapshots (`db/schema.ts:288-290`, `:377-385`, `:412-423`, `:551-559`) | Downstream Storage/queue data unverified; residual cleanup is workspace-wide, not account-scoped.                              | **P1**                        |
| R12 | Deletion must match the user Meta names (S12)                                                          | `meta_user_id` stored and indexed (`db/schema.ts:212`, `:230`); lookup `instagram-store.ts:235-253`; legacy `debug_token` fallback `meta.ts:110-149`                     | Identity matching is now correct in code; bounded legacy scan (200 accounts) and real signed-request replay remain unverified. | **P2**                        |
| R13 | App icon 1024×1024, category, app purpose, business email, display name (S4, S11)                      | No 1024×1024 product icon in `creator-dashboard/public`; no app-purpose artifact                                                                                         | Dashboard fields likely incomplete; icon is a hard Live gate.                                                                  | **P1**                        |
| R14 | Publicly accessible app + step-by-step reviewer instructions + credentials (S3, S5)                    | Email OTP sign-in (`sign-in-page.tsx:13-60`); no test account/inbox                                                                                                      | Reviewer cannot log in; "entire submission rejected" (S6).                                                                     | **P0**                        |
| R15 | Successful API call per permission within 30 days (S5)                                                 | Live OAuth/sends pending (`README.md:47`)                                                                                                                                | Request buttons stay disabled; no review submission possible.                                                                  | **P0**                        |
| R16 | Per-permission description + screencast; missing recording = not approved (S5, S7)                     | No screencasts                                                                                                                                                           | No scope can be approved.                                                                                                      | **P0**                        |
| R17 | Least-privilege permissions; no future/unused scopes (S26, S6)                                         | `business_management` requested only for account discovery (`meta.ts:684-700`), no ads feature                                                                           | Permission/feature mismatch; ads screencast impossible.                                                                        | **P1**                        |
| R18 | Instagram Login insights scope must be reviewable (S9, S24, S25, S26)                                  | `instagram_business_manage_insights` requested at `worker/routes/instagram.ts:133`                                                                                       | Not in Permissions Reference or App Review list (S9, S26); approval dead end.                                                  | **P0** (if IG Login retained) |
| R19 | Comments screencast: create, update, delete (S26)                                                      | Read + public reply only (`meta.ts:432-445`; `engine.ts:673-684`); no update/delete/hide                                                                                 | Partial approval risk.                                                                                                         | **P1**                        |
| R20 | Webhooks require Live/published + business verification; validate signature, 200, dedupe (S29)         | HMAC at `webhook.ts:76-101`; route `webhooks.ts:397-508`; dedupe `db/schema.ts:468-494`                                                                                  | Code is good; Live/verification state UNVERIFIED.                                                                              | **P1**                        |
| R21 | Tech Provider must contractually bind Client to Meta terms (S1 §5.b.ii.4.a)                            | Terms page exists (`src/app/terms/page.tsx`) and requires Meta terms compliance, but acceptance is browsewrap only (`sign-in-page.tsx:13-60`)                            | Add clickwrap, Tech Provider/Client framing and prohibited-use sentences.                                                      | **P1**                        |
| R22 | Platform Data per Client kept separate (S1 §5.b.ii.2)                                                  | Workspace-scoped stores and role gates (`INSTAGRAM_AUTH.md:3-8`, `:137-145`)                                                                                             | Architecture appears compliant; needs a tenant-isolation test artifact.                                                        | **P2**                        |
| R23 | Maintain Client list/contact info; notify Client of Meta data requests (S1 §5.b.ii.3, §5.b.ii.7)       | Workspace/member tables exist; no notification workflow                                                                                                                  | Operational obligation with no owner.                                                                                          | **P2**                        |
| R24 | Protect tokens/IDs; no transfer except Service Provider (S1 §6.a.iv; S17)                              | AES-GCM, server-only, no logs (`INSTAGRAM_AUTH.md:219-228`)                                                                                                              | Good; `config_id`/`client_business_id` not stored; key rotation undocumented.                                                  | **P2**                        |
| R25 | Delete Platform Data when no longer necessary; retention limits (S1 §3.d)                              | Sweep at `retention.ts:32-70`; policy table at `captured-body.tsx:130-170`, `:748-760`                                                                                   | Campaign/analytics rows have no time-based expiry; sweep failure alert missing.                                                | **P2**                        |
| R26 | No sale, no ad targeting/profile building, no AI training beyond purpose (S1 §3.a.iv-v-viii)           | No ads/pixel in product; no model training (`assistant.ts:1-10`); policy states all four limits and discloses Workers AI (`captured-body.tsx:581-616`)                   | Contract-level Service Provider terms for Workers AI and a terms-page restatement remain open.                                 | **P2**                        |
| R27 | Messaging opt-in/opt-out + automated disclosure (S2 §5.2; S8)                                          | Closed-window handling (`engine.ts:400`, `:1352-1356`); no STOP suppression; no automated disclosure                                                                     | Code gap; add suppression list and disclosure line.                                                                            | **P1**                        |
| R28 | Minimum age 13 / no children (S30)                                                                     | Policy says under-13 not served (`captured-body.tsx:843-846`); terms say 18+ (`src/app/terms/page.tsx:49-52`); no age gate (`sign-in-page.tsx:13-60`)                    | Inconsistent age floor; pick one and align both documents.                                                                     | **P2**                        |
| R29 | Annual Data Use Checkup + ongoing review (S13, S31)                                                    | None                                                                                                                                                                     | No owner/calendar; deactivation risk.                                                                                          | **P1**                        |
| R30 | Third-party sharing limited/contracted (S1 §3.c, §5.b)                                                 | Read-only MCP/REST keys for campaign data (`integrations-page.tsx:46-57`, `:217`)                                                                                        | No key-issuer terms; derived Platform Data leaves the app.                                                                     | **P2**                        |
| R31 | Respect Instagram rate limits (S8)                                                                     | 750/hour limiter (`rate-limit.ts:24-36`); insights cache                                                                                                                 | No app-level `4800 × impressions` budget/header handling.                                                                      | **P2**                        |
| R32 | Security safeguards + incident reporting (S1 §6)                                                       | AES-GCM, CSRF, HMAC (`INSTAGRAM_AUTH.md:380-394`)                                                                                                                        | No security contact, disclosure policy, or incident runbook.                                                                   | **P2**                        |
| R33 | Public-content restrictions (S2 §6.1-6.2)                                                              | Only own account; no hashtag/business discovery; public reports aggregate-only (`public.ts:20-26`)                                                                       | Private accounts silently get no comment webhooks; warn at connect.                                                            | **P2**                        |
| R34 | Do not submit incomplete app (S6)                                                                      | README explicitly pending (`README.md:38`, `:47`)                                                                                                                        | Submission would be rejected today.                                                                                            | **P0**                        |
| R35 | Submitting entity must be authentic; no impersonation (S2 §1.01-1.04; S11)                             | `README.md:3` says reference build, "not affiliated with Kaplun Limited"; policy/terms claim Kaplun Limited (`captured-body.tsx:290-292`, `terms/page.tsx:30-38`)        | Entity/provenance mismatch; fix ownership or the public claim before submitting.                                               | **P0**                        |
| R36 | Deploy every fix before review; reviewers test the live app (S3, S6)                                   | `07-verified-status.md` records working-tree-only fixes; live callbacks/policies are old                                                                                 | Live review would see the pre-fix state. Deploy and re-verify.                                                                 | **P0**                        |
| R37 | Keep DPA/SCC, transfer, security, incident, deletion and AI evidence for DUC/ongoing review (S13, S31) | Subprocessor table exists (`captured-body.tsx:172-214`); no consolidated evidence pack                                                                                   | Operational evidence gap; assign owner.                                                                                        | **P1**                        |

---

## Appendix A. Source register

All sources accessed **2026-12-04**. Meta docs are living documents; re-check before submitting.

| ID  | Source                                                                                                                         | URL                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| S1  | Meta Platform Terms (last updated February 3, 2026)                                                                            | https://developers.facebook.com/terms/                                                                                            |
| S2  | Meta Developer Policies                                                                                                        | https://developers.facebook.com/devpolicy/                                                                                        |
| S3  | App Review process                                                                                                             | https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review                               |
| S4  | Complete your App Review submission (app verification, permissions review, business verification, data handling, app settings) | https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review/content                       |
| S5  | App Review submission walkthrough                                                                                              | https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review/submission-guide              |
| S6  | Common App Review mistakes                                                                                                     | https://developers.facebook.com/docs/app-review/submission-guide/common-mistakes                                                  |
| S7  | Screen recordings guidance                                                                                                     | https://developers.facebook.com/docs/app-review/submission-guide/screen-recordings                                                |
| S8  | Instagram Platform overview                                                                                                    | https://developers.facebook.com/documentation/instagram-platform/overview                                                         |
| S9  | App Review for Instagram API                                                                                                   | https://developers.facebook.com/documentation/instagram-platform/app-review                                                       |
| S10 | Business Verification                                                                                                          | https://developers.facebook.com/documentation/development/release/business-verification                                           |
| S11 | Basic Settings (app icon, privacy URL, terms URL, data deletion, category, purpose)                                            | https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/basic-settings                              |
| S12 | Data Deletion Request Callback                                                                                                 | https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/data-deletion-callback                      |
| S13 | Data Handling Questions                                                                                                        | https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/data-handling-questions                  |
| S14 | App Modes                                                                                                                      | https://developers.facebook.com/documentation/development/build-and-test/app-modes                                                |
| S15 | App Types                                                                                                                      | https://developers.facebook.com/documentation/development/create-an-app/app-dashboard/app-types                                   |
| S16 | Instagram API with Unified Login                                                                                               | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login                                 |
| S17 | Unified Login: Authentication and access tokens                                                                                | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication                  |
| S18 | Unified Login: Permissions                                                                                                     | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions                     |
| S19 | Unified Login: Eligibility and troubleshooting                                                                                 | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/eligibility-and-troubleshooting |
| S20 | Instagram API with Instagram Login                                                                                             | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login                               |
| S21 | Business Login for Instagram                                                                                                   | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login                |
| S22 | Migrate to Unified Login (new apps cannot set up Instagram Login; test users unsupported)                                      | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/migration-guide               |
| S23 | Facebook Login for Business (BISU requirements; Tech Providers only)                                                           | https://developers.facebook.com/documentation/facebook-login/facebook-login-for-business                                          |
| S24 | Instagram Platform insights guide (permission pairs by login type)                                                             | https://developers.facebook.com/documentation/instagram-platform/insights                                                         |
| S25 | Instagram Account Insights reference                                                                                           | https://developers.facebook.com/documentation/instagram-platform/api-reference/instagram-user/insights                            |
| S26 | Permissions Reference for Meta Technologies APIs (allowed usage and screencast requirements)                                   | https://developers.facebook.com/documentation/development/permissions                                                             |
| S27 | Instagram Webhooks                                                                                                             | https://developers.facebook.com/documentation/instagram-platform/webhooks                                                         |
| S28 | Instagram webhook fields and permissions                                                                                       | https://developers.facebook.com/documentation/instagram-platform/webhooks/fields                                                  |
| S29 | Set up Instagram Webhooks (requirements, signature, retries, dedupe)                                                           | https://developers.facebook.com/documentation/instagram-platform/webhooks/setup                                                   |
| S30 | Instagram Terms of Use (13+, no unauthorized automated collection)                                                             | https://help.instagram.com/581066165581870                                                                                        |
| S31 | Ongoing Reviews                                                                                                                | https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/ongoing-reviews                          |
| S32 | Access Verification (retired; page says no longer required)                                                                    | https://developers.facebook.com/documentation/development/release/access-verification                                             |
| S33 | Create a Meta app for the Instagram API (Business type, use case, product setup)                                               | https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app                                          |
| S34 | Get started with Instagram API with Instagram Login                                                                            | https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started                   |

## Appendix B. Unverified items and questions for counsel

### B.1 UNVERIFIED (dashboard or runtime)

1. Actual Meta app type, app mode/Live state, and whether the app is connected to a verified business.
2. Whether the dashboard currently offers **API setup with Instagram Login** for this app (S22 vs S33).
3. The saved Facebook Login for Business configuration's exact permission list, token type, and
   redirect URI.
4. Whether the app has a 1024×1024 icon, category, App Purpose = **Clients**, Terms URL, Privacy URL,
   and Data Deletion URL saved.
5. Whether Meta has ever delivered a `signed_request` for this app, and what `user_id` value it
   carries for Unified Login.
6. Whether `instagram_business_manage_insights` appears in the dashboard's App Review request list for
   this app.
7. Whether the reviewer can complete email OTP without a Kaplun-provisioned inbox.
8. Whether any production data exists in Appwrite Storage, Valkey, or Queues that is derived from
   Instagram and therefore in scope for deletion.
9. Whether the entity that owns the Meta app, the business portfolio, the policy/terms controller and
   the `privacy@kaplun.tech` mailbox are the same legal entity. `README.md:3` currently says the
   repository is not affiliated with Kaplun Limited; the legal pages claim Kaplun Limited.

### B.2 Questions that need legal counsel, not an engineering answer

1. Does the Platform Terms §12.s "Tech Provider" definition apply to a creator analytics/inbox
   product, or only to platforms that resell access? Meta's operational gates treat it as Tech
   Provider; the legal definition is arguable.
   1a. Which legal entity owns the Meta app, the business portfolio, and the Kaplun Limited name used in
   the policy/terms? If the repository is a reference build, the policy/terms cannot claim an entity
   that does not own the app; if Kaplun Limited owns it, the "not affiliated" statement must be
   corrected. This is a threshold eligibility issue, not a wording preference.
2. What client contract language satisfies §5.b.ii.4.a (contractually prohibit the Client from
   violating the terms) in the UK/EU, and how should acceptance be recorded?
3. Is a solo creator a "business" for Business Verification purposes in the operating jurisdictions,
   and what documents are acceptable?
4. Does the Workers AI inference transfer require a separate data processing agreement or a specific
   disclosure beyond the privacy policy?
5. What is the minimum-age and parental-consent position in each market above Instagram's 13+ floor?
6. Does the public report page or the MCP/REST API constitute "sharing Platform Data" under §3.c, and
   what contractual prohibitions are required for key holders?
7. EEA/UK international transfer mechanism for Meta Platform Data and for the model provider.

### B.3 Documentation defects in Meta's own sources (do not build to them)

- The Permissions Reference describes `instagram_business_manage_comments` using
  `instagram_business_content_publish` copy. [S26]
- The App Review available-permission list and the insights guide disagree on
  `instagram_business_manage_insights`. [S9][S24][S25]
- The app-creation guide says Instagram Login is auto-added; the migration guide says new apps cannot
  set it up. [S33][S22]
- App Types says Business apps have no app modes; other docs require Live mode. [S15][S14][S18]

---

## 7. Submission checklist

Execute in order. A checked item means the named artifact exists and has been reviewed by a second
person, not that someone remembers doing it.

### A. Decide the path (before any dashboard work)

1. **Choose Unified Login as the submission path.** Record the decision and owner in the compliance
   folder. Do not submit a single app that configures both Facebook Login and Instagram Login.
2. **Decide what happens to `instagram_login` mode:** delete it, move it to a separate legacy app, or
   freeze it behind a migration flag that cannot be enabled in the review build. Record the choice.
3. **Confirm the app is a Business app and connected to the business portfolio.** If it was created
   as Consumer, create a new Business app; app type cannot be changed.
4. **Confirm the business portfolio has completed Business Verification.** Capture the verified
   status, legal entity name, and admin contact in the evidence pack.
5. **Decide the Tech Provider posture.** Confirm in writing that Kaplun acts on behalf of each creator
   (Client), keeps Client data separate, and will maintain a Client list.

### B. Legal and public surfaces

6. **Review the existing Terms of Service page** (`src/app/terms/page.tsx`). Add the explicit
   Tech Provider/Client sentence, the ad-targeting and AI-training prohibitions, and the
   deletion/termination terms. Keep the Meta terms incorporation and the creator's authority to grant
   access. Have counsel review the final text.
7. **Add clickwrap acceptance** to sign-up or workspace creation. Store the version, timestamp, user
   id, and workspace id. The current "by using the Service you agree" browsewrap is a contract but
   not an acceptance record.
8. **Review the existing privacy policy against the implementation.** It now covers Instagram data,
   purposes, retention, service providers (Layerbase/Neon, Aiven, Appwrite, Cloudflare/Workers AI,
   Nightmail), deletion, no sale, no ad targeting, no training and international transfers. Align the
   age floor with the terms and have counsel review it.
9. **Verify no stale statements remain** in the privacy policy or terms: social login, Gmail AI,
   Google-only data statements, and any retention period that does not match
   `worker/platform/db/postgres/retention.ts`.
10. **Verify the `/data-deletion` page** explains how to request deletion, what is deleted, the
    confirmation code, the status states, and the privacy/terms links. Keep it aligned with the
    callback's actual status values.
11. **Add a security contact / vulnerability disclosure page** and a one-page incident runbook with
    Meta's incident form URL.

### C. App settings and dashboard

12. **Upload a 1024×1024 app icon** that contains no Meta/Instagram/Facebook marks or wordmarks.
13. **Set App Category and App Purpose = Clients.** Confirm the display name, contact email, and
    business email are current and monitored.
14. **Set the Privacy Policy URL** to the rewritten policy.
15. **Set the Terms of Service URL** to the published terms.
16. **Set the User Data Deletion URL** to the instructions page and/or the callback URL. If using the
    callback, register `https://partners.kaplun.tech/api/meta/data-deletion`.
17. **Register the deauthorize callback** at
    `https://partners.kaplun.tech/api/meta/deauthorize`.
18. **Save the exact redirect URI** in both the Login configuration and the valid OAuth redirect URIs:
    `https://partners.kaplun.tech/auth/instagram/callback`. No trailing slash, no query, no fragment.
19. **Select the configuration** with "Use this configuration" and save again; editing the preview
    alone does not update the saved configuration.
20. **Remove every permission the product does not use.** Keep `instagram_basic`,
    `instagram_manage_messages`, `instagram_manage_comments`, `instagram_manage_insights`. Add
    `business_management` only if the assigned-account read fails without it; document it as a
    dependency.
21. **Configure the Instagram webhook** at `https://partners.kaplun.tech/api/webhooks/instagram` with
    the verify token, and subscribe `comments`, `messages`, `messaging_postbacks`, `messaging_seen`.

### D. Reviewer access and evidence

22. **Create a dedicated review workspace** with a real email inbox the reviewer can access. Record the
    email address, inbox access method, workspace URL, and role in the App Verification instructions.
23. **Create or designate a real Instagram professional test account** inside a dedicated business
    portfolio. Do not use a fake Facebook account. Do not use a personal account. Document how the
    reviewer selects the portfolio and the account.
24. **Seed the review workspace with real data:** media, comments, conversations, one paused
    auto-reply campaign, and enough analytics to render the overview. Empty states are a rejection
    risk.
25. **Make at least one successful API call per requested permission within 30 days of submission.**
    Capture the Graph response (redacted) for each scope as evidence.
26. **Record one screencast per permission**, each showing: complete login → permission grant →
    the exact feature → the resulting data. Follow Meta's 1080p, English, captions, cursor, no-audio
    guidance.
27. **Record the comments video with a real create/update/delete sequence.** If the product cannot
    update/delete, add the controls or prepare a written partial-use justification; do not fake it.
28. **Record the messages video with a second Instagram account** receiving the DM in the native
    Instagram inbox. Show the cURL/API integration helper if Meta requires it.
29. **Record the business_management dependency video** showing business portfolio → Instagram
    account assignment, and explain in the use-case text that it is a dependency of Unified Login,
    not an ads feature.
30. **Write the per-permission descriptions** in the App Review form. Do not copy/paste; answer how,
    why, what data, and what would be less useful without it.

### E. Deletion, security, and operations

31. **Prove the deletion callback end to end.** Replay one HMAC-valid Unified signed request and one
    Instagram Login signed request; assert that the grant, campaigns, logs, clicks, snapshots,
    webhook events, postback deliveries, operational events and cache entry are gone. Scope the
    residual-table delete to the matched account, not the whole workspace.
32. **Verify the Meta app-scoped user id path.** `meta_user_id` is now stored and indexed, and the
    legacy scan uses `debug_token`. Migrate or enumerate the legacy population once, then add the
    signed-request integration test that proves the match.
33. **Reconcile the deletion page with the callback.** The page now describes the three routes and
    status states; confirm every claim is true, including Appwrite/queue storage and the 24h/7d/14d
    residual windows.
34. **Add opt-out suppression** keyed by Instagram-scoped user id, checked before every automated DM.
35. **Add automated-message disclosure** to the default DM templates or require it at campaign
    creation.
36. **Keep the Workers AI disclosure and confirm the contract.** The privacy policy now discloses the
    transfer and says no training; confirm the Cloudflare/Workers AI terms limit use to providing the
    service (no training on inputs).
37. **Add the age/eligibility representation** to terms or sign-up.
38. **Publish a tenant-isolation evidence pack**: one test showing workspace A cannot read workspace
    B's account, media, conversation, campaign, or report.
39. **Assign owners and calendar dates** for the annual Data Use Checkup and ongoing review. Keep the
    reviewer account, screencasts, and instructions current.
40. **Resolve the entity/provenance mismatch.** Either the submitting entity is Kaplun Limited and the
    repository's "reference build / not affiliated" statement is removed from the submission story, or
    the policy/terms controller is changed to the actual owner. Meta requires the app, business,
    policy, and controller to be the same authentic entity. Get counsel sign-off.
41. **Deploy and re-verify.** Apply migrations 0004–0006, deploy the Worker and marketing site, run
    the backfill, and repeat the deletion, status, OTP, webhook and legal-page checks against the live
    hosts. Reviewers test the live app, not the working tree.
42. **Submit App Review only after items 1–41 are complete.** After approval, switch to
    Live/published, re-test the full flow with a non-role account, and archive the approval evidence.
