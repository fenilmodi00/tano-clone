import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CONSENT_CHANGE_EVENT,
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_SECONDS,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  clearConsent,
  globalPrivacyControl,
  hasConsent,
  parseConsentCookie,
  readConsent,
  saveConsent,
  serializeConsentCookie,
  subscribeConsent,
  type ConsentState,
} from "@/lib/consent";

const UPDATED_AT = "2026-12-02T10:00:00.000Z";

function makeState(overrides: Partial<ConsentState> = {}): ConsentState {
  return {
    v: CONSENT_VERSION,
    necessary: true,
    analytics: true,
    marketing: false,
    updatedAt: UPDATED_AT,
    ...overrides,
  };
}

function writeRawCookie(value: string): void {
  document.cookie = `${CONSENT_COOKIE}=${value}; Path=/`;
}

function writeStateCookie(state: ConsentState): void {
  writeRawCookie(encodeURIComponent(JSON.stringify(state)));
}

function expireConsentCookie(): void {
  document.cookie = `${CONSENT_COOKIE}=; Path=/; Max-Age=0`;
}

function setGpc(value: boolean): void {
  Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value });
}

function clearGpc(): void {
  delete (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(UPDATED_AT));
  vi.stubGlobal("BroadcastChannel", undefined);
  clearGpc();
  expireConsentCookie();
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  clearGpc();
  expireConsentCookie();
  window.localStorage.clear();
});

describe("parseConsentCookie", () => {
  it("parses an encoded cookie value", () => {
    const state = makeState();
    expect(parseConsentCookie(encodeURIComponent(JSON.stringify(state)))).toEqual(state);
  });

  it("parses a full document.cookie string", () => {
    const state = makeState({ marketing: true });
    const raw = `theme=dark; ${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(state))}; other=1`;
    expect(parseConsentCookie(raw)).toEqual(state);
  });

  it("returns null for missing, empty and malformed values", () => {
    expect(parseConsentCookie(null)).toBeNull();
    expect(parseConsentCookie(undefined)).toBeNull();
    expect(parseConsentCookie("")).toBeNull();
    expect(parseConsentCookie("not-json")).toBeNull();
    expect(parseConsentCookie("%E0%A4%A")).toBeNull();
    expect(parseConsentCookie("other=1")).toBeNull();
  });

  it("rejects a version mismatch and invalid shapes", () => {
    const wrongVersion = JSON.stringify({ ...makeState(), v: 2 });
    const wrongNecessary = JSON.stringify({ ...makeState(), necessary: false });
    const wrongAnalytics = JSON.stringify({ ...makeState(), analytics: "yes" });
    const emptyTimestamp = JSON.stringify({ ...makeState(), updatedAt: "" });

    expect(parseConsentCookie(encodeURIComponent(wrongVersion))).toBeNull();
    expect(parseConsentCookie(encodeURIComponent(wrongNecessary))).toBeNull();
    expect(parseConsentCookie(encodeURIComponent(wrongAnalytics))).toBeNull();
    expect(parseConsentCookie(encodeURIComponent(emptyTimestamp))).toBeNull();
  });
});

describe("serializeConsentCookie", () => {
  it("writes the versioned value with path, lifetime and SameSite", () => {
    const state = makeState();
    const cookie = serializeConsentCookie(state, false);

    expect(cookie).toBe(
      `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(state))}; ` +
        `Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax`,
    );
    expect(CONSENT_MAX_AGE_SECONDS).toBe(15552000);
    expect(cookie).not.toContain("Secure");
  });

  it("adds Secure only for HTTPS cookies", () => {
    const state = makeState();
    expect(serializeConsentCookie(state, true)).toBe(
      `${serializeConsentCookie(state, false)}; Secure`,
    );
  });
});

describe("readConsent", () => {
  it("returns null without a stored choice", () => {
    expect(readConsent()).toBeNull();
  });

  it("reads a valid cookie", () => {
    const state = makeState({ marketing: true });
    writeStateCookie(state);
    expect(readConsent()).toEqual(state);
  });

  it("returns null for a mismatched cookie version", () => {
    writeRawCookie(encodeURIComponent(JSON.stringify({ ...makeState(), v: 2 })));
    expect(readConsent()).toBeNull();
  });

  it("migrates an accepted legacy value once and removes the legacy key", () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "accepted");

    const state = readConsent();

    expect(state).toEqual({
      v: CONSENT_VERSION,
      necessary: true,
      analytics: true,
      marketing: true,
      updatedAt: new Date(UPDATED_AT).toISOString(),
    });
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
    expect(parseConsentCookie(document.cookie)).toEqual(state);
    expect(readConsent()).toEqual(state);
  });

  it("migrates a rejected legacy value", () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "rejected");

    expect(readConsent()).toMatchObject({ analytics: false, marketing: false });
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
  });

  it("ignores an unknown legacy value", () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "maybe");

    expect(readConsent()).toBeNull();
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe("maybe");
  });
});

describe("saveConsent and hasConsent", () => {
  it("saves a versioned cookie and reports granted categories", () => {
    const state = saveConsent({ analytics: true, marketing: false });

    expect(state).toEqual({
      v: CONSENT_VERSION,
      necessary: true,
      analytics: true,
      marketing: false,
      updatedAt: new Date(UPDATED_AT).toISOString(),
    });
    expect(parseConsentCookie(document.cookie)).toEqual(state);
    expect(hasConsent("necessary")).toBe(true);
    expect(hasConsent("analytics")).toBe(true);
    expect(hasConsent("marketing")).toBe(false);
  });

  it("treats optional categories as denied without consent", () => {
    expect(hasConsent("necessary")).toBe(true);
    expect(hasConsent("analytics")).toBe(false);
    expect(hasConsent("marketing")).toBe(false);
  });

  it("removes the legacy key when saving", () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "accepted");

    saveConsent({ analytics: false, marketing: false });

    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
  });

  it("dispatches the change event with the saved state", () => {
    const listener = vi.fn();
    window.addEventListener(CONSENT_CHANGE_EVENT, listener);

    const state = saveConsent({ analytics: false, marketing: true });
    const event = listener.mock.calls[0]?.[0] as CustomEvent<ConsentState | null>;

    expect(listener).toHaveBeenCalledTimes(1);
    expect(event.detail).toEqual(state);
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
  });
});

describe("globalPrivacyControl", () => {
  it("is off by default", () => {
    expect(globalPrivacyControl()).toBe(false);
  });

  it("clamps marketing on save and denies it", () => {
    setGpc(true);

    const state = saveConsent({ analytics: true, marketing: true });

    expect(state.marketing).toBe(false);
    expect(hasConsent("analytics")).toBe(true);
    expect(hasConsent("marketing")).toBe(false);
  });

  it("keeps a legacy accepted choice from granting marketing", () => {
    setGpc(true);
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "accepted");

    const state = readConsent();

    expect(state).toMatchObject({ analytics: true, marketing: false });
  });
});

describe("clearConsent", () => {
  it("expires the cookie, removes the legacy key and dispatches null", () => {
    saveConsent({ analytics: true, marketing: true });
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "accepted");
    const listener = vi.fn();
    window.addEventListener(CONSENT_CHANGE_EVENT, listener);

    clearConsent();

    expect(readConsent()).toBeNull();
    expect(hasConsent("analytics")).toBe(false);
    expect(hasConsent("marketing")).toBe(false);
    expect(document.cookie).not.toContain(`${CONSENT_COOKIE}=`);
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
    const event = listener.mock.calls[0]?.[0] as CustomEvent<ConsentState | null>;
    expect(event.detail).toBeNull();
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
  });
});

describe("subscribeConsent", () => {
  it("receives saves and clears, and stops after unsubscribe", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeConsent(listener);

    const state = saveConsent({ analytics: true, marketing: false });
    expect(listener).toHaveBeenLastCalledWith(state);

    clearConsent();
    expect(listener).toHaveBeenLastCalledWith(null);

    const calls = listener.mock.calls.length;
    unsubscribe();
    saveConsent({ analytics: false, marketing: true });
    expect(listener.mock.calls.length).toBe(calls);
  });

  it("is safe to use without BroadcastChannel support", () => {
    const unsubscribe = subscribeConsent(vi.fn());

    expect(() => unsubscribe()).not.toThrow();
  });
});
