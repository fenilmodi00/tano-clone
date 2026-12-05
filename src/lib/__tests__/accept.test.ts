import { describe, expect, it } from "vitest";

import { prefersMarkdown } from "@/lib/accept";

describe("prefersMarkdown", () => {
  it("keeps HTML for a missing or default browser Accept header", () => {
    expect(prefersMarkdown(null)).toBe(false);
    expect(prefersMarkdown("*/*")).toBe(false);
    expect(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")).toBe(
      false,
    );
  });

  it("opts into Markdown when text/markdown is listed", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true);
    expect(prefersMarkdown("text/markdown, */*")).toBe(true);
    expect(prefersMarkdown("TEXT/MARKDOWN; charset=utf-8")).toBe(true);
    expect(prefersMarkdown("application/json, text/markdown;q=0.8")).toBe(true);
  });

  it("honours HTML ranked above Markdown", () => {
    expect(prefersMarkdown("text/html, text/markdown;q=0.9")).toBe(false);
    expect(prefersMarkdown("application/xhtml+xml;q=1, text/markdown;q=0.5")).toBe(false);
  });

  it("allows Markdown to win a tie or an unranked HTML", () => {
    expect(prefersMarkdown("text/html;q=0.5, text/markdown;q=0.5")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html;q=0.8")).toBe(true);
  });

  it("rejects an explicit q=0 opt-out", () => {
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0, text/html")).toBe(false);
  });
});
