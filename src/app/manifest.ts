import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — ${site.tagline}`,
    short_name: site.shortName,
    description: site.description,
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: site.backgroundColor,
    theme_color: site.themeColor,
    icons: [
      {
        src: "/brand/kaplun-icon-v2-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/kaplun-icon-v2-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
