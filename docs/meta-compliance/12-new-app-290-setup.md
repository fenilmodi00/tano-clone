# 12 — New app 2903897919995090 setup

**App:** `2903897919995090` (`Kaplun Creator`) · **Business:** `1875932950068650` (`Kaplun`, verified)
**Use case:** `INSTAGRAM_BUSINESS`

## 1. Already done via MCP

| Item                  | State                                                           |
| --------------------- | --------------------------------------------------------------- |
| App created           | `2903897919995090`                                              |
| Business link         | `1875932950068650`, `CONFIRMED`                                 |
| Business verification | **`business_verification_passes:true`**                         |
| Use case              | `INSTAGRAM_BUSINESS` only                                       |
| Webhook               | `comments`, `messages`, `messaging_postbacks`, `messaging_seen` |
| Webhook callback      | `https://partners.kaplun.tech/api/webhooks/instagram`           |
| Compliance            | `compliant`, no open violations                                 |

## 2. Manual App Dashboard — Basic Settings

| Field                | Value                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| App name             | `Kaplun` (rename from `Kaplun Creator`; if the old app blocks the name, keep `Kaplun Creator` until the old app is deleted) |
| Contact email        | `fenilmodi4820@gmail.com` (verify if a button appears)                                                                      |
| Privacy Policy URL   | `https://kaplun.tech/privacy-policy`                                                                                        |
| Terms of Service URL | `https://kaplun.tech/terms`                                                                                                 |
| Data deletion URL    | `https://kaplun.tech/privacy-policy#delete-your-data`                                                                       |
| App domains          | `kaplun.tech`, `partners.kaplun.tech`                                                                                       |
| Category             | `Business`                                                                                                                  |
| App icon             | `/home/boxd/tano-clone/public/icon-1024.png` (1024×1024)                                                                    |
| Namespace            | `kaplun` if available; otherwise leave null                                                                                 |

## 3. Manual — Advanced Settings

| Field                       | Value                                                  |
| --------------------------- | ------------------------------------------------------ |
| Valid OAuth Redirect URIs   | `https://partners.kaplun.tech/auth/instagram/callback` |
| Authorization callback URL  | `https://partners.kaplun.tech/auth/instagram/callback` |
| Deauthorize callback URL    | `https://partners.kaplun.tech/api/meta/deauthorize`    |
| `update_notification_email` | optional                                               |
| 2FA                         | recommended for the admin account; not a review gate   |

## 4. Manual — Data Protection Officer

| Field   | Value                 |
| ------- | --------------------- |
| Name    | Fenil Modi            |
| Email   | `privacy@kaplun.tech` |
| Street  | 36, N.R. Park         |
| City    | Deesa                 |
| State   | Gujarat               |
| ZIP     | 385535                |
| Country | India                 |

## 5. Manual — Login configuration

On the use case page:

`https://developers.facebook.com/apps/2903897919995090/use_cases/customize/?use_case_enum=INSTAGRAM_BUSINESS&selected_tab=Unified-Login-API-Setup&product_route=instagram-business&business_id=1875932950068650`

Create one configuration:

| Field           | Select                                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login variation | General                                                                                                                                                                     |
| Access token    | System-user access token (SUAT)                                                                                                                                             |
| Expiration      | Never                                                                                                                                                                       |
| Business assets | Instagram account (required); Ad account empty                                                                                                                              |
| Redirect URL    | `https://partners.kaplun.tech/auth/instagram/callback`                                                                                                                      |
| Permissions     | `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`, `instagram_manage_insights`, `business_management`, `pages_show_list`, `pages_read_engagement` |

Do not select content publishing, ads, events, catalog, branded content, shopping, marketplace,
`instagram_business_*`, or Instagram-Login permissions.

Save, copy the **Configuration ID**, and send it here with the new **App Secret**. Until then the
Worker stays on the old app.

## 6. After the configuration exists

1. Set Worker and local env:
   - `META_APP_ID=2903897919995090`
   - `META_APP_SECRET=<new app secret>`
   - `INSTAGRAM_APP_ID=2903897919995090`
   - `INSTAGRAM_APP_SECRET=<new app secret>`
   - `INSTAGRAM_CONFIG_ID=<new configuration id>`
   - `INSTAGRAM_AUTH_MODE=unified`
2. Re-test the OAuth dialog and a real Instagram login.
3. Add the seven permissions to App Review. MCP can try `add_to_app_review`; if it still returns
   `business_use_model`, add them in **App Review → Requests → Edit**.
4. Complete Data Use Checkup, screencast, and one API call per permission with a real Instagram
   professional account.
5. Keep the old app `1003932205644285` until the new login is verified end to end.

## 7. Known Meta state

- App Review `can_submit:false` currently says a previous submission is under review; there is no
  submission history for this app. Recheck after the Login configuration is saved.
- `requested_privileges` currently contains only `public_profile`; the seven permissions cannot be
  added until Standard Access is set up by the Login configuration.
- API precheck is 0 for every permission.
