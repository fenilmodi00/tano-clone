
import { LegalHero, LegalLayout, LegalRail } from "@/components/sections/legal-shell";
import { company, companyAddress, companyLegalDescription } from "@/lib/company";

const COOKIE_ROWS = [
  {
    name: "kaplun_consent",
    provider: "Kaplun",
    category: "Strictly necessary",
    purpose: "Stores your cookie choices and when you made them.",
    duration: "180 days",
  },
  {
    name: "_ga",
    provider: "Google Analytics 4",
    category: "Analytics",
    purpose: "Distinguishes visitors for site measurement.",
    duration: "13 months",
  },
  {
    name: "_ga_<container-id>",
    provider: "Google Analytics 4",
    category: "Analytics",
    purpose: "Keeps GA4 session state.",
    duration: "13 months",
  },
  {
    name: "_gcl_au",
    provider: "Google Ads",
    category: "Marketing",
    purpose: "Measures ad conversions and attribution.",
    duration: "90 days",
  },
  {
    name: "_gcl_aw",
    provider: "Google Ads",
    category: "Marketing",
    purpose: "Stores the Google Ads click identifier for conversion attribution.",
    duration: "90 days",
  },
  {
    name: "_gcl_dc",
    provider: "Google Ads",
    category: "Marketing",
    purpose: "Stores the Google Display click identifier for conversion attribution.",
    duration: "90 days",
  },
  {
    name: "_fbp",
    provider: "Meta Pixel",
    category: "Marketing",
    purpose: "Identifies a browser for Meta advertising and measurement.",
    duration: "90 days",
  },
  {
    name: "_fbc",
    provider: "Meta Pixel",
    category: "Marketing",
    purpose: "Stores the Meta click ID for attribution.",
    duration: "90 days",
  },
  {
    name: "_reb2bgeo",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Location-based business identification.",
    duration: "20 days",
  },
  {
    name: "_reb2bloaded",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Prevents duplicate script runs.",
    duration: "1 second",
  },
  {
    name: "_reb2bref",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Records the referring URL for attribution.",
    duration: "15 days",
  },
  {
    name: "_reb2bsessionID",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Manages the active visit session.",
    duration: "30 minutes",
  },
  {
    name: "_reb2buid",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Recognises a returning visitor.",
    duration: "360 days",
  },
  {
    name: "_reb2bfxf",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Internal identification framework.",
    duration: "1 month",
  },
  {
    name: "_reb2btd",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Resolves visitor identity.",
    duration: "1 month",
  },
  {
    name: "_reb2bli",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Links a session to an identity record.",
    duration: "1 month",
  },
  {
    name: "_reb2bresolve",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Temporary identity-resolution buffer.",
    duration: "2 days",
  },
  {
    name: "_reb2butk",
    provider: "RB2B",
    category: "Marketing",
    purpose: "Long-term cross-session identification.",
    duration: "1 year",
  },
];

const RETENTION_ROWS = [
  {
    data: "Raw Instagram webhook payload",
    period: "24 hours",
  },
  {
    data: "Webhook event rows (event key, media ids, status)",
    period: "7 days",
  },
  {
    data: "Auto-reply DM logs (commenter id and name, comment and message text)",
    period: "30 days",
  },
  {
    data: "Tracked-link clicks (hashed recipient and IP, user agent, referrer)",
    period: "90 days",
  },
  {
    data: "Operational events (errors and diagnostics)",
    period: "14 days",
  },
  {
    data: "Follower snapshots (one count per account per day)",
    period: "1 year",
  },
  {
    data: "Opt-out suppression records (Instagram-scoped id and reason)",
    period: "While the connected account stays connected",
  },
  {
    data: "Your Instagram grant, including the encrypted access token and its expiry",
    period: "While the account stays connected",
  },
  {
    data: "Workspace data (accounts, campaigns, logs and membership)",
    period: "Until the workspace is deleted",
  },
  {
    data: "Sign-in sessions",
    period: "Until the session expires or You sign out",
  },
];

const SUBPROCESSOR_ROWS = [
  {
    provider: "Vercel",
    purpose:
      "Hosting and delivery of the Website, plus Vercel Web Analytics and Speed Insights measurement.",
    region: "As configured by the provider",
  },
  {
    provider: "Cloudflare",
    purpose:
      "Creator dashboard Workers, Queues for background jobs, Workers AI inference for Draft with AI, and Email Routing for the privacy@ and hello@ forwarding addresses.",
    region: "As configured by the provider",
  },
  {
    provider: "Layerbase / Neon",
    purpose: "Postgres database that stores workspaces, Instagram connections and logs.",
    region: "As configured by the provider",
  },
  {
    provider: "Aiven",
    purpose: "Valkey cache and rate limits for the creator dashboard.",
    region: "As configured by the provider",
  },
  {
    provider: "Appwrite",
    purpose: "Object storage for files the Service keeps on the workspace's behalf.",
    region: "As configured by the provider",
  },
  {
    provider: "Nightmail",
    purpose: "Delivery of the six-digit sign-in passcode email and the reply.kaplun.tech inbox.",
    region: "As configured by the provider",
  },
  {
    provider: "Google (Gmail)",
    purpose:
      "Mailbox that receives messages forwarded to privacy@kaplun.tech and hello@kaplun.tech.",
    region: "As configured by the provider",
  },
  {
    provider: "Meta",
    purpose:
      "Instagram API and webhooks: the connected account's profile, media, insights, comments and messages.",
    region: "As configured by the provider",
  },
  {
    provider: "RB2B (Retention.com)",
    purpose:
      "Website visitor identification, only when the integration is enabled in the build and You accept marketing Cookies.",
    region: "As configured by the provider",
  },
];

/* Generated from the captured Kaplun SSR markup. Edit with care: styles live in src/styles/design-system.css. */
export function CapturedBody() {
  return (
    <main id="main">
      <LegalHero
        paragraphs={[
          "How Kaplun collects, uses, shares and protects your data.",
          "Last updated · 4 December 2026",
        ]}
        title="Privacy policy"
      />
      <LegalLayout
        rail={
          <LegalRail
            items={[
              { id: "interpretation-definitions", label: "Interpretation & definitions" },
              {
                id: "collecting-using-your-personal-data",
                label: "Collecting & using your personal data",
              },
              {
                id: "instagram-and-meta-platform-data",
                label: "Instagram & Meta platform data",
              },
              { id: "sharing-of-your-personal-data", label: "Sharing of your personal data" },
              { id: "legal-basis-for-processing", label: "Legal basis for processing" },
              { id: "retention-transfers-your-rights", label: "Retention, transfers & your rights" },
              { id: "contact-us", label: "Contact us" },
            ]}
          />
        }
      >
        <div className="wire-legal-intro">
          <p className="body-para-lg wire-ink-soft">
            This Privacy Policy describes Our policies and procedures on the collection, use and
            disclosure of Your information when You use the Service and tells You about Your privacy
            rights and how the law protects You.
          </p>
          <p className="body-para-lg wire-ink-soft">
            We use Your Personal data to provide and improve the Service. By using the Service, You
            agree to the collection and use of information in accordance with this Privacy Policy.
          </p>
        </div>
        <section className="wire-legal-section" id="interpretation-definitions">
          <h2 className="display-xs">Interpretation &amp; definitions</h2>
          <div className="wire-legal-clauses">
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Interpretation</h3>
              <p className="body-para-md wire-ink-soft">
                The words of which the initial letter is capitalized have meanings defined under the
                following conditions. The following definitions shall have the same meaning
                regardless of whether they appear in singular or in plural.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Definitions</h3>
              <p className="body-para-md wire-ink-soft">For the purposes of this Privacy Policy:</p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>
                  Account — A unique account created for You to access our Service or parts of our
                  Service.
                </li>
                <li>
                  Affiliate — An entity that controls, is controlled by or is under common control
                  with a party, where "control" means ownership of 50% or more of the shares, equity
                  interest or other securities entitled to vote for election of directors or other
                  managing authority.
                </li>
                <li>
                  Application — Refers to Kaplun, the software program provided by the Company.
                </li>
                <li>Company — {companyLegalDescription}.</li>
                <li>
                  Cookies — Small files placed on Your computer, mobile device or any other device
                  by a website, containing details of Your browsing history on that website among
                  its many uses.
                </li>
                <li>Country — India.</li>
                <li>
                  Device — Any device that can access the Service such as a computer, a cellphone or
                  a digital tablet.
                </li>
                <li>
                  Instagram Connection — The workspace-scoped authorisation that lets the Service
                  read and act on one Instagram professional account through Meta's Instagram API.
                </li>
                <li>
                  Personal Data — Any information that relates to an identified or identifiable
                  individual.
                </li>
                <li>
                  Service — Refers to the Website together with the creator dashboard at{" "}
                  <a className="wire-contact-link" href="https://partners.kaplun.tech">
                    https://partners.kaplun.tech
                  </a>
                  .
                </li>
                <li>
                  Service Provider — Any natural or legal person who processes the data on behalf of
                  the Company.
                </li>
                <li>
                  Usage Data — Data collected automatically, either generated by the use of the
                  Service or from the Service infrastructure itself.
                </li>
                <li>
                  Website — The Kaplun marketing website, accessible from{" "}
                  <a className="wire-contact-link" href="https://kaplun.tech">
                    https://kaplun.tech
                  </a>
                  .
                </li>
                <li>
                  Workspace — The shared area in the creator dashboard where You and invited
                  collaborators connect Instagram accounts and use the Service.
                </li>
                <li>
                  You — The individual accessing or using the Service, or the company, or other
                  legal entity on behalf of which such individual is accessing or using the Service.
                </li>
              </ul>
            </div>
          </div>
        </section>
        <section className="wire-legal-section" id="collecting-using-your-personal-data">
          <h2 className="display-xs">Collecting &amp; using your personal data</h2>
          <div className="wire-legal-clauses">
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Personal data</h3>
              <p className="body-para-md wire-ink-soft">
                While using Our Service, We may ask You to provide Us with certain personally
                identifiable information that can be used to contact or identify You. This may
                include:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>Email address</li>
                <li>First name and last name</li>
                <li>Phone number, where You choose to give one</li>
                <li>Company, role and other details You enter in a form</li>
                <li>The content of messages You send Us</li>
                <li>Usage Data</li>
              </ul>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Signing in</h3>
              <p className="body-para-md wire-ink-soft">
                You sign in to the creator dashboard with a six-digit one-time passcode that We
                email to You. We do not offer sign-in with Facebook, Instagram, Twitter, LinkedIn,
                Google or any other social network, and there is no password. A passcode expires
                shortly after it is issued, and a sign-in session lasts until it expires or You sign
                out.
              </p>
              <p className="body-para-md wire-ink-soft">
                Connecting Instagram is not a login. It is a data source that a workspace owner or
                admin links to a Workspace so that the dashboard can show insights, read comments
                and messages, and run the automation the workspace configures.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Usage data</h3>
              <p className="body-para-md wire-ink-soft">
                Usage Data is collected automatically when using the Service. It may include
                information such as Your Device's Internet Protocol address, browser type, browser
                version, pages visited, time and date of visits, time spent on pages, unique device
                identifiers and other diagnostic data. When accessing the Service through a mobile
                device, We may collect additional information including device type, ID, IP address,
                operating system, browser type, and other diagnostic data.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Tracking technologies and cookies</h3>
              <p className="body-para-md wire-ink-soft">
                We use Cookies and similar technologies, including pixels and web beacons, to
                understand how the Website is used and to improve our marketing. We group them as
                follows:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>
                  Strictly necessary: needed for the Website to work. These cannot be switched off.
                </li>
                <li>
                  Analytics: help us understand which pages are visited and how the Website
                  performs.
                </li>
                <li>
                  Marketing and visitor identification: help us understand which businesses visit
                  the Website, so we can follow up with relevant information about our Service.
                </li>
              </ul>
              <p className="body-para-md wire-ink-soft">
                We only set analytics and marketing Cookies once You have given consent through our
                cookie banner. You can change or withdraw Your consent at any time through the
                “Cookie settings” link in the footer of the Website. Where Your browser sends a
                Global Privacy Control signal, marketing Cookies stay off.
              </p>
              <p className="body-para-md wire-ink-soft">
                <strong>Cookies used when the integration is enabled.</strong> The table lists each
                Cookie an integration can set, who sets it, why, and how long it lasts. In the
                current production build of the Website, the only measurement that runs is
                same-origin Vercel Web Analytics and Speed Insights, which are cookieless and load
                only after analytics consent. Google Analytics 4, Google Ads, the Meta Pixel and
                RB2B are code paths that need build-time IDs; none of them is enabled in the current
                production build, so none of their Cookies is set today. If We enable one of them,
                it will run only after the matching consent, and this table and Our banner will
                describe it.
              </p>
              <div className="wire-table-scroll hp-prose-table">
                <table className="wire-table" data-wide>
                  <thead>
                    <tr>
                      <th scope="col">Cookie</th>
                      <th scope="col">Provider</th>
                      <th scope="col">Category</th>
                      <th scope="col">Purpose</th>
                      <th scope="col">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COOKIE_ROWS.map((row) => (
                      <tr key={row.name}>
                        <th scope="row">{row.name}</th>
                        <td>{row.provider}</td>
                        <td>{row.category}</td>
                        <td>{row.purpose}</td>
                        <td>{row.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="body-para-md wire-ink-soft">
                Vercel Analytics and Speed Insights are cookieless, first-party measurement tools
                and only run after You give analytics consent. They send page and performance data
                to same-origin endpoints on the Website, not to a third-party domain.
              </p>
              <p className="body-para-md wire-ink-soft">
                Your browser also stores a per-tab scroll position in sessionStorage
                (app:scroll:&lt;pathname&gt;) so a reload returns You to the same place. It is not a
                cookie and is cleared when the tab closes.
              </p>
              <p className="body-para-md wire-ink-soft">
                You can change or withdraw Your consent at any time:{" "}
                <button className="wire-contact-link" data-consent-open type="button">
                  Cookie settings
                </button>
                .
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Website visitor identification</h3>
              <p className="body-para-md wire-ink-soft">
                If the RB2B integration is enabled in the build and You accept marketing Cookies,
                We use RB2B, a third-party service provider operated by Retention.com, to understand
                which businesses visit the Website. When You visit, RB2B’s pixel collects
                information such as Your IP address, browser details, the pages You view and the
                time of Your visit. RB2B is not enabled in the current production build.
              </p>
              <p className="body-para-md wire-ink-soft">
                For visitors located in the United States, RB2B may match this information with data
                it holds to identify Your name, business email address, job title, company and
                professional profile. For visitors outside the United States, RB2B identifies the
                company You work for only, and does not create a profile of You as an individual.
              </p>
              <p className="body-para-md wire-ink-soft">
                We use this information to understand which businesses are interested in Kaplun and
                to contact relevant visitors about our Service.
              </p>
              <p className="body-para-md wire-ink-soft">
                You can opt out of visitor identification at any time by declining marketing Cookies
                through the “Cookie settings” link in the footer, by visiting{" "}
                <a className="wire-contact-link" href="https://app.retention.com/optout/">
                  https://app.retention.com/optout/
                </a>
                , or by emailing{" "}
                <a className="wire-contact-link" href="mailto:privacy@kaplun.tech">
                  privacy@kaplun.tech
                </a>
                . Once You opt out, we will stop contacting You based on Website visits and will
                delete the data we hold about You within 30 days.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Use of your personal data</h3>
              <p className="body-para-md wire-ink-soft">The Company may use Personal Data for:</p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>Service provision and maintenance</li>
                <li>Account management and sign-in</li>
                <li>Contract performance</li>
                <li>Communication</li>
                <li>Marketing</li>
                <li>Request management</li>
                <li>Instagram insights, inbox and comment-to-DM automation for the Workspace</li>
                <li>Reports and AI-assisted campaign drafts</li>
                <li>Business transfers</li>
                <li>Analysis and improvement</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="wire-legal-section" id="instagram-and-meta-platform-data">
          <h2 className="display-xs">Instagram &amp; Meta platform data</h2>
          <div className="wire-legal-clauses">
            <div className="wire-legal-clause">
              <h3 className="heading-sm">What we collect</h3>
              <p className="body-para-md wire-ink-soft">
                When a workspace owner or admin connects an Instagram professional account, We
                receive data through Meta's Instagram API and webhooks:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>
                  The professional account id, username, name and profile image, and the account
                  type Meta reports.
                </li>
                <li>
                  The permissions (scopes) You grant, an encrypted access token and the token's
                  expiry.
                </li>
                <li>
                  Account and Reel insights, such as reach, views, accounts engaged, interactions,
                  profile link taps, likes, comments, saves and shares, and follower demographics
                  and counts.
                </li>
                <li>
                  Media and captions, including media ids, permalinks, like and comment counts and
                  media URLs.
                </li>
                <li>
                  Comments on the connected account: comment ids, commenter ids and names, and
                  comment text.
                </li>
                <li>
                  Direct message conversations and message content, including sender ids and
                  message ids.
                </li>
                <li>
                  Webhook events for comments, mentions, messages, postbacks and read receipts.
                </li>
                <li>Follower snapshots, one count per account per day.</li>
                <li>
                  Opt-out requests from commenters or DM recipients, so We can stop automated
                  messages to them.
                </li>
                <li>
                  Workspace membership, so We know which invited collaborators can see the connected
                  account.
                </li>
              </ul>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Why we use it</h3>
              <p className="body-para-md wire-ink-soft">
                We use this data only to provide the features the Workspace has switched on:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>Showing analytics and insights for the connected account.</li>
                <li>Showing the account's comments and direct messages in the dashboard inbox.</li>
                <li>
                  Comment-to-DM automation: matching a keyword in a comment and sending the reply
                  the Workspace configured.
                </li>
                <li>Building reports for the Workspace.</li>
                <li>Honouring opt-out requests and suppressing automated messages.</li>
                <li>Security, diagnostics and fixing errors.</li>
                <li>Drafting a campaign with AI, as described below.</li>
              </ul>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Draft with AI</h3>
              <p className="body-para-md wire-ink-soft">
                The creator dashboard includes Draft with AI, which turns a plain-language request
                into a paused comment-to-DM campaign. When You use it, We send Your prompt, the
                campaign settings You have entered and a short list of Your recent Reel captions
                with their dates and permalinks to Cloudflare Workers AI. No comments, direct
                messages, commenter or sender identifiers or access tokens are included in that
                request; anything You type into the assistant chat is part of Your prompt and is
                sent for that reason.
              </p>
              <p className="body-para-md wire-ink-soft">
                Cloudflare Workers AI processes the request to return draft proposals. The content
                is not used to train models, We do not keep a transcript of the request, and the
                model cannot send a message, publish a comment or open a link. The result is a
                draft only: campaigns are created paused, and nothing is sent until You review and
                activate it.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Legal basis and consent</h3>
              <p className="body-para-md wire-ink-soft">
                We process this data to perform Our contract with the Workspace that connected the
                account, and on the basis of the consent You give to Meta when You connect the
                account and approve each permission. The grant belongs to the Workspace, not to You
                personally. You can withdraw it at any time by disconnecting the account in the
                dashboard or by removing the app in Your Instagram or Facebook settings; We then
                stop reading the account.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Meta platform terms</h3>
              <p className="body-para-md wire-ink-soft">
                We use Meta platform data only for the creator's own connected account and the
                collaborators invited to that Workspace. We do not sell it, use it for advertising
                or ad targeting, scrape Meta services, or use it to train AI models. If You connect
                an account or use the Instagram features, You must also comply with Meta's terms and
                policies that apply to Your account.
              </p>
            </div>
          </div>
        </section>
        <section className="wire-legal-section" id="sharing-of-your-personal-data">
          <h2 className="display-xs">Sharing of your personal data</h2>
          <div className="wire-legal-clauses">
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Where we share it</h3>
              <p className="body-para-md wire-ink-soft">
                We may share or transfer Your information, including Instagram and Meta platform
                data, in the following situations:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>
                  With Service Providers — the companies listed below, which host and run the
                  Service on Our instructions.
                </li>
                <li>
                  With Your Workspace — owners, admins and invited collaborators can see the
                  connected account, its insights and inbox, and the automation logs, according to
                  the role You give them.
                </li>
                <li>
                  With Meta — when the Instagram API requires Us to send data or receive it through
                  a webhook in order to deliver a feature You asked for.
                </li>
                <li>
                  For business transfers — in connection with, or during negotiations of, any
                  merger, sale of Company assets, financing, or acquisition of all or a portion of
                  Our business to another company.
                </li>
                <li>
                  With Affiliates — in which case we will require those affiliates to honor this
                  Privacy Policy.
                </li>
                <li>
                  With Your consent — we may disclose Your personal information for any other
                  purpose with Your consent.
                </li>
                <li>Where the law requires it.</li>
              </ul>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Service providers</h3>
              <p className="body-para-md wire-ink-soft">
                We use the following providers to run the Service. Each one processes data only on
                Our instructions, under a data processing agreement, and only for the purpose
                listed. Regions are shown as “as configured by the provider” because We have not
                verified a fixed processing region for every service.
              </p>
              <div className="wire-table-scroll hp-prose-table">
                <table className="wire-table" data-wide>
                  <thead>
                    <tr>
                      <th scope="col">Provider</th>
                      <th scope="col">Purpose</th>
                      <th scope="col">Region</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SUBPROCESSOR_ROWS.map((row) => (
                      <tr key={row.provider}>
                        <th scope="row">{row.provider}</th>
                        <td>{row.purpose}</td>
                        <td>{row.region}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
        <section className="wire-legal-section" id="legal-basis-for-processing">
          <h2 className="display-xs">Legal basis for processing</h2>
          <div className="wire-legal-clauses">
            <div className="wire-legal-clause">
              <p className="body-para-md wire-ink-soft">
                If You are in India, we process Personal Data on the basis of Your consent and the
                legitimate uses permitted by the Digital Personal Data Protection Act, 2023.
              </p>
              <p className="body-para-md wire-ink-soft">
                If You are in the United Kingdom or the European Economic Area, we rely on:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>
                  Consent for analytics and marketing Cookies, for visitor identification, and for
                  the Meta permissions You approve when connecting an Instagram account.
                </li>
                <li>
                  Contract where processing is needed to provide the Service You have signed up for,
                  including the Instagram features of a Workspace.
                </li>
                <li>
                  Legitimate interests for business-to-business communication about our Service,
                  where those interests are not overridden by Your rights.
                </li>
                <li>Legal obligation where we must keep or disclose data by law.</li>
              </ul>
              <p className="body-para-md wire-ink-soft">
                You can withdraw consent, object to processing or ask us to access, correct or
                delete Your Personal Data at any time by emailing{" "}
                <a className="wire-contact-link" href="mailto:privacy@kaplun.tech">
                  privacy@kaplun.tech
                </a>
                . You also have the right to complain to the Information Commissioner’s Office (
                <a className="wire-contact-link" href="https://ico.org.uk">
                  ico.org.uk
                </a>
                ) or Your local data protection authority.
              </p>
            </div>
          </div>
        </section>
        <section className="wire-legal-section" id="retention-transfers-your-rights">
          <h2 className="display-xs">Retention, transfers &amp; your rights</h2>
          <div className="wire-legal-clauses">
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Retention of your personal data</h3>
              <p className="body-para-md wire-ink-soft">
                We keep Personal Data only as long as necessary for the purposes in this policy. The
                periods below run from the moment the data is written; a deletion request shortens
                them, and data is deleted earlier where the law requires it.
              </p>
              <div className="wire-table-scroll hp-prose-table">
                <table className="wire-table" data-wide>
                  <thead>
                    <tr>
                      <th scope="col">Data</th>
                      <th scope="col">Period</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RETENTION_ROWS.map((row) => (
                      <tr key={row.data}>
                        <th scope="row">{row.data}</th>
                        <td>{row.period}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="wire-legal-clause" id="delete-your-data">
              <h3 className="heading-sm">Deleting your data</h3>
              <p className="body-para-md wire-ink-soft">
                You can delete Instagram and workspace data in any of these ways:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>
                  Sign in to the creator dashboard, open Settings → Instagram accounts, and
                  disconnect the account. This deletes the connected account, its encrypted token,
                  its campaigns, tracked links, click records and comment-to-DM logs, and stops the
                  dashboard from reading the account; the permission You granted stays visible in
                  Your Instagram or Facebook settings until You remove it there.
                </li>
                <li>
                  Email{" "}
                  <a className="wire-contact-link" href="mailto:privacy@kaplun.tech">
                    privacy@kaplun.tech
                  </a>{" "}
                  to delete a Workspace. Our team removes the Workspace's connected accounts,
                  campaigns, tracked links, logs and membership. Deleting a Workspace cannot be
                  undone.
                </li>
                <li>
                  If You remove the app in Meta's settings and send the deletion request, Meta
                  forwards it to Our callback. We return a confirmation code and a link to{" "}
                  <a className="wire-contact-link" href="https://partners.kaplun.tech/data-deletion">
                    https://partners.kaplun.tech/data-deletion
                  </a>
                  ; keep the code, because the status page uses it to explain what happened to the
                  request.
                </li>
                <li>
                  If You cannot sign in, email{" "}
                  <a className="wire-contact-link" href="mailto:privacy@kaplun.tech">
                    privacy@kaplun.tech
                  </a>{" "}
                  from the address You used, or tell Us the Instagram username, and We will delete
                  the matching data.
                </li>
              </ul>
              <p className="body-para-md wire-ink-soft">
                A completed deletion removes the Instagram Connection, the encrypted token, the
                connected account's campaigns and tracked links, the tracked-link click records,
                the comment-to-DM logs and the follower snapshots. The Workspace itself remains so the
                creator can keep using the dashboard; email Us if You want the Workspace deleted
                too. A few things can remain briefly:
              </p>
              <ul className="wire-legal-list body-para-md wire-ink-soft">
                <li>
                  Webhook event rows are deleted when a verified request matches the account.
                  Rows not tied to a request expire within 7 days; the raw payload is already gone
                  after 24 hours.
                </li>
                <li>
                  Operational events are deleted when a verified request matches the account;
                  unrelated events expire within 14 days.
                </li>
                <li>
                  Encrypted backups for a limited period until they rotate and are overwritten.
                </li>
                <li>
                  Data that has been aggregated so that it cannot be linked back to You, if any.
                </li>
              </ul>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Transfer of your personal data</h3>
              <p className="body-para-md wire-ink-soft">
                Your information may be transferred to and processed in computers located outside
                your jurisdiction. We are established in India, and Our hosting and infrastructure
                providers, Meta and Our other service providers process data in other countries.
                Where we transfer Personal Data from the United Kingdom or the European Economic
                Area, including to India, we rely on appropriate safeguards such as the UK
                International Data Transfer Addendum or the EU Standard Contractual Clauses.
                Transfers of Personal Data out of India are handled as the Digital Personal Data
                Protection Act, 2023 and its rules require.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Security of your personal data</h3>
              <p className="body-para-md wire-ink-soft">
                Access tokens are encrypted before they are stored and never sent to the browser.
                While we implement commercially acceptable protection means, no Internet
                transmission or electronic storage method is 100% secure.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Children's privacy</h3>
              <p className="body-para-md wire-ink-soft">
                The creator dashboard is for users aged 18 or over. The marketing Website is not
                directed to children under 13, the minimum age for an Instagram account. We do not
                knowingly collect personal information from anyone below those ages.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Links to other websites</h3>
              <p className="body-para-md wire-ink-soft">
                Our Service may link to external sites that we don't operate. We recommend reviewing
                their privacy policies.
              </p>
            </div>
            <div className="wire-legal-clause">
              <h3 className="heading-sm">Changes to this privacy policy</h3>
              <p className="body-para-md wire-ink-soft">
                We may update this policy and will notify you of significant changes via email
                and/or website notice.
              </p>
            </div>
          </div>
        </section>
        <section className="wire-legal-section" id="contact-us">
          <h2 className="display-xs">Contact us</h2>
          <div className="wire-legal-clauses">
            <div className="wire-legal-clause">
              <p className="body-para-md wire-ink-soft">
                If You have any questions about this Privacy Policy or wish to exercise Your rights,
                email{" "}
                <a className="wire-contact-link" href="mailto:privacy@kaplun.tech">
                  privacy@kaplun.tech
                </a>{" "}
                or write to {company.legalName}, {companyAddress}. You can also reach Us at{" "}
                <a className="wire-contact-link" href={`mailto:${company.email}`}>
                  {company.email}
                </a>{" "}
                or{" "}
                <a className="wire-contact-link" href={`tel:${company.phoneE164}`}>
                  {company.phone}
                </a>
                . Our Udyam registration number is {company.udyam}.
              </p>
            </div>
          </div>
        </section>
      </LegalLayout>
    </main>
  );
}
