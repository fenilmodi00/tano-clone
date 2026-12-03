import type { Metadata } from "next";
import type { Page } from "@/content/types";
import { site } from "./site";

type PageMetadataInput = Pick<Page, "route" | "meta">;

/**
 * Search Console and Bing Webmaster verification tags, emitted only for the
 * tokens that are configured. Set both in the deployment environment before
 * verifying the domain; an unset token renders no meta tag.
 */
function verificationMetadata(): Metadata["verification"] | undefined {
  const googleSiteVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const bingSiteVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();
  const verification: NonNullable<Metadata["verification"]> = {};

  if (googleSiteVerification) {
    verification.google = googleSiteVerification;
  }

  if (bingSiteVerification) {
    verification.other = { "msvalidate.01": bingSiteVerification };
  }

  return Object.keys(verification).length > 0 ? verification : undefined;
}

/**
 * Route metadata comes from the same JSON that feeds the page content, so the
 * title/description cannot drift between `page.tsx` and `content/`.
 */
export function buildPageMetadata(page: PageMetadataInput): Metadata {
  const { title, description } = page.meta;
  const canonical = page.route === "/" ? "/" : page.route;
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${title} — ${site.name}`,
  };
  const verification = verificationMetadata();

  return {
    title,
    description,
    ...(verification ? { verification } : {}),
    alternates: { canonical },
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    category: "technology",
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: site.name,
      locale: site.locale,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: {
      index: site.allowIndexing,
      follow: site.allowIndexing,
      googleBot: {
        index: site.allowIndexing,
        follow: site.allowIndexing,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
  };
}
