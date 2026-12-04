import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CREATOR_SENT_MESSAGE } from "@/lib/forms";
import { mountForms } from "../forms-runtime";

function submit(form: HTMLFormElement): Event {
  const event = new Event("submit", { bubbles: true, cancelable: true });
  form.dispatchEvent(event);
  return event;
}

describe("forms runtime", () => {
  let cleanup: (() => void) | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = "";
  });

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("intercepts the home creator form so its email never reaches the URL", () => {
    document.body.innerHTML = `
      <form class="hp-creator-form hp-cl-form" novalidate>
        <input name="email" type="email" value="creator@example.com" />
        <input name="consent" type="checkbox" checked />
        <p role="status"></p>
        <button type="submit">Join as a creator</button>
      </form>`;
    cleanup = mountForms();

    const form = document.querySelector("form");
    if (!form) throw new Error("form missing");

    expect(submit(form).defaultPrevented).toBe(true);
    vi.advanceTimersByTime(450);

    expect(form.querySelector('[role="status"]')?.textContent).toBe(CREATOR_SENT_MESSAGE);
    expect(form.getAttribute("action")).toBeNull();
  });

  it("validates the playbook gate with its email-only rule, not the talk-form fields", () => {
    document.body.innerHTML = `
      <form class="wire-contact-form hp-gate-form" novalidate>
        <input name="email" type="email" value="reader@example.com" />
        <p role="status"></p>
        <button type="submit">Get free access</button>
      </form>`;
    cleanup = mountForms();

    const form = document.querySelector("form");
    if (!form) throw new Error("form missing");

    expect(submit(form).defaultPrevented).toBe(true);
    vi.advanceTimersByTime(450);

    expect(form.querySelector('[role="status"]')?.textContent).toBe(CREATOR_SENT_MESSAGE);
    expect(form.querySelectorAll("p.wire-contact-error")).toHaveLength(0);
  });
});
