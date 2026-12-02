import { createRequire } from "node:module";

import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";

import { saveConsent } from "@/lib/consent";
import { ConsentAnalytics } from "../consent-analytics";

// `vi.mock` factories are hoisted above the test module's imports, so React
// cannot be referenced from the factory closure and is imported inside it.
vi.mock("@vercel/analytics/next", async () => {
  const { createElement } = await import("react");
  return {
    Analytics: () => createElement("span", { id: "vercel-analytics" }),
  };
});

// Same hoisting constraint as the analytics mock above.
vi.mock("@vercel/speed-insights/next", async () => {
  const { createElement } = await import("react");
  return {
    SpeedInsights: () => createElement("span", { id: "vercel-speed-insights" }),
  };
});

const TAG_GLOBALS = ["gtag", "dataLayer", "fbq", "_fbq", "__kaplunConsentDefaults"] as const;

function tagGlobals(): Record<string, unknown> {
  return window as unknown as Record<string, unknown>;
}

function clearCookies(): void {
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0]?.trim();
    if (name) {
      document.cookie = `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }
  }
}

function resetTagState(): void {
  clearCookies();
  document.head.innerHTML = "";
  try {
    window.localStorage.clear();
  } catch {
    /* storage may be blocked */
  }
  const globals = tagGlobals();
  for (const key of TAG_GLOBALS) delete globals[key];
  for (const key of Object.keys(globals)) {
    if (key.startsWith("ga-disable-")) delete globals[key];
  }
}

function save(choice: { analytics: boolean; marketing: boolean }): void {
  act(() => {
    saveConsent(choice);
  });
}

function googleCommands(): unknown[][] {
  const layer = tagGlobals().dataLayer;
  if (!Array.isArray(layer)) return [];
  return layer.map((entry) => Array.from(entry as ArrayLike<unknown>));
}

function findCommands(name: string, value?: string): unknown[][] {
  return googleCommands().filter(
    (args) => args[0] === name && (value === undefined || args[1] === value),
  );
}

function consentScript(key: string): HTMLScriptElement | null {
  return document.head.querySelector<HTMLScriptElement>(`script[data-consent-script="${key}"]`);
}

function preconnectOrigins(): string[] {
  return Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="preconnect"]')).map(
    (link) => link.getAttribute("href") ?? "",
  );
}

type LocationImplementation = {
  implementation: {
    prototype: {
      reload: () => void;
    };
  };
};

// jsdom installs `Location.prototype.reload` as an unforgeable, non-writable
// own property, so the spy has to replace the implementation behind it.
function spyReload(): MockInstance<() => void> {
  const requireFromProject = createRequire(`${process.cwd()}/`);
  const locationImpl = requireFromProject(
    "jsdom/lib/jsdom/living/window/Location-impl.js",
  ) as LocationImplementation;
  return vi.spyOn(locationImpl.implementation.prototype, "reload").mockImplementation(() => {});
}

beforeEach(() => {
  vi.unstubAllEnvs();
  resetTagState();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetTagState();
});

describe("ConsentAnalytics", () => {
  it("renders no Vercel component, script or preconnect without consent", () => {
    render(<ConsentAnalytics />);

    expect(document.getElementById("vercel-analytics")).toBeNull();
    expect(document.getElementById("vercel-speed-insights")).toBeNull();
    expect(document.head.querySelectorAll("script[data-consent-script]")).toHaveLength(0);
    expect(document.head.querySelectorAll("script")).toHaveLength(0);
    expect(preconnectOrigins()).toHaveLength(0);
    expect(tagGlobals().dataLayer).toBeUndefined();
  });

  it("mounts Vercel plus GA only after analytics consent", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "1234567890");
    vi.stubEnv("NEXT_PUBLIC_RB2B_SCRIPT_URL", "https://rb2b.example/script.js");
    render(<ConsentAnalytics />);

    expect(consentScript("ga4")).toBeNull();
    expect(preconnectOrigins()).toHaveLength(0);

    save({ analytics: true, marketing: false });

    expect(document.getElementById("vercel-analytics")).not.toBeNull();
    expect(document.getElementById("vercel-speed-insights")).not.toBeNull();

    const ga = consentScript("ga4");
    expect(ga).not.toBeNull();
    expect(ga?.getAttribute("src")).toBe("https://www.googletagmanager.com/gtag/js?id=G-TEST123");
    expect(ga?.hasAttribute("async")).toBe(true);
    expect(consentScript("meta-pixel")).toBeNull();
    expect(consentScript("rb2b")).toBeNull();
    expect(preconnectOrigins()).toEqual(["https://www.googletagmanager.com"]);

    const commands = googleCommands();
    expect(commands[0]?.[0]).toBe("consent");
    expect(commands[0]?.[1]).toBe("default");
    expect(commands[0]?.[2]).toMatchObject({
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      functionality_storage: "granted",
      security_storage: "granted",
      wait_for_update: 500,
    });
    expect(
      findCommands("consent", "update").some(
        (args) => (args[2] as Record<string, string>)?.analytics_storage === "granted",
      ),
    ).toBe(true);
    expect(findCommands("config", "G-TEST123")).toHaveLength(1);
    expect(findCommands("config", "G-TEST123")[0]?.[2]).toMatchObject({
      anonymize_ip: true,
      cookie_expires: 34128000,
      cookie_update: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  });

  it("reloads on analytics withdrawal even without a Google tag", () => {
    const reload = spyReload();
    render(<ConsentAnalytics />);

    save({ analytics: true, marketing: false });

    expect(document.getElementById("vercel-analytics")).not.toBeNull();
    expect(document.getElementById("vercel-speed-insights")).not.toBeNull();
    expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
    expect(preconnectOrigins()).toHaveLength(0);
    expect(reload).not.toHaveBeenCalled();

    save({ analytics: false, marketing: false });

    expect(document.getElementById("vercel-analytics")).toBeNull();
    expect(document.getElementById("vercel-speed-insights")).toBeNull();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("loads Meta and RB2B only after marketing consent", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "1234567890");
    vi.stubEnv("NEXT_PUBLIC_RB2B_SCRIPT_URL", "https://rb2b.example/script.js");
    const fbq = vi.fn();
    tagGlobals().fbq = fbq;

    render(<ConsentAnalytics />);
    expect(document.head.querySelectorAll("script")).toHaveLength(0);
    expect(fbq).not.toHaveBeenCalled();

    save({ analytics: false, marketing: true });

    expect(document.getElementById("vercel-analytics")).toBeNull();
    expect(consentScript("ga4")).toBeNull();

    const meta = consentScript("meta-pixel");
    expect(meta?.getAttribute("src")).toBe("https://connect.facebook.net/en_US/fbevents.js");
    expect(meta?.hasAttribute("async")).toBe(true);
    expect(consentScript("rb2b")?.getAttribute("src")).toBe("https://rb2b.example/script.js");
    expect(consentScript("rb2b")?.hasAttribute("async")).toBe(true);
    expect(fbq).toHaveBeenCalledWith("init", "1234567890");
    expect(fbq).toHaveBeenCalledWith("consent", "grant");
    expect(fbq).toHaveBeenCalledWith("track", "PageView");
    expect(preconnectOrigins().sort()).toEqual(
      ["https://connect.facebook.net", "https://rb2b.example"].sort(),
    );
  });

  it("clears tag cookies, revokes tags and reloads once on downgrade", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "1234567890");
    vi.stubEnv("NEXT_PUBLIC_RB2B_SCRIPT_URL", "https://rb2b.example/script.js");
    const reload = spyReload();
    const fbq = vi.fn();
    tagGlobals().fbq = fbq;

    render(<ConsentAnalytics />);
    save({ analytics: true, marketing: true });

    expect(consentScript("ga4")).not.toBeNull();
    expect(consentScript("meta-pixel")).not.toBeNull();
    expect(consentScript("rb2b")).not.toBeNull();
    expect(reload).not.toHaveBeenCalled();

    document.cookie = "_ga=GA1.1.100; Path=/";
    document.cookie = "_ga_G-TEST123=GS1.1.100; Path=/";
    document.cookie = "_gid=GA1.1.200; Path=/";
    document.cookie = "_gcl_au=1.1.300; Path=/";
    document.cookie = "_fbp=fb.1.400; Path=/";
    document.cookie = "_fbc=fb.1.500; Path=/";
    document.cookie = "_reb2b_session=abc; Path=/";
    document.cookie = "theme=dark; Path=/";
    expect(document.cookie).toContain("_ga=");

    save({ analytics: false, marketing: false });

    expect(document.getElementById("vercel-analytics")).toBeNull();
    expect(document.getElementById("vercel-speed-insights")).toBeNull();
    expect(consentScript("rb2b")).toBeNull();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(tagGlobals()["ga-disable-G-TEST123"]).toBe(true);
    expect(fbq).toHaveBeenCalledWith("consent", "revoke");

    for (const name of [
      "_ga",
      "_ga_G-TEST123",
      "_gid",
      "_gcl_au",
      "_fbp",
      "_fbc",
      "_reb2b_session",
    ]) {
      expect(document.cookie).not.toContain(`${name}=`);
    }
    expect(document.cookie).toContain("theme=dark");

    const updates = findCommands("consent", "update");
    expect(updates[updates.length - 1]?.[2]).toMatchObject({
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  });

  it("never reloads on a first-run reject or a first grant", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
    const reload = spyReload();

    render(<ConsentAnalytics />);
    save({ analytics: false, marketing: false });
    expect(reload).not.toHaveBeenCalled();
    expect(consentScript("ga4")).toBeNull();
    expect(tagGlobals()["ga-disable-G-TEST123"]).toBeUndefined();

    save({ analytics: true, marketing: false });
    expect(consentScript("ga4")).not.toBeNull();
    expect(reload).not.toHaveBeenCalled();
  });

  it("deduplicates scripts and page-view setup across events and remounts", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "1234567890");
    vi.stubEnv("NEXT_PUBLIC_RB2B_SCRIPT_URL", "https://rb2b.example/script.js");
    const fbq = vi.fn();
    tagGlobals().fbq = fbq;

    const { unmount } = render(<ConsentAnalytics />);
    save({ analytics: true, marketing: true });

    const scripts = () => document.head.querySelectorAll("script[data-consent-script]");
    expect(scripts()).toHaveLength(3);
    expect(findCommands("config", "G-TEST123")).toHaveLength(1);

    save({ analytics: true, marketing: true });
    expect(scripts()).toHaveLength(3);
    expect(findCommands("config", "G-TEST123")).toHaveLength(1);
    expect(fbq.mock.calls.filter(([name]) => name === "init")).toHaveLength(1);
    expect(fbq.mock.calls.filter(([name]) => name === "track")).toHaveLength(1);

    unmount();
    render(<ConsentAnalytics />);

    expect(scripts()).toHaveLength(3);
    expect(findCommands("config", "G-TEST123")).toHaveLength(1);
    expect(fbq.mock.calls.filter(([name]) => name === "init")).toHaveLength(1);
    expect(fbq.mock.calls.filter(([name]) => name === "track")).toHaveLength(1);
  });
});
