"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { readConsent, subscribeConsent, globalPrivacyControl } from "@/lib/consent";

type ConsentSnapshot = {
  analytics: boolean;
  marketing: boolean;
};

type GtagFunction = (...args: unknown[]) => void;

type FbqFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push?: FbqFunction;
  loaded?: boolean;
  version?: string;
};

type TagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: GtagFunction;
  fbq?: FbqFunction;
  _fbq?: FbqFunction;
};

const DENIED_CONSENT = {
  analytics: false,
  marketing: false,
} as const;

const GOOGLE_TAG_ORIGIN = "https://www.googletagmanager.com";
const META_PIXEL_SRC = "https://connect.facebook.net/en_US/fbevents.js";
const META_PIXEL_ORIGIN = "https://connect.facebook.net";
const GA_SCRIPT_KEY = "ga4";
const ADS_SCRIPT_KEY = "google-ads";
const META_SCRIPT_KEY = "meta-pixel";
const RB2B_SCRIPT_KEY = "rb2b";
const GOOGLE_DEFAULTS_FLAG = "__kaplunConsentDefaults";

const ANALYTICS_COOKIE_PATTERNS: readonly RegExp[] = [/^_ga$/, /^_ga_/, /^_gid$/];
const MARKETING_COOKIE_PATTERNS: readonly RegExp[] = [/^_gcl_au$/, /^_fbp$/, /^_fbc$/, /^_reb2b/];

const GOOGLE_DENIED_SIGNALS = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;

/** Structural read so a storage failure or an unexpected shape stays denied. */
function normaliseConsent(value: unknown): ConsentSnapshot {
  if (!value || typeof value !== "object") return { ...DENIED_CONSENT };
  const record = value as { analytics?: unknown; marketing?: unknown };
  return {
    analytics: record.analytics === true,
    marketing: record.marketing === true && !globalPrivacyControl(),
  };
}

function safeReadConsent(): ConsentSnapshot {
  try {
    return normaliseConsent(readConsent());
  } catch {
    return { ...DENIED_CONSENT };
  }
}

function readCommand(entry: unknown): unknown[] | null {
  if (!entry || typeof entry !== "object") return null;
  const candidate = entry as { length?: unknown };
  if (typeof candidate.length !== "number") return null;
  return Array.from(entry as ArrayLike<unknown>);
}

function hasGoogleCommand(name: string, value?: string): boolean {
  try {
    const layer = (window as TagWindow).dataLayer;
    if (!Array.isArray(layer)) return false;
    return layer.some((entry) => {
      const args = readCommand(entry);
      if (!args || args[0] !== name) return false;
      return value === undefined || args[1] === value;
    });
  } catch {
    return false;
  }
}

function googleTag(): GtagFunction | null {
  if (typeof window === "undefined") return null;
  const w = window as TagWindow;
  if (!Array.isArray(w.dataLayer)) w.dataLayer = [];
  if (typeof w.gtag !== "function") {
    w.gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args);
    };
  }
  return w.gtag;
}

/**
 * Consent Mode v2 defaults. They must reach the data layer before any Google
 * tag loads, so every enabling path funnels through here first.
 */
function ensureGoogleDefaults(): GtagFunction | null {
  const gtag = googleTag();
  if (!gtag) return null;
  try {
    const flags = window as unknown as Record<string, unknown>;
    if (flags[GOOGLE_DEFAULTS_FLAG] === true) return gtag;
    flags[GOOGLE_DEFAULTS_FLAG] = true;
    if (hasGoogleCommand("consent", "default")) return gtag;
    gtag("consent", "default", {
      ...GOOGLE_DENIED_SIGNALS,
      functionality_storage: "granted",
      security_storage: "granted",
      wait_for_update: 500,
    });
  } catch {
    /* consent defaults are best effort; never break rendering */
  }
  return gtag;
}

function hasConsentScript(key: string): boolean {
  if (typeof document === "undefined") return false;
  return document.querySelector(`script[data-consent-script="${key}"]`) !== null;
}

function addPreconnect(origin: string): void {
  if (!origin || typeof document === "undefined") return;
  for (const existing of Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="preconnect"]'),
  )) {
    if (existing.getAttribute("href") === origin) return;
  }
  const link = document.createElement("link");
  link.rel = "preconnect";
  link.href = origin;
  link.crossOrigin = "anonymous";
  link.setAttribute("data-consent-preconnect", "true");
  document.head.appendChild(link);
}

function loadConsentScript(key: string, src: string, preconnectOrigin: string): boolean {
  if (typeof document === "undefined" || hasConsentScript(key)) return false;
  try {
    addPreconnect(preconnectOrigin);
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    script.setAttribute("data-consent-script", key);
    document.head.appendChild(script);
    return true;
  } catch {
    return false;
  }
}

function enableAnalytics(): void {
  const gtag = ensureGoogleDefaults();
  gtag?.("consent", "update", { analytics_storage: "granted" });
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  if (!id) return;
  if (hasGoogleCommand("config", id)) return;

  const inserted = loadConsentScript(
    GA_SCRIPT_KEY,
    `${GOOGLE_TAG_ORIGIN}/gtag/js?id=${encodeURIComponent(id)}`,
    GOOGLE_TAG_ORIGIN,
  );
  if (inserted || !hasGoogleCommand("js")) gtag?.("js", new Date());
  gtag?.("config", id, {
    anonymize_ip: true,
    cookie_expires: 34128000,
    cookie_update: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
}

function ensureFbq(): FbqFunction | null {
  if (typeof window === "undefined") return null;
  const w = window as TagWindow;
  if (typeof w.fbq === "function") return w.fbq;

  const fbq: FbqFunction = Object.assign(
    (...args: unknown[]) => {
      if (typeof fbq.callMethod === "function") {
        fbq.callMethod(...args);
        return;
      }
      fbq.queue.push(args);
    },
    { queue: [] as unknown[][], loaded: true, version: "2.0" },
  );
  fbq.push = fbq;
  w.fbq = fbq;
  w._fbq = fbq;
  return fbq;
}

function enableMetaPixel(): void {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (!pixelId || hasConsentScript(META_SCRIPT_KEY)) return;
  const fbq = ensureFbq();
  if (!fbq) return;
  loadConsentScript(META_SCRIPT_KEY, META_PIXEL_SRC, META_PIXEL_ORIGIN);
  fbq("init", pixelId);
  fbq("consent", "grant");
  fbq("track", "PageView");
}

function enableRb2b(): void {
  const url = process.env.NEXT_PUBLIC_RB2B_SCRIPT_URL;
  if (!url || hasConsentScript(RB2B_SCRIPT_KEY)) return;
  let origin = "";
  try {
    origin = new URL(url, window.location.href).origin;
  } catch {
    origin = "";
  }
  loadConsentScript(RB2B_SCRIPT_KEY, url, origin);
}

function enableMarketing(): void {
  const gtag = ensureGoogleDefaults();
  gtag?.("consent", "update", {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });

  const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  if (adsId && !hasGoogleCommand("config", adsId)) {
    const hasLoader = hasConsentScript(GA_SCRIPT_KEY) || hasConsentScript(ADS_SCRIPT_KEY);
    if (!hasLoader) {
      loadConsentScript(
        ADS_SCRIPT_KEY,
        `${GOOGLE_TAG_ORIGIN}/gtag/js?id=${encodeURIComponent(adsId)}`,
        GOOGLE_TAG_ORIGIN,
      );
    }
    if (!hasGoogleCommand("js")) gtag?.("js", new Date());
    gtag?.("config", adsId);
  }

  enableMetaPixel();
  enableRb2b();
}

function expireTagCookies(patterns: readonly RegExp[]): void {
  if (typeof document === "undefined") return;
  let names: string[] = [];
  try {
    names = document.cookie
      .split(";")
      .map((part) => part.split("=")[0]?.trim() ?? "")
      .filter((name) => name.length > 0);
  } catch {
    return;
  }
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  for (const name of names) {
    if (!patterns.some((pattern) => pattern.test(name))) continue;
    try {
      document.cookie = `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${secure}`;
    } catch {
      /* a locked-down cookie store must not break withdrawal */
    }
  }
}

function disableAnalytics(keepMarketing: boolean): void {
  const w = window as TagWindow;
  const updates: Record<string, string> = {
    analytics_storage: "denied",
    ...(keepMarketing
      ? {}
      : {
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        }),
  };
  if (typeof w.gtag === "function") w.gtag("consent", "update", updates);
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const gaLoaded = hasConsentScript(GA_SCRIPT_KEY);
  if (id && gaLoaded) {
    try {
      (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true;
    } catch {
      /* a frozen window is still followed by the reload below */
    }
  }
  expireTagCookies(ANALYTICS_COOKIE_PATTERNS);
}

function marketingTagsLoaded(): boolean {
  if (hasConsentScript(META_SCRIPT_KEY) || hasConsentScript(RB2B_SCRIPT_KEY)) return true;
  const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  if (!adsId) return false;
  return hasGoogleCommand("config", adsId) || hasConsentScript(ADS_SCRIPT_KEY);
}

function disableMarketing(keepAnalytics: boolean): boolean {
  const w = window as TagWindow;
  const updates: Record<string, string> = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    ...(keepAnalytics ? {} : { analytics_storage: "denied" }),
  };
  if (typeof w.gtag === "function") w.gtag("consent", "update", updates);
  if (typeof w.fbq === "function") w.fbq("consent", "revoke");
  const loaded = marketingTagsLoaded();
  for (const script of Array.from(
    document.querySelectorAll(`script[data-consent-script="${RB2B_SCRIPT_KEY}"]`),
  )) {
    script.remove();
  }
  expireTagCookies(MARKETING_COOKIE_PATTERNS);
  return loaded;
}

/**
 * Client half of the consent contract. Nothing third-party mounts or loads
 * until the stored choice grants the matching category; withdrawing it
 * clears tag cookies and forces one reload so already-executed vendor code
 * cannot keep collecting.
 */
export function ConsentAnalytics() {
  const [consent, setConsent] = useState<ConsentSnapshot>({ ...DENIED_CONSENT });
  const analyticsActive = useRef(false);
  const marketingActive = useRef(false);
  const reloadRequested = useRef(false);

  const requestReload = useCallback(() => {
    if (reloadRequested.current) return;
    reloadRequested.current = true;
    try {
      window.location.reload();
    } catch {
      /* Sandboxed frames cannot reload; the tags are already stopped. */
    }
  }, []);

  useEffect(() => {
    const apply = (state: unknown) => {
      const next = normaliseConsent(state);
      setConsent((current) =>
        current.analytics === next.analytics && current.marketing === next.marketing
          ? current
          : next,
      );
    };

    apply(safeReadConsent());

    let unsubscribe: unknown;
    try {
      unsubscribe = subscribeConsent((state: unknown) => apply(state));
    } catch {
      unsubscribe = undefined;
    }

    return () => {
      if (typeof unsubscribe === "function") {
        try {
          (unsubscribe as () => void)();
        } catch {
          /* an unsubscribe error must not break unmount */
        }
      }
    };
  }, []);

  useEffect(() => {
    if (consent.analytics) {
      if (!analyticsActive.current) {
        analyticsActive.current = true;
        reloadRequested.current = false;
      }
      try {
        enableAnalytics();
      } catch {
        /* a blocked script or API must not break the page */
      }
      return;
    }
    if (!analyticsActive.current) return;
    analyticsActive.current = false;
    try {
      disableAnalytics(consent.marketing);
    } catch {
      /* the reload below still stops any vendor code that already ran */
    }
    // Vercel Analytics/Speed Insights and any Google loader may already have
    // executed. Unmounting cannot unsend their queued pageviews, so every
    // analytics downgrade asks for one reload.
    requestReload();
  }, [consent.analytics, consent.marketing, requestReload]);

  useEffect(() => {
    if (consent.marketing) {
      if (!marketingActive.current) {
        marketingActive.current = true;
        reloadRequested.current = false;
      }
      try {
        enableMarketing();
      } catch {
        /* a blocked script or API must not break the page */
      }
      return;
    }
    if (!marketingActive.current) return;
    marketingActive.current = false;
    let loaded = false;
    try {
      loaded = disableMarketing(consent.analytics);
    } catch {
      loaded = false;
    }
    if (loaded) requestReload();
  }, [consent.marketing, consent.analytics, requestReload]);

  if (!consent.analytics) return null;

  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
