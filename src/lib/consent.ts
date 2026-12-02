/**
 * Cookie consent state shared by the banner, the footer trigger and any
 * runtime that gates optional scripts.
 *
 * The stored cookie is the source of truth:
 *   key:   kaplun_consent
 *   value: encodeURIComponent(JSON.stringify(state))
 *
 * The legacy `localStorage` value (`consent` = `accepted` | `rejected`) is
 * migrated once and then removed.
 */

export type ConsentCategory = "necessary" | "analytics" | "marketing";

export interface ConsentState {
  v: 1;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export const CONSENT_VERSION = 1 as const;
export const CONSENT_COOKIE = "kaplun_consent";
export const CONSENT_STORAGE_KEY = "consent";
export const CONSENT_OPEN_EVENT = "consent-open";
export const CONSENT_CHANGE_EVENT = "kaplun:consent-change";
export const CONSENT_MAX_AGE_SECONDS = 15552000;

const CONSENT_CHANNEL = "kaplun-consent";

function isConsentState(value: unknown): value is ConsentState {
  if (typeof value !== "object" || value === null) return false;
  const { v, necessary, analytics, marketing, updatedAt } = value as Record<string, unknown>;
  return (
    v === CONSENT_VERSION &&
    necessary === true &&
    typeof analytics === "boolean" &&
    typeof marketing === "boolean" &&
    typeof updatedAt === "string" &&
    updatedAt.length > 0
  );
}

function normalizeConsent(state: ConsentState): ConsentState {
  return {
    v: CONSENT_VERSION,
    necessary: true,
    analytics: state.analytics,
    marketing: state.marketing,
    updatedAt: state.updatedAt,
  };
}

function readConsentFromCookie(raw: string): ConsentState | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let value: string | null = null;
  for (const segment of trimmed.split(";")) {
    const separator = segment.indexOf("=");
    if (separator === -1) continue;
    if (segment.slice(0, separator).trim() !== CONSENT_COOKIE) continue;
    value = segment.slice(separator + 1).trim();
    break;
  }

  if (value === null) {
    // The caller may pass the value on its own rather than the whole document.
    if (trimmed.includes("=")) return null;
    value = trimmed;
  }

  const candidates: string[] = [value];
  try {
    candidates.unshift(decodeURIComponent(value));
  } catch {
    /* an undecodable value still gets a raw JSON.parse attempt */
  }

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (isConsentState(parsed)) return normalizeConsent(parsed);
    } catch {
      /* try the next candidate */
    }
  }

  return null;
}

/** Parses a cookie value or a full `document.cookie` string. Never throws. */
export function parseConsentCookie(raw: string | null | undefined): ConsentState | null {
  if (typeof raw !== "string") return null;
  return readConsentFromCookie(raw);
}

/** Builds the exact cookie string written by `saveConsent`. */
export function serializeConsentCookie(state: ConsentState, secure: boolean): string {
  const value = encodeURIComponent(JSON.stringify(state));
  const attributes = [
    `${CONSENT_COOKIE}=${value}`,
    "Path=/",
    `Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
    "SameSite=Lax",
  ];
  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}

function writeConsentCookie(state: ConsentState): void {
  if (typeof document === "undefined") return;
  try {
    const secure = typeof location !== "undefined" && location.protocol === "https:";
    document.cookie = serializeConsentCookie(state, secure);
  } catch {
    /* cookies may be blocked; the caller still receives the in-memory state */
  }
}

function removeLegacyConsent(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    /* storage may be unavailable */
  }
}

function createConsentState(choice: { analytics: boolean; marketing: boolean }): ConsentState {
  return {
    v: CONSENT_VERSION,
    necessary: true,
    analytics: choice.analytics,
    marketing: choice.marketing && !globalPrivacyControl(),
    updatedAt: new Date().toISOString(),
  };
}

/** Browser-level opt-out signal; marketing cookies must stay off when it is set. */
export function globalPrivacyControl(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}

function migrateLegacyConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;

  let legacy: string | null = null;
  try {
    legacy = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }

  if (legacy !== "accepted" && legacy !== "rejected") return null;

  const granted = legacy === "accepted";
  const state = createConsentState({ analytics: granted, marketing: granted });
  writeConsentCookie(state);
  removeLegacyConsent();
  return state;
}

/**
 * Reads the current choice. Missing or malformed cookies return null, except
 * that a legacy `localStorage` value is migrated once into the cookie.
 */
export function readConsent(): ConsentState | null {
  if (typeof document === "undefined") return null;

  let raw: string | null = null;
  try {
    raw = document.cookie || null;
  } catch {
    raw = null;
  }

  const stored = parseConsentCookie(raw);
  if (stored) return stored;

  return migrateLegacyConsent();
}

/** Strictly necessary consent is always granted; every other category is opt-in. */
export function hasConsent(category: ConsentCategory): boolean {
  if (category === "necessary") return true;
  if (category === "marketing" && globalPrivacyControl()) return false;
  const state = readConsent();
  return state !== null && state[category];
}

function emitConsentChange(state: ConsentState | null): void {
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(
        new CustomEvent<ConsentState | null>(CONSENT_CHANGE_EVENT, { detail: state }),
      );
    } catch {
      /* CustomEvent is unavailable in some non-browser environments */
    }
  }
  postConsentMessage(state);
}

function postConsentMessage(state: ConsentState | null): void {
  if (typeof BroadcastChannel === "undefined") return;

  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CONSENT_CHANNEL);
    channel.postMessage(state);
  } catch {
    /* an unavailable channel must not break saving */
  } finally {
    try {
      channel?.close();
    } catch {
      /* already closed */
    }
  }
}

/** Persists the choice, dispatches the change event and notifies other tabs. */
export function saveConsent(choice: { analytics: boolean; marketing: boolean }): ConsentState {
  const state = createConsentState(choice);
  writeConsentCookie(state);
  removeLegacyConsent();
  emitConsentChange(state);
  return state;
}

/** Removes the stored choice and notifies listeners with `null`. */
export function clearConsent(): void {
  if (typeof document !== "undefined") {
    const secure =
      typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
    try {
      document.cookie = `${CONSENT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    } catch {
      /* cookies may be blocked */
    }
  }
  removeLegacyConsent();
  emitConsentChange(null);
}

/**
 * Subscribes to same-tab and cross-tab consent changes. Returns a cleanup
 * function; safe to call in jsdom and without BroadcastChannel support.
 */
export function subscribeConsent(listener: (state: ConsentState | null) => void): () => void {
  if (typeof window === "undefined") return () => {};

  const onWindowEvent = (event: Event) => {
    if (typeof CustomEvent === "undefined" || !(event instanceof CustomEvent)) {
      listener(readConsent());
      return;
    }
    const detail: unknown = event.detail;
    if (detail === null) {
      listener(null);
      return;
    }
    listener(isConsentState(detail) ? normalizeConsent(detail) : readConsent());
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== CONSENT_COOKIE && event.key !== CONSENT_STORAGE_KEY) return;
    listener(readConsent());
  };

  // Cookie writes do not fire `storage`, and BroadcastChannel is unavailable in
  // some embedded browsers. Re-read when the tab regains focus instead.
  const onFocus = () => listener(readConsent());
  const onVisibility = () => {
    if (document.visibilityState === "visible") listener(readConsent());
  };

  window.addEventListener(CONSENT_CHANGE_EVENT, onWindowEvent);
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisibility);

  let channel: BroadcastChannel | null = null;
  const onMessage = (event: MessageEvent) => {
    const data: unknown = event.data;
    if (data === null) {
      listener(null);
      return;
    }
    if (isConsentState(data)) listener(normalizeConsent(data));
  };

  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(CONSENT_CHANNEL);
      channel.addEventListener("message", onMessage);
    } catch {
      channel = null;
    }
  }

  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, onWindowEvent);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", onFocus);
    document.removeEventListener("visibilitychange", onVisibility);
    if (!channel) return;
    channel.removeEventListener("message", onMessage);
    try {
      channel.close();
    } catch {
      /* already closed */
    }
  };
}
