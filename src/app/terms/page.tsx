import pageData from "@/content/pages/terms.json";
import { PageShell } from "@/components/page-shell";
import { LegalHero, LegalLayout, LegalRail } from "@/components/sections/legal-shell";
import { buildPageMetadata } from "@/lib/metadata";
import { company, companyAddress, companyLegalDescription } from "@/lib/company";

export const metadata = buildPageMetadata(pageData);

export default function Page() {
  return (
    <PageShell>
      <main id="main">
        <LegalHero
          paragraphs={[
            "The terms that apply when you use Kaplun.",
            "Last updated · December 4, 2026",
          ]}
          title="Terms of Service"
        />
        <LegalLayout
          rail={
            <LegalRail
              items={[
                { id: "using-the-service", label: "Using the service" },
                { id: "acceptable-use-and-instagram", label: "Acceptable use & Instagram" },
                { id: "content-and-ai", label: "Content & AI" },
                { id: "fees-and-termination", label: "Fees & termination" },
                { id: "legal", label: "Disclaimers & liability" },
                { id: "contact-and-changes", label: "Contact & changes" },
              ]}
            />
          }
        >
          <div className="wire-legal-intro">
            <p className="body-para-lg wire-ink-soft">
              These Terms of Service govern your use of Kaplun, a creator marketing platform
              operated by {companyLegalDescription}. By creating an account or using the Service,
              you agree to these terms.
            </p>
            <p className="body-para-lg wire-ink-soft">
              If you use the Service for a business, you confirm that you have authority to bind
              that business to these terms.
            </p>
          </div>

          <section className="wire-legal-section" id="using-the-service">
            <h2 className="display-xs">Using the Service</h2>
            <div className="wire-legal-clauses">
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Who may use the Service</h3>
                <p className="body-para-md wire-ink-soft">
                  You may use the Service only if you are at least 18 years old and can enter into a
                  binding contract. You must own or operate the Instagram professional account you
                  connect, or have been invited to a workspace by someone who does.
                </p>
              </div>
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Account and workspace</h3>
                <p className="body-para-md wire-ink-soft">
                  You must provide accurate account information, keep your sign-in credentials
                  secure and are responsible for activity under your account. A workspace owner
                  controls the workspace, its members and the accounts connected to it. Tell us
                  promptly if you believe your account or workspace has been used without your
                  permission.
                </p>
              </div>
            </div>
          </section>

          <section className="wire-legal-section" id="acceptable-use-and-instagram">
            <h2 className="display-xs">Acceptable use &amp; Instagram</h2>
            <div className="wire-legal-clauses">
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Acceptable use</h3>
                <p className="body-para-md wire-ink-soft">You must not:</p>
                <ul className="wire-legal-list body-para-md wire-ink-soft">
                  <li>
                    Scrape, crawl or bulk-extract data from the Service or from Meta products,
                    except through features we provide.
                  </li>
                  <li>
                    Attempt to access the Service, another workspace or another person&apos;s
                    account without authorization, or bypass rate limits or security controls.
                  </li>
                  <li>
                    Sell, resell or redistribute Meta data obtained through the Service, except as
                    Meta&apos;s terms allow.
                  </li>
                  <li>
                    Use the Service to send spam, infringe anyone&apos;s rights or publish unlawful
                    or harmful content.
                  </li>
                </ul>
                <p className="body-para-md wire-ink-soft">
                  You must comply with the Meta Platform Terms, the Meta Developer Policies, the
                  Instagram terms and all applicable laws.
                </p>
              </div>
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Instagram connection and permissions</h3>
                <p className="body-para-md wire-ink-soft">
                  When you connect an Instagram professional account, you authorize us through
                  Meta&apos;s OAuth flow to access the account information, media, comments,
                  messages and insights covered by the permissions you approve. We use that access
                  only to provide the Service.
                </p>
                <p className="body-para-md wire-ink-soft">
                  You can revoke access in your Instagram or Meta settings, or disconnect the
                  account from the workspace. Revoking access stops new data collection and may
                  disable features that depend on it.
                </p>
                <p className="body-para-md wire-ink-soft">
                  Your relationship with Meta is governed by Meta&apos;s terms. We do not control
                  Meta, its products or its APIs, and Meta may change or withdraw access at any
                  time.
                </p>
              </div>
            </div>
          </section>

          <section className="wire-legal-section" id="content-and-ai">
            <h2 className="display-xs">Content &amp; AI</h2>
            <div className="wire-legal-clauses">
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Content ownership</h3>
                <p className="body-para-md wire-ink-soft">
                  You keep ownership of the content you upload or connect.
                </p>
                <p className="body-para-md wire-ink-soft">
                  You grant us a non-exclusive, worldwide licence to host, store, process, transmit
                  and display that content as needed to provide and improve the Service, and as
                  described in our Privacy Policy. You confirm that you have the rights needed to
                  grant this licence.
                </p>
                <p className="body-para-md wire-ink-soft">
                  We keep all rights in the Service, including its software, design and branding. We
                  may use aggregated or de-identified data to operate and improve the Service,
                  subject to Meta&apos;s terms and our Privacy Policy.
                </p>
              </div>
              <div className="wire-legal-clause">
                <h3 className="heading-sm">AI drafting is a suggestion only</h3>
                <p className="body-para-md wire-ink-soft">
                  The Service uses AI to draft captions, replies and other suggestions. Suggestions
                  can be inaccurate, incomplete or unsuitable, and they are not legal, financial or
                  other professional advice.
                </p>
                <p className="body-para-md wire-ink-soft">
                  You are responsible for reviewing and approving anything you publish, and for
                  making sure it meets Meta&apos;s rules and the law.
                </p>
              </div>
            </div>
          </section>

          <section className="wire-legal-section" id="fees-and-termination">
            <h2 className="display-xs">Fees &amp; termination</h2>
            <div className="wire-legal-clauses">
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Fees</h3>
                <p className="body-para-md wire-ink-soft">
                  The Service is currently provided without charge. We may introduce or change fees
                  in the future. If we do, we will give reasonable notice before they apply, and you
                  can stop using the Service if you do not accept them.
                </p>
              </div>
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Suspension and termination</h3>
                <p className="body-para-md wire-ink-soft">
                  We may suspend or end your access if you breach these terms, if your use creates a
                  security or legal risk, or if we are required to by law or by Meta. Where
                  practical, we will explain why.
                </p>
                <p className="body-para-md wire-ink-soft">
                  You may stop using the Service at any time and disconnect your Instagram account.
                </p>
                <p className="body-para-md wire-ink-soft">
                  When these terms end, your right to use the Service ends. Provisions that by their
                  nature should survive — including content ownership, disclaimers, limitation of
                  liability and governing law — continue to apply. We handle data as described in
                  our Privacy Policy.
                </p>
              </div>
            </div>
          </section>

          <section className="wire-legal-section" id="legal">
            <h2 className="display-xs">Disclaimers &amp; liability</h2>
            <div className="wire-legal-clauses">
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Disclaimers</h3>
                <p className="body-para-md wire-ink-soft">
                  The Service is provided “as is” and “as available”. To the extent permitted by
                  law, we do not warrant that it will be uninterrupted, error-free or secure, or
                  that it will produce a particular result.
                </p>
                <p className="body-para-md wire-ink-soft">
                  We do not control Instagram, Meta or other third-party services, and we are not
                  responsible for their availability, content or actions.
                </p>
                <p className="body-para-md wire-ink-soft">
                  Nothing in these terms excludes or limits liability that cannot lawfully be
                  excluded or limited.
                </p>
              </div>
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Limitation of liability</h3>
                <p className="body-para-md wire-ink-soft">
                  To the maximum extent permitted by law, we are not liable for indirect,
                  incidental, special or consequential losses, or for lost profits, revenue, data or
                  goodwill, arising from your use of the Service.
                </p>
                <p className="body-para-md wire-ink-soft">
                  Our total liability for all claims relating to the Service is limited to the
                  amount you paid us for the Service in the twelve months before the claim. Where
                  you have not paid us for the Service, this limitation applies to the fullest
                  extent permitted by law.
                </p>
                <p className="body-para-md wire-ink-soft">
                  If you are a consumer, you keep any mandatory rights you have under the law of
                  your country of residence.
                </p>
              </div>
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Governing law</h3>
                <p className="body-para-md wire-ink-soft">
                  These terms are governed by the laws of India. The courts of Gujarat, India have
                  jurisdiction over disputes relating to these terms or the Service, subject to any
                  mandatory rights you have as a consumer in your country of residence.
                </p>
              </div>
            </div>
          </section>

          <section className="wire-legal-section" id="contact-and-changes">
            <h2 className="display-xs">Contact &amp; changes</h2>
            <div className="wire-legal-clauses">
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Contact us</h3>
                <p className="body-para-md wire-ink-soft">
                  Questions about these terms: email{" "}
                  <a className="wire-contact-link" href="mailto:hello@kaplun.tech">
                    hello@kaplun.tech
                  </a>
                  .
                </p>
                <p className="body-para-md wire-ink-soft">
                  Questions about privacy or your data: email{" "}
                  <a className="wire-contact-link" href="mailto:privacy@kaplun.tech">
                    privacy@kaplun.tech
                  </a>
                  .
                </p>
                <p className="body-para-md wire-ink-soft">
                  You can also write to {company.legalName}, {companyAddress}, email{" "}
                  <a className="wire-contact-link" href={`mailto:${company.email}`}>
                    {company.email}
                  </a>{" "}
                  or call{" "}
                  <a className="wire-contact-link" href={`tel:${company.phoneE164}`}>
                    {company.phone}
                  </a>
                  . Our Udyam registration number is {company.udyam}.
                </p>
              </div>
              <div className="wire-legal-clause">
                <h3 className="heading-sm">Changes to these terms</h3>
                <p className="body-para-md wire-ink-soft">
                  We may update these terms from time to time. We will publish the new version on
                  this page with a new “Last updated” date and will give reasonable notice of
                  material changes. Continuing to use the Service after the changes take effect
                  means you accept the updated terms.
                </p>
              </div>
            </div>
          </section>
        </LegalLayout>
      </main>
    </PageShell>
  );
}
