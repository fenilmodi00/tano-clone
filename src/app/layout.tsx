import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ConsentBanner } from "@/components/layout/consent-banner";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteRuntime } from "./_runtime/site-runtime";
import { GlobalInteractions } from "./_runtime/global-interactions";
import { ConsentAnalytics } from "./_runtime/consent-analytics";
import { glyphSvg, wordSvg } from "@/components/layout/logo-svg";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/lib/site";
import { siteGraph } from "@/lib/structured-data";
import { SCROLL_KEY } from "@/lib/scroll";

const title = `${site.name} — ${site.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.description,
  applicationName: site.name,
  keywords: [
    "India influencer marketing",
    "AI influencer marketing",
    "influencer marketing platform India",
    "D2C creator marketing",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  alternates: { canonical: "/" },
  // Versioned, unhashed icon URLs. Google cached the pre-rebuild icon against
  // `/favicon.ico`; re-fetching a stable URL keeps that cached image until
  // Google's own schedule. The v2 filename gives the favicon fetcher a new
  // asset while staying unhashed across deploys. Freeze v2; bump to v3 only on
  // a logo change, and keep the old files for HTML already in caches.
  icons: {
    icon: [
      {
        url: "/brand/kaplun-icon-v2.ico",
        sizes: "16x16 32x32 48x48 96x96 144x144 256x256",
        type: "image/x-icon",
      },
      { url: "/brand/kaplun-icon-v2-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/kaplun-icon-v2-512.png", sizes: "512x512", type: "image/png" },
      // Browsers use the vector mark; Google Search does not support SVG
      // favicons, so it stays after the raster entries.
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: [{ url: "/brand/kaplun-apple-icon-v2-180.png", sizes: "180x180", type: "image/png" }],
  },
  other: {
    "geo.region": site.market,
    "geo.placename": site.areaServed,
  },
  openGraph: {
    title,
    description: site.description,
    url: "/",
    siteName: site.name,
    locale: site.locale,
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images: ["/opengraph-image"],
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: site.themeColor,
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
      lang="en-IN"
      data-ground-tone="dark"
      data-ground-ready=""
      suppressHydrationWarning
      style={
        {
          "--ground-t": "1.000",
          "--ink-t": "1.000",
        } as React.CSSProperties
      }
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var n=performance.getEntriesByType("navigation")[0];var target=0;if(n&&n.type==="reload"){history.scrollRestoration="manual";var saved=sessionStorage.getItem("${SCROLL_KEY}"+location.pathname);if(saved)target=Number(saved)||0}window.__restoreY=target;var started=Date.now();function ready(){document.documentElement.setAttribute("data-page-ready","")}function settle(){if(target>0){if(document.documentElement.scrollHeight<target+innerHeight){if(Date.now()-started<6000)return setTimeout(settle,50)}window.scrollTo(0,target);if(Date.now()-started<700)return setTimeout(settle,50)}ready()}if(target>0){if(document.readyState==="complete")settle();else addEventListener("load",settle,{once:true})}else if(document.readyState!=="loading")ready();else addEventListener("DOMContentLoaded",ready,{once:true})}catch(e){document.documentElement.setAttribute("data-page-ready","")}})()`,
          }}
        />
        <div className="wire-boot-mask" aria-hidden="true">
          <span className="wire-boot-bar" />
        </div>
        <JsonLd data={siteGraph} />
        <div className="page-scope light-ground wire brand wire-veiled rv-scope">
          <div className="wire-chrome-sentinel" aria-hidden="true" />
          <div className="wire-spectrum-rule" data-inview="true" />
          <Header glyphSvg={glyphSvg} wordSvg={wordSvg} />
          <ConsentBanner />
          <MobileNav />
          {children}
          <Footer glyphSvg={glyphSvg} />
          <GlobalInteractions />
          <SiteRuntime />
        </div>
        <ConsentAnalytics />
      </body>
    </html>
  );
}
