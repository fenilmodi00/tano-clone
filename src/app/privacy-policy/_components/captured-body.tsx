

import { LegalHero, LegalLayout, LegalRail } from "@/components/sections/legal-shell";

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

/* Generated from the captured Kaplun SSR markup. Edit with care: styles live in src/styles/design-system.css. */
export function CapturedBody() {
  return (
    <main id="main">
      <LegalHero
        paragraphs={[
          "How Kaplun collects, uses, shares and protects your data.",
          "Last updated · December 2, 2026",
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
              { id: "sharing-of-your-personal-data", label: "Sharing of your personal data" },
              { id: "legal-basis-for-processing", label: "Legal basis for processing" },
              { id: "google-user-data-gmail-integration", label: "Google user data & Gmail integration" },
              { id: "retention-transfers-your-rights", label: "Retention, transfers & your rights" },
              { id: "contact-us", label: "Contact us" },
            ]}
          />
        }
      >
            <div className="wire-legal-intro">
              <p className="body-para-lg wire-ink-soft">
                This Privacy Policy describes Our policies and procedures on the collection, use and
                disclosure of Your information when You use the Service and tells You about Your
                privacy rights and how the law protects You.
              </p>
              <p className="body-para-lg wire-ink-soft">
                We use Your Personal data to provide and improve the Service. By using the Service,
                You agree to the collection and use of information in accordance with this Privacy
                Policy.
              </p>
            </div>
            <section className="wire-legal-section" id="interpretation-definitions">
              <h2 className="display-xs">Interpretation &amp; definitions</h2>
              <div className="wire-legal-clauses">
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Interpretation</h3>
                  <p className="body-para-md wire-ink-soft">
                    The words of which the initial letter is capitalized have meanings defined under
                    the following conditions. The following definitions shall have the same meaning
                    regardless of whether they appear in singular or in plural.
                  </p>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Definitions</h3>
                  <p className="body-para-md wire-ink-soft">
                    For the purposes of this Privacy Policy:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>
                      Account — A unique account created for You to access our Service or parts of
                      our Service.
                    </li>
                    <li>
                      Affiliate — An entity that controls, is controlled by or is under common
                      control with a party, where "control" means ownership of 50% or more of the
                      shares, equity interest or other securities entitled to vote for election of
                      directors or other managing authority.
                    </li>
                    <li>
                      Application — Refers to Kaplun, the software program provided by the Company.
                    </li>
                    <li>Company — Kaplun Limited, 74 Margravine Gardens, London, England, W6 8RJ.</li>
                    <li>
                      Cookies — Small files placed on Your computer, mobile device or any other
                      device by a website, containing details of Your browsing history on that
                      website among its many uses.
                    </li>
                    <li>Country — United Kingdom.</li>
                    <li>
                      Device — Any device that can access the Service such as a computer, a
                      cellphone or a digital tablet.
                    </li>
                    <li>
                      Personal Data — Any information that relates to an identified or identifiable
                      individual.
                    </li>
                    <li>Service — Refers to the Application or the Website or both.</li>
                    <li>
                      Service Provider — Any natural or legal person who processes the data on
                      behalf of the Company.
                    </li>
                    <li>
                      Third-party Social Media Service — Any website or social network website
                      through which a User can log in or create an account to use the Service.
                    </li>
                    <li>
                      Usage Data — Data collected automatically, either generated by the use of the
                      Service or from the Service infrastructure itself.
                    </li>
                    <li>
                      Website — Kaplun, accessible from https://partners.kaplun.tech, including any
                      subdomains.
                    </li>
                    <li>
                      You — The individual accessing or using the Service, or the company, or other
                      legal entity on behalf of which such individual is accessing or using the
                      Service.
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
                    <li>Phone number</li>
                    <li>Address, State, Province, ZIP/Postal code, City</li>
                    <li>Usage Data</li>
                  </ul>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Usage data</h3>
                  <p className="body-para-md wire-ink-soft">
                    Usage Data is collected automatically when using the Service. It may include
                    information such as Your Device's Internet Protocol address, browser type,
                    browser version, pages visited, time and date of visits, time spent on pages,
                    unique device identifiers and other diagnostic data. When accessing the Service
                    through a mobile device, We may collect additional information including device
                    type, ID, IP address, operating system, browser type, and other diagnostic data.
                  </p>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">
                    Information from third-party social media services
                  </h3>
                  <p className="body-para-md wire-ink-soft">
                    The Company allows You to create an account and log in through:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>Facebook</li>
                    <li>Instagram</li>
                    <li>Twitter</li>
                    <li>LinkedIn</li>
                  </ul>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Tracking technologies and cookies</h3>
                  <p className="body-para-md wire-ink-soft">
                    We use Cookies and similar technologies, including pixels and web beacons, to
                    understand how the Website is used and to improve our marketing. We group them
                    as follows:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>
                      Strictly necessary: needed for the Website to work. These cannot be switched
                      off.
                    </li>
                    <li>
                      Analytics: help us understand which pages are visited and how the Website
                      performs.
                    </li>
                    <li>
                      Marketing and visitor identification: help us understand which businesses
                      visit the Website, so we can follow up with relevant information about our
                      Service.
                    </li>
                  </ul>
                  <p className="body-para-md wire-ink-soft">
                    We only set analytics and marketing Cookies once You have given consent through
                    our cookie banner. You can change or withdraw Your consent at any time through
                    the “Cookie settings” link in the footer of the Website.
                  </p>
                  <p className="body-para-md wire-ink-soft">
                    The cookies below are first-party cookies set on this site. The table lists
                    each cookie, who sets it, why, and how long it lasts. Analytics and marketing
                    cookies are optional and only run after You consent. Where your browser sends a
                    Global Privacy Control signal, marketing cookies stay off.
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
                    Vercel Analytics and Speed Insights are cookieless, first-party measurement
                    tools and only run after You give analytics consent.
                  </p>
                  <p className="body-para-md wire-ink-soft">
                    Your browser also stores a per-tab scroll position in sessionStorage
                    (app:scroll:&lt;pathname&gt;) so a reload returns You to the same place. It is
                    not a cookie and is cleared when the tab closes.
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
                    We use RB2B, a third-party service provider operated by Retention.com, to
                    understand which businesses visit the Website. When You visit, RB2B’s pixel
                    collects information such as Your IP address, browser details, the pages You
                    view and the time of Your visit.
                  </p>
                  <p className="body-para-md wire-ink-soft">
                    RB2B only runs if You have accepted marketing Cookies. For visitors located in
                    the United States, RB2B may match this information with data it holds to
                    identify Your name, business email address, job title, company and professional
                    profile. For visitors outside the United States, RB2B identifies the company You
                    work for only, and does not create a profile of You as an individual.
                  </p>
                  <p className="body-para-md wire-ink-soft">
                    We use this information to understand which businesses are interested in Kaplun
                    and to contact relevant visitors about our Service.
                  </p>
                  <p className="body-para-md wire-ink-soft">
                    You can opt out of visitor identification at any time by declining marketing
                    Cookies through the “Cookie settings” link in the footer, by visiting{" "}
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
                  <p className="body-para-md wire-ink-soft">
                    The Company may use Personal Data for:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>Service provision and maintenance</li>
                    <li>Account management</li>
                    <li>Contract performance</li>
                    <li>Communication</li>
                    <li>Marketing</li>
                    <li>Request management</li>
                    <li>Business transfers</li>
                    <li>Analysis and improvement</li>
                  </ul>
                </div>
              </div>
            </section>
            <section className="wire-legal-section" id="sharing-of-your-personal-data">
              <h2 className="display-xs">Sharing of your personal data</h2>
              <div className="wire-legal-clauses">
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Where we share it</h3>
                  <p className="body-para-md wire-ink-soft">
                    We may share or transfer Your information, including Google user data, in the
                    following situations:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>
                      With Service Providers — to monitor and analyze the use of our Service, for
                      payment processing, and to contact You.
                    </li>
                    <li>
                      With Service Providers for visitor identification — including RB2B, which
                      processes Website usage data on our behalf to identify visiting companies and,
                      in the United States only, individual business contacts.
                    </li>
                    <li>
                      For business transfers — in connection with, or during negotiations of, any
                      merger, sale of Company assets, financing, or acquisition of all or a portion
                      of Our business to another company.
                    </li>
                    <li>
                      With Affiliates — in which case we will require those affiliates to honor this
                      Privacy Policy.
                    </li>
                    <li>
                      With business partners — to offer You certain products, services or
                      promotions.
                    </li>
                    <li>
                      With other users — when You share personal information or otherwise interact
                      in the public areas with other users, such information may be viewed by all
                      users and may be publicly distributed outside.
                    </li>
                    <li>
                      With Your consent — we may disclose Your personal information for any other
                      purpose with Your consent.
                    </li>
                  </ul>
                </div>
              </div>
            </section>
            <section className="wire-legal-section" id="legal-basis-for-processing">
              <h2 className="display-xs">Legal basis for processing</h2>
              <div className="wire-legal-clauses">
                <div className="wire-legal-clause">
                  <p className="body-para-md wire-ink-soft">
                    If You are in the United Kingdom or the European Economic Area, we rely on:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>
                      Consent for analytics and marketing Cookies, and for visitor identification.
                    </li>
                    <li>
                      Contract where processing is needed to provide the Service You have signed up
                      for.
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
            <section className="wire-legal-section" id="google-user-data-gmail-integration">
              <h2 className="display-xs">Google user data &amp; Gmail integration</h2>
              <div className="wire-legal-clauses">
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Google user data disclosures</h3>
                  <p className="body-para-md wire-ink-soft">
                    Specifically regarding Google user data obtained through Google Sign-In or other
                    Google APIs:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>We do not sell, rent, or trade Google user data to third parties.</li>
                    <li>
                      We only share Google user data with third-party service providers necessary
                      for our Service functionality (such as authentication services, analytics
                      providers, and cloud hosting services).
                    </li>
                    <li>
                      We do not transfer Google user data to any party except as necessary to
                      provide or improve user-facing features that are visible to You.
                    </li>
                    <li>
                      Any sharing of Google user data is done in compliance with Google's Limited
                      Use requirements.
                    </li>
                    <li>
                      We may disclose Google user data if required by law, legal process, or
                      governmental request.
                    </li>
                  </ul>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Gmail integration and email services</h3>
                  <p className="body-para-md wire-ink-soft">
                    When You connect Your Gmail account to our Service, You authorize our AI agent
                    to access and use Your Gmail account. This includes:
                  </p>
                  <ul className="wire-legal-list body-para-md wire-ink-soft">
                    <li>
                      Full inbox access — reading, composing, sending, and managing emails on Your
                      behalf.
                    </li>
                    <li>
                      Autonomous operations — the AI agent may act independently based on Your
                      settings without requiring approval for each action.
                    </li>
                    <li>
                      Data analysis — analyzing Your email patterns, contacts, and conversations to
                      optimize performance.
                    </li>
                    <li>
                      Purpose limitation — Gmail data is used only for providing and improving our
                      Service as described in this Privacy Policy.
                    </li>
                  </ul>
                </div>
              </div>
            </section>
            <section className="wire-legal-section" id="retention-transfers-your-rights">
              <h2 className="display-xs">Retention, transfers &amp; your rights</h2>
              <div className="wire-legal-clauses">
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Retention of your personal data</h3>
                  <p className="body-para-md wire-ink-soft">
                    We retain Personal Data only as long as necessary for the purposes set out in
                    this Privacy Policy, including legal obligations, dispute resolution, and policy
                    enforcement.
                  </p>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Transfer of your personal data</h3>
                  <p className="body-para-md wire-ink-soft">
                    Your information may be transferred to and processed in computers located
                    outside your jurisdiction. Where we transfer Personal Data outside the United
                    Kingdom or European Economic Area, including to Service Providers in the United
                    States such as RB2B, we rely on appropriate safeguards such as the UK
                    International Data Transfer Addendum or the EU Standard Contractual Clauses.
                  </p>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Security of your personal data</h3>
                  <p className="body-para-md wire-ink-soft">
                    While we implement commercially acceptable protection means, no Internet
                    transmission or electronic storage method is 100% secure.
                  </p>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Children's privacy</h3>
                  <p className="body-para-md wire-ink-soft">
                    Our Service does not address anyone under 13. We do not knowingly collect
                    personal information from children under 13.
                  </p>
                </div>
                <div className="wire-legal-clause">
                  <h3 className="heading-sm">Links to other websites</h3>
                  <p className="body-para-md wire-ink-soft">
                    Our Service may link to external sites that we don't operate. We recommend
                    reviewing their privacy policies.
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
                    If You have any questions about this Privacy Policy or wish to exercise Your
                    rights, email{" "}
                    <a className="wire-contact-link" href="mailto:privacy@kaplun.tech">
                      privacy@kaplun.tech
                    </a>{" "}
                    or write to Kaplun Limited, 74 Margravine Gardens, London, England, W6 8RJ.
                  </p>
                </div>
              </div>
            </section>
      </LegalLayout>
    </main>
  );
}
