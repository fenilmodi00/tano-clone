import type { MetadataRoute } from "next";
import { ROUTES } from "@/content/routes";
import { absoluteUrl, site } from "@/lib/site";

/** The partner sign-in chooser is an app surface, not a marketing page. */
const SITEMAP_EXCLUDED: Record<string, true> = { "/partners": true };

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(site.contentUpdatedAt);

  return ROUTES.filter((route) => !SITEMAP_EXCLUDED[route.path]).map((route) => {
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
