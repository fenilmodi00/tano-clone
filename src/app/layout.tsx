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
  // Stable, unhashed icon URLs. Google caches a site's favicon and re-fetches it
  // from the URL it already knows, so the files live in `public/` and are named
  // here: the `app/` file conventions emit `/favicon.ico?favicon.<build-salted
  // hash>.ico`, which changes on every deploy and leaves the search result on an
  // older icon.
  icons: {
    icon: [
      {
        url: "/favicon.ico",
        sizes: "16x16 32x32 48x48 96x96 144x144 256x256",
        type: "image/x-icon",
      },
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon-180.png", sizes: "180x180", type: "image/png" }],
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
