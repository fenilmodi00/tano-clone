"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useId, useRef } from "react";
import { scrollPageToTop } from "@/hooks/use-route-scroll";
import { HeroGlow } from "@/components/sections/hero-glow";
import { company, companyAddressLines } from "@/lib/company";

const COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "Pricing", href: "/pricing" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Careers", href: "/careers" },
      { label: "For Creators", href: "/for-creators" },
      { label: "News", href: "/news" },
      { label: "Log in", href: "https://partners.kaplun.tech/partner/login", external: true },
      { label: "Get started", href: "/talk-to-us" },
    ],
  },
  {
    title: "Use Cases",
    links: [
      { label: "Drive Revenue", href: "/use-cases/drive-revenue" },
      { label: "Creative Velocity", href: "/use-cases/creative-velocity" },
      { label: "Influencer Marketing India", href: "/influencer-marketing-india" },
    ],
  },
  {
    title: "Compare",
    links: [
      { label: "All comparisons", href: "/compare" },
      { label: "Agentio vs Kaplun", href: "/compare/agentio-vs-kaplun" },
      { label: "GRIN vs Kaplun", href: "/compare/grin-vs-kaplun" },
      { label: "LTK vs Kaplun", href: "/compare/ltk-vs-kaplun" },
      { label: "ShopMy vs Kaplun", href: "/compare/shopmy-vs-kaplun" },
    ],
  },
  {
    title: "Guides",
    links: [
      { label: "All guides", href: "/guides" },
      { label: "What a programme costs", href: "/guides/creator-programme-cost" },
      { label: "Agency or platform?", href: "/guides/influencer-agency-or-platform" },
      { label: "Outgrown your agency?", href: "/guides/outgrown-influencer-agency" },
      { label: "Scale without hiring", href: "/guides/scale-creator-programme-without-headcount" },
      { label: "Keep creators long term", href: "/guides/keep-creators-long-term" },
      { label: "Run creator content as ads", href: "/guides/creator-ads" },
      { label: "Price usage rights", href: "/guides/usage-rights-pricing" },
      { label: "Meta Creator Marketing Hub", href: "/guides/meta-creator-marketing-hub" },
      { label: "Trybe alternatives", href: "/guides/trybe-alternatives" },
      { label: "Influencer marketing in India", href: "/guides/influencer-marketing-india" },
      { label: "KlugKlug alternatives", href: "/guides/klugklug-alternatives" },
      { label: "Influencer.in alternatives", href: "/guides/influencer-in-alternatives" },
      { label: "Chtrbox alternatives", href: "/guides/chtrbox-alternatives" },
    ],
  },
  {
    title: "Meta Muse",
    links: [
      { label: "What Muse means for you", href: "/guides/meta-muse-creator-marketing" },
      { label: "Change your programme for Muse", href: "/guides/win-on-meta-muse-with-creators" },
      { label: "Brief creators for Muse", href: "/guides/meta-muse-creators-brief" },
      { label: "Do follower counts matter?", href: "/guides/meta-muse-nano-micro-creators" },
      { label: "Is your UGC ready for AI agents?", href: "/guides/ugc-ai-shopping-agents" },
    ],
  },
];

export function Footer({ glyphSvg }: { glyphSvg: string }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const markId = useId().replaceAll(":", "");
  const glyph = glyphSvg.replaceAll("glyph-spectrum", `glyph-spectrum-${markId}`);

  useEffect(() => {
    const footer = ref.current;
    if (!footer) return;
    const closing = document.querySelector(".hp-closing-band:last-of-type") as HTMLElement | null;
    if (!closing) return;
    const update = () => footer.style.setProperty("--closing-h", `${closing.offsetHeight}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(closing);
    return () => ro.disconnect();
  }, []);

  return (
    <footer className="wire-footer" data-ground-dark="open" data-chrome-hide="" ref={ref}>
      <div aria-hidden="true" className="wire-footer-art">
        <img
          alt=""
          className="wire-footer-photo"
          loading="lazy"
          src="/sites/kaplun/images/footer-daylight-glass.jpg"
          style={{
            position: "absolute",
            height: "100%",
            width: "100%",
            inset: 0,
            objectFit: "cover",
          }}
        />
        <div className="wire-footer-veil" />
      </div>
      <HeroGlow from="bottom" />
      <div className="wire-footer-card">
        <Link
          aria-label="Kaplun, home"
          className="wire-footer-mark"
          href="/"
          onClick={(event) => {
            if (pathname !== "/") return;
            event.preventDefault();
            scrollPageToTop("smooth");
          }}
        >
          <span
            aria-hidden="true"
            className="wire-footer-roll"
            dangerouslySetInnerHTML={{ __html: glyph }}
          />
        </Link>
        <div className="wire-footer-top">
          <p className="wire-footer-tagline heading-sm">The Creator Advertising Platform</p>
          {COLUMNS.map((column) => (
            <div className="wire-footer-column" key={column.title}>
              <p className="wire-footer-column-title body-sm">{column.title}</p>
              {column.links.map((link) =>
                "external" in link && link.external ? (
                  <a
                    className="wire-footer-link body-md"
                    href={link.href}
                    key={link.href + link.label}
                    rel="noreferrer noopener"
                    target="_blank"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    className="wire-footer-link body-md"
                    href={link.href}
                    key={link.href + link.label}
                  >
                    {link.label}
                  </Link>
                ),
              )}
            </div>
          ))}
        </div>
        <div className="wire-footer-identity">
          <p className="wire-footer-identity-line body-sm">
            {company.legalName} — {company.entityType} of {company.proprietor}
          </p>
          <address className="wire-footer-identity-line body-sm">
            {companyAddressLines.map((line, index) => (
              <Fragment key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </address>
          <p className="wire-footer-identity-line body-sm">
            <a href={`mailto:${company.email}`}>{company.email}</a>
            <span aria-hidden="true"> · </span>
            <a href={`tel:${company.phoneE164}`}>{company.phone}</a>
            <span aria-hidden="true"> · </span>Udyam: {company.udyam}
          </p>
        </div>
        <div className="wire-footer-legal">
          <p className="wire-footer-copyright body-sm">© 2026 {company.legalName}</p>
          <Link className="wire-footer-link body-md" href="/privacy-policy">
            Privacy Policy
          </Link>
          <Link className="wire-footer-link body-md" href="/terms">
            Terms
          </Link>
          <a
            className="wire-footer-link body-md"
            href="https://partners.kaplun.tech/data-deletion"
            rel="noreferrer noopener"
            target="_blank"
          >
            Data deletion
          </a>
          <button className="wire-footer-link wire-footer-button" data-consent-open type="button">
            Cookie settings
          </button>
        </div>
      </div>
      <div className="wire-footer-rule">
        <div aria-hidden="true" className="wire-spectrum-rule" data-inview="true" />
      </div>
    </footer>
  );
}
