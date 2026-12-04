import type { Metadata } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { ConsentBanner } from "@/components/layout/consent-banner";
import { LostPage } from "@/components/sections/lost-page";

export const metadata: Metadata = {
  title: "Page Not Found | Kaplun",
  robots: { index: false, follow: false },
};

/**
 * Unmatched URLs get the 404 sheet outside the app shell, so the source's
 * standalone light page is the first paint: no dark ground, boot mask, header
 * or footer to load first. `not-found.tsx` still covers `notFound()` calls.
 */
export default function GlobalNotFound() {
  preload("/sites/kaplun/fonts/ABCWhyte-Book.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  preload("/sites/kaplun/fonts/ABCWhyte-Medium.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html
      data-ground-tone="light"
      data-lost=""
      lang="en-IN"
      style={
        {
          "--ground-t": "0.000",
          "--ink-t": "0.000",
        } as React.CSSProperties
      }
    >
      <body>
        <div className="page-scope light-ground wire brand wire-veiled rv-scope">
          <LostPage />
          <ConsentBanner hardLinks />
        </div>
      </body>
    </html>
  );
}
