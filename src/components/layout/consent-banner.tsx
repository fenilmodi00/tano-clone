"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  CONSENT_OPEN_EVENT,
  globalPrivacyControl,
  readConsent,
  saveConsent,
  type ConsentState,
} from "@/lib/consent";

type Phase = "open" | "closing";
type View = "summary" | "preferences";
type Choice = { analytics: boolean; marketing: boolean };

const NO_CHOICE: Choice = { analytics: false, marketing: false };

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function ConsentAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="button"
      data-material="surface"
      data-size="md"
      data-variant="secondary"
      onClick={onClick}
      type="button"
    >
      <span aria-hidden="true" className="button__glow" />
      <span aria-hidden="true" className="button__edge" />
      <span aria-hidden="true" className="button__fill" />
      <span className="button__label">{label}</span>
    </button>
  );
}

function ConsentToggle({
  checked,
  description,
  disabled = false,
  label,
  onChange,
}: {
  checked: boolean;
  description: string;
  disabled?: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="wire-consent-option">
      <input
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span className="wire-consent-option-text">
        <span className="wire-consent-option-title body-sm">{label}</span>
        <span className="wire-consent-option-copy body-sm">{description}</span>
      </span>
    </label>
  );
}

/**
 * Cookie consent banner. The first visit shows the short summary; the footer
 * "Cookie settings" trigger (or a `consent-open` window event) reopens the
 * preferences view with the stored choice.
 */
export function ConsentBanner({ hardLinks = false }: { hardLinks?: boolean } = {}) {
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>("open");
  const [view, setView] = useState<View>("summary");
  const [stored, setStored] = useState<ConsentState | null>(null);
  const [draft, setDraft] = useState<Choice>(NO_CHOICE);
  const [focusToken, setFocusToken] = useState(0);
  const gpc = globalPrivacyControl();

  const regionRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const applyDraft = useCallback((state: ConsentState | null) => {
    setDraft(
      state
        ? { analytics: state.analytics, marketing: state.marketing && !globalPrivacyControl() }
        : NO_CHOICE,
    );
  }, []);

  const open = useCallback(() => {
    clearTimer();
    const active = document.activeElement;
    returnFocusRef.current =
      active instanceof HTMLElement && active !== document.body ? active : null;

    const current = readConsent();
    setStored(current);
    applyDraft(current);
    setView("preferences");
    setPhase("open");
    setVisible(true);
    setFocusToken((token) => token + 1);
  }, [applyDraft, clearTimer]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const current = readConsent();
    setStored(current);
    applyDraft(current);
    setReady(true);
    setVisible(current === null);
  }, [applyDraft]);

  useEffect(() => {
    if (!ready) return;

    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest<HTMLElement>("[data-consent-open]");
      if (!trigger) return;
      event.preventDefault();
      open();
    };

    const onOpenEvent = () => open();

    document.addEventListener("click", onDocumentClick);
    window.addEventListener(CONSENT_OPEN_EVENT, onOpenEvent);
    return () => {
      document.removeEventListener("click", onDocumentClick);
      window.removeEventListener(CONSENT_OPEN_EVENT, onOpenEvent);
    };
  }, [open, ready]);

  useEffect(() => {
    if (!visible || focusToken === 0) return;
    regionRef.current?.focus();
  }, [focusToken, visible]);

  const close = useCallback(() => {
    if (timerRef.current !== null) return;
    setPhase("closing");
    const delay = prefersReducedMotion() ? 0 : 220;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setVisible(false);
      setPhase("open");
      setView("summary");
      const previous = returnFocusRef.current;
      returnFocusRef.current = null;
      if (previous?.isConnected) previous.focus();
    }, delay);
  }, []);

  const dismiss = useCallback(() => {
    if (timerRef.current !== null) return;
    close();
  }, [close]);

  useEffect(() => {
    if (!visible || stored === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      dismiss();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dismiss, stored, visible]);

  useEffect(() => clearTimer, [clearTimer]);

  const choose = (next: Choice) => {
    if (timerRef.current !== null) return;
    const state = saveConsent(next);
    setStored(state);
    applyDraft(state);
    close();
  };

  const showPreferences = () => {
    const current = readConsent();
    setStored(current);
    applyDraft(current);
    setView("preferences");
    regionRef.current?.focus();
  };

  if (!ready || !visible) return null;

  return (
    <div
      aria-label="Cookie consent"
      className="wire-consent"
      data-phase={phase}
      data-view={view}
      id="consent-region"
      ref={regionRef}
      role="region"
      tabIndex={-1}
    >
      {stored !== null && phase === "open" ? (
        <button className="wire-consent-close" onClick={dismiss} type="button">
          Cancel
        </button>
      ) : null}

      {view === "summary" ? (
        <>
          <p className="wire-consent-copy body-sm">
            We use cookies for analytics and to improve our marketing. You can change or withdraw
            your choice at any time. Read our{" "}
            {hardLinks ? (
              <a className="wire-contact-link" href="/privacy-policy">
                privacy policy
              </a>
            ) : (
              <Link className="wire-contact-link" href="/privacy-policy">
                privacy policy
              </Link>
            )}
            .
          </p>
          <div className="wire-consent-actions">
            <ConsentAction
              label="Reject"
              onClick={() => choose({ analytics: false, marketing: false })}
            />
            <ConsentAction
              label="Accept"
              onClick={() => choose({ analytics: true, marketing: true })}
            />
          </div>
          <button className="wire-consent-customise" onClick={showPreferences} type="button">
            Customise
          </button>
        </>
      ) : (
        <>
          <p className="wire-consent-copy body-sm">
            Choose which cookies we may use. Analytics and marketing cookies are optional. Read our{" "}
            {hardLinks ? (
              <a className="wire-contact-link" href="/privacy-policy">
                privacy policy
              </a>
            ) : (
              <Link className="wire-contact-link" href="/privacy-policy">
                privacy policy
              </Link>
            )}
            .
          </p>
          <fieldset className="wire-consent-fieldset">
            <legend className="wire-consent-legend body-sm">Cookie preferences</legend>
            <label className="wire-consent-option">
              <input checked disabled readOnly type="checkbox" />
              <span className="wire-consent-option-text">
                <span className="wire-consent-option-title body-sm">Strictly necessary</span>
                <span className="wire-consent-option-copy body-sm">
                  Required for the site to work.
                </span>
              </span>
            </label>
            <ConsentToggle
              checked={draft.analytics}
              description="Helps us understand how the site is used."
              label="Analytics"
              onChange={(checked) => setDraft((current) => ({ ...current, analytics: checked }))}
            />
            <ConsentToggle
              checked={draft.marketing}
              description={
                gpc
                  ? "Your browser’s Global Privacy Control signal keeps marketing off."
                  : "Helps us measure campaigns and identify business visitors."
              }
              disabled={gpc}
              label="Marketing and visitor identification"
              onChange={(checked) => setDraft((current) => ({ ...current, marketing: checked }))}
            />
          </fieldset>
          <p className="wire-consent-note body-sm">
            You can change or withdraw this choice at any time.
          </p>
          <div className="wire-consent-actions wire-consent-actions--column">
            <ConsentAction
              label="Reject all"
              onClick={() => choose({ analytics: false, marketing: false })}
            />
            <ConsentAction label="Save choices" onClick={() => choose(draft)} />
            <ConsentAction
              label="Accept all"
              onClick={() => choose({ analytics: true, marketing: true })}
            />
          </div>
        </>
      )}
    </div>
  );
}
