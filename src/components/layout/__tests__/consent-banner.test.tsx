import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ConsentBanner } from "@/components/layout/consent-banner";
import {
  CONSENT_COOKIE,
  CONSENT_VERSION,
  parseConsentCookie,
  serializeConsentCookie,
  type ConsentState,
} from "@/lib/consent";

function stubMedia(reducedMotion: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reducedMotion && query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

function storeConsent(analytics: boolean, marketing: boolean): ConsentState {
  const state: ConsentState = {
    v: CONSENT_VERSION,
    necessary: true,
    analytics,
    marketing,
    updatedAt: "2026-12-02T10:00:00.000Z",
  };
  document.cookie = serializeConsentCookie(state, false);
  return state;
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

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  stubMedia(false);
  expireConsentCookie();
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  clearGpc();
  expireConsentCookie();
  window.localStorage.clear();
});

describe("ConsentBanner", () => {
  it("shows the summary on a first visit without stealing focus", () => {
    render(<ConsentBanner />);

    const region = screen.getByRole("region", { name: "Cookie consent" });
    expect(region).toHaveAttribute("id", "consent-region");
    expect(region).toHaveAttribute("tabindex", "-1");
    expect(region).not.toHaveFocus();

    expect(within(region).getByRole("button", { name: "Reject" })).toHaveAttribute(
      "data-variant",
      "secondary",
    );
    expect(within(region).getByRole("button", { name: "Accept" })).toHaveAttribute(
      "data-variant",
      "secondary",
    );
    expect(within(region).getByRole("button", { name: "Customise" })).toBeInTheDocument();
    expect(within(region).getByRole("link", { name: "privacy policy" })).toHaveAttribute(
      "href",
      "/privacy-policy",
    );
  });

  it("saves both categories on Accept and hides after the exit animation", () => {
    render(<ConsentBanner />);

    fireEvent.click(screen.getByRole("button", { name: "Accept" }));

    expect(parseConsentCookie(document.cookie)).toMatchObject({
      v: CONSENT_VERSION,
      necessary: true,
      analytics: true,
      marketing: true,
    });

    advance(219);
    expect(screen.getByRole("region", { name: "Cookie consent" })).toBeInTheDocument();

    advance(1);
    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();
  });

  it("saves both categories as denied on Reject", () => {
    render(<ConsentBanner />);

    fireEvent.click(screen.getByRole("button", { name: "Reject" }));

    expect(parseConsentCookie(document.cookie)).toMatchObject({
      analytics: false,
      marketing: false,
    });

    advance(220);
    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();
  });

  it("leaves optional toggles unchecked and saves the customised choice", () => {
    render(<ConsentBanner />);
    fireEvent.click(screen.getByRole("button", { name: "Customise" }));

    const region = screen.getByRole("region", { name: "Cookie consent" });
    const necessary = within(region).getByRole("checkbox", { name: /Strictly necessary/ });
    const analytics = within(region).getByRole("checkbox", { name: /Analytics/ });
    const marketing = within(region).getByRole("checkbox", {
      name: /Marketing and visitor identification/,
    });

    expect(necessary).toBeChecked();
    expect(necessary).toBeDisabled();
    expect(analytics).not.toBeChecked();
    expect(marketing).not.toBeChecked();

    expect(within(region).getByRole("button", { name: "Reject all" })).toBeInTheDocument();
    expect(within(region).getByRole("button", { name: "Save choices" })).toBeInTheDocument();
    expect(within(region).getByRole("button", { name: "Accept all" })).toBeInTheDocument();

    fireEvent.click(analytics);
    expect(analytics).toBeChecked();

    fireEvent.click(within(region).getByRole("button", { name: "Save choices" }));

    expect(parseConsentCookie(document.cookie)).toMatchObject({
      analytics: true,
      marketing: false,
    });

    advance(220);
    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();
  });

  it("saves both categories on Accept all", () => {
    render(<ConsentBanner />);
    fireEvent.click(screen.getByRole("button", { name: "Customise" }));

    fireEvent.click(screen.getByRole("button", { name: "Accept all" }));

    expect(parseConsentCookie(document.cookie)).toMatchObject({
      analytics: true,
      marketing: true,
    });
  });

  it("does not auto-show when a choice is stored", () => {
    storeConsent(true, false);

    render(<ConsentBanner />);

    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();
  });

  it("reopens preferences from a data-consent-open trigger with stored values", () => {
    storeConsent(true, false);

    render(
      <>
        <button data-consent-open type="button">
          Cookie settings
        </button>
        <ConsentBanner />
      </>,
    );

    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();

    const trigger = screen.getByRole("button", { name: "Cookie settings" });
    trigger.focus();
    fireEvent.click(trigger);

    const region = screen.getByRole("region", { name: "Cookie consent" });
    expect(within(region).getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(within(region).getByRole("checkbox", { name: /Analytics/ })).toBeChecked();
    expect(
      within(region).getByRole("checkbox", { name: /Marketing and visitor identification/ }),
    ).not.toBeChecked();
    expect(region).toHaveFocus();
  });

  it("still opens preferences from the legacy consent-open window event", () => {
    storeConsent(false, true);

    render(<ConsentBanner />);

    act(() => {
      window.dispatchEvent(new Event("consent-open"));
    });

    const region = screen.getByRole("region", { name: "Cookie consent" });
    expect(within(region).getByRole("checkbox", { name: /Analytics/ })).not.toBeChecked();
    expect(
      within(region).getByRole("checkbox", { name: /Marketing and visitor identification/ }),
    ).toBeChecked();
  });

  it("disables marketing when Global Privacy Control is set", () => {
    setGpc(true);
    render(<ConsentBanner />);

    fireEvent.click(screen.getByRole("button", { name: "Customise" }));
    const marketing = screen.getByRole("checkbox", {
      name: /Marketing and visitor identification/,
    });
    expect(marketing).toBeDisabled();
    expect(marketing).not.toBeChecked();
    expect(screen.getByText(/Global Privacy Control signal keeps marketing off/)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Accept all" }));

    expect(parseConsentCookie(document.cookie)).toMatchObject({
      analytics: true,
      marketing: false,
    });
  });

  it("closes with Escape without changing a stored choice and returns focus", () => {
    storeConsent(true, false);

    render(
      <>
        <button data-consent-open type="button">
          Cookie settings
        </button>
        <ConsentBanner />
      </>,
    );

    const trigger = screen.getByRole("button", { name: "Cookie settings" });
    trigger.focus();
    fireEvent.click(trigger);

    expect(screen.getByRole("region", { name: "Cookie consent" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    advance(220);

    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();
    expect(parseConsentCookie(document.cookie)).toMatchObject({
      analytics: true,
      marketing: false,
    });
    expect(trigger).toHaveFocus();
  });

  it("ignores Escape on the first-run banner", () => {
    render(<ConsentBanner />);

    const region = screen.getByRole("region", { name: "Cookie consent" });
    fireEvent.keyDown(document, { key: "Escape" });
    advance(1000);

    expect(screen.getByRole("region", { name: "Cookie consent" })).toBe(region);
    expect(document.cookie).not.toContain(`${CONSENT_COOKIE}=`);
  });

  it("closes immediately when reduced motion is requested", () => {
    stubMedia(true);
    render(<ConsentBanner />);

    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    advance(1);

    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();
  });
});
