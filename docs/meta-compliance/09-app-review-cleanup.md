# 09 — Meta App Review cleanup and submission sheet

**Date:** 2026-12-04. **Source:** live Meta DevTools MCP (`devtools_app`, `devtools_app_review`,
`devtools_app_use_cases`, `devtools_webhook_list`), app `1003932205644285`. The removal lists in §2 document the old app `1416265590556319`; the new app is already clean. Not legal advice.

## 1. What MCP confirms today

| Item                       | Value                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| App name                   | `Kaplun`                                                                                                       |
| Category                   | `BUSINESS`                                                                                                     |
| App domains                | `kaplun.tech`, `partners.kaplun.tech`                                                                          |
| Privacy policy             | `https://kaplun.tech/privacy-policy`                                                                           |
| Terms                      | `https://kaplun.tech/terms`                                                                                    |
| Data deletion instructions | `https://kaplun.tech/privacy-policy#delete-your-data`                                                          |
| Contact email              | `hello@kaplun.tech` — **not verified**                                                                         |
| Business verification      | **false**                                                                                                      |
| Configured use cases       | `INSTAGRAM_BUSINESS`, `WHATSAPP_BUSINESS_MESSAGING`                                                            |
| Instagram webhook          | one subscription, fields `comments`, `messages`, `messaging_postbacks`, `messaging_seen` — **already minimal** |
| App Review status          | `UNSUBMITTED`; requirements reports a previous submission still under review                                   |
| API precheck               | `0` calls for `instagram_basic`, `instagram_manage_comments`, `instagram_manage_insights`                      |

## 2. Remove these

MCP has **no remove action** for use cases or review privileges, and **no write action** for advanced
settings. Do these in the App Dashboard.

### 2.1 Use cases

Remove **WhatsApp Business Messaging**. Keep only **Instagram Business**.

### 2.2 App Review privileges currently in the submission

Remove exactly these eight:

`ads_management`, `ads_read`, `instagram_business_basic`,
`instagram_business_manage_messages`, `instagram_content_publish`,
`instagram_manage_events`, `whatsapp_business_management`,
`whatsapp_business_messaging`.

Keep exactly these five:

`instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`,
`instagram_manage_insights`, `public_profile`.

`business_management` is **not** in the current submission. Add it only if the Unified Login
configuration cannot list the assigned Instagram account without it; then add it as a dependency and
explain that in the review form. Do not add `pages_show_list` unless webhook delivery actually fails
without it.

### 2.3 Advanced settings — OAuth redirect URIs

Keep only:

`https://partners.kaplun.tech/auth/instagram/callback`

Remove:

`https://p5174.kaplun.tech/auth/instagram/callback`,
`https://p5174.kaplun.tech/app/instagram`,
`https://app.kaplun.tech/`,
`https://app.kaplun.tech/auth/instagram`,
`https://app.kaplun.tech/auth/instagram/callback`.

Set:

- Authorization callback URL: `https://partners.kaplun.tech/auth/instagram/callback`
- Deauthorize callback URL: `https://partners.kaplun.tech/api/meta/deauthorize`

## 3. Fix before submitting

1. **Business verification** — verify the business portfolio that owns the app (`779235185895147`)
   as **Kaplun Pvt Limited**. The portfolio is currently named “fenil modi”; rename it and complete
   verification with company documents. This is the main blocker (`business_verification_passes:false`).
2. **Verify the contact email** — Meta sent a verification link to `hello@kaplun.tech`; it forwards
   to the Gmail inbox. Click it.
3. **Clear the stuck review draft** — requirements says a previous submission is under review while
   status is `UNSUBMITTED`. In App Review → Requests, cancel/withdraw the old request, then start a
   clean one with only the five privileges above.
4. **API precheck** — connect a real Instagram professional test account and make at least one
   successful call for `instagram_basic`, `instagram_manage_comments` and
   `instagram_manage_insights` (the counters are currently 0).
5. **Reviewer access** — provide a test Instagram professional account and a second commenter
   account. The sign-in phone is now optional, so a reviewer outside India can complete onboarding.
6. **App icon** — App Review asks for 1024×1024. Upload `public/icon-1024.png`.
7. **Namespace** — currently null; set `kaplun` if the Dashboard requires it.

## 4. Paste-ready App Review copy

### 4.1 Use case description

> Kaplun is a private workspace for an individual Instagram creator. The creator connects their own
> Instagram professional account to view account and Reel insights, read and reply to comments and
> direct messages, and run creator-owned comment-to-DM automations. The creator can invite a manager,
> editor or assistant into the same workspace. Brands, agencies, advertisers and media buyers do not
> get accounts, workspaces or a brand console. Kaplun does not publish content, create or run ads,
> scrape Instagram, sell platform data, or use platform data for ad targeting or AI training.

### 4.2 Step-by-step reviewer instructions

> 1. Open https://partners.kaplun.tech/auth/sign-in.
> 2. Enter the reviewer email address and request the six-digit code. Retrieve the code from the
>    mailbox you control and sign in. No password is used.
> 3. Complete the profile. First and last name are required; the WhatsApp number is optional.
> 4. Open Settings → Instagram accounts → Connect Instagram. Sign in with the supplied Instagram
>    professional test account and approve the requested permissions. The app does not use
>    Instagram as a login.
> 5. The dashboard opens on Overview. Show reach, views, interactions, follower growth and the
>    1/10/15/30/90-day selector.
> 6. Open Inbox. Show the conversation list, open a thread and send a reply.
> 7. Open DM Automation → New campaign. Choose the test Reel, add a keyword, write the private
>    reply and save the campaign as active.
> 8. From the second Instagram account, comment the keyword on the Reel. Show the public reply and
>    the private DM arriving in the second account's Instagram inbox.
> 9. Open DM Automation → Logs and show the delivery record.
> 10. Open Settings → Instagram accounts and show the disconnect action.

### 4.3 Permission justifications

| Permission                  | Paste this justification                                                                                                                                                              | Screencast                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `instagram_basic`           | Identify the Instagram professional account the creator connects, and show its username and avatar in Settings and the dashboard header.                                              | Consent screen → connected account shown in Settings/header.         |
| `instagram_manage_comments` | Read comments on the creator's own posts and publish the public reply the creator configured. Kaplun does not edit or delete comments; the permission is used for the reply leg only. | Campaign → comment from second account → public reply → log.         |
| `instagram_manage_messages` | Read and send direct messages in the creator's own inbox, and deliver the private reply configured in a comment-to-DM campaign.                                                       | Inbox thread + automated DM in the second account's Instagram inbox. |
| `instagram_manage_insights` | Display the creator's own account and Reel insights: reach, views, interactions, follower growth and demographics.                                                                    | Overview with metrics and the 90-day selector; Reel analytics.       |
| `public_profile`            | Required by the Instagram Business use case; used only to identify the signed-in Meta user during the connection flow.                                                                | Login/consent → account connection.                                  |

### 4.4 App Verification text

> Platform: Web only. Test URL: https://partners.kaplun.tech. Sign in with the reviewer email and
> the six-digit code sent to that mailbox. No password exists. Complete the profile (phone optional),
> then connect the supplied Instagram professional account in Settings → Instagram accounts. The
> test account has media, comments and one conversation. A second Instagram account is supplied for
> the comment-to-DM test. Detailed click path: see §4.2. The app does not create ads, publish posts,
> scrape, or sell data. Data deletion: https://kaplun.tech/privacy-policy#delete-your-data.

### 4.5 Screencast shot list

1. Sign-in screen → email OTP → profile.
2. Instagram consent screen → connected account.
3. Overview metrics and range selector.
4. Inbox → thread → reply.
5. Campaign builder → keyword and DM copy.
6. Second account comments → public reply → DM received.
7. Delivery log.
8. Settings → disconnect.
9. Deletion page/status (optional but useful).

Record in English, 1080p, with captions; one video per permission is acceptable, but a single
end-to-end video with chapters is faster to produce and review.

## 5. What MCP already changed

- Instagram webhook fields were reduced to `comments`, `messages`, `messaging_postbacks`,
  `messaging_seen`; no other subscriptions remain.
- Reviewer onboarding no longer requires a +91 phone; first and last name still complete the profile.
