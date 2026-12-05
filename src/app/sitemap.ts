import type { MetadataRoute } from "next";
import { ROUTES } from "@/content/routes";
import { absoluteUrl, site } from "@/lib/site";

/** The partner sign-in chooser is an app surface, not a marketing page. */
const SITEMAP_EXCLUDED: Record<string, true> = { "/partners": true };

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.filter((route) => !SITEMAP_EXCLUDED[route.path]).map((route) => {
    // The homepage's head, icons and structured data changed on 2026-12-05;
    // a fresh lastmod is the only recrawl nudge available without Search
    // Console. Body-copy pages keep the content date.
    const lastModified = new Date(
      route.path === "/" ? site.markupUpdatedAt : site.contentUpdatedAt,
    );
    const isHome = route.path === "/";
    const isHub = !isHome && route.path.split("/").filter(Boolean).length === 1;
    const isAlternatives = route.path.endsWith("-alternatives");
    const isWeekly =
      isHome || route.family === "news-index" || route.path.includes("india") || isAlternatives;

    const priority =
      route.path === "/pricing"
        ? 0.9
        : route.path === "/influencer-marketing-india"
          ? 0.9
          : route.path === "/guides/influencer-marketing-india"
            ? 0.8
            : isAlternatives
              ? 0.7
              : isHome
                ? 1
                : isHub
                  ? 0.8
                  : 0.6;

    return {
      url: absoluteUrl(route.path),
      lastModified,
      changeFrequency: isWeekly ? "weekly" : "monthly",
      priority,
    };
  });
}
