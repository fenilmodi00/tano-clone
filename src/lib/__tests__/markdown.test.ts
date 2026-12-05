import { describe, expect, it } from "vitest";

import { renderMarkdownPage } from "@/lib/markdown";

const PAGE = `<!doctype html>
<html>
  <head>
    <title>Pricing: what a programme costs | Kaplun</title>
    <meta name="description" content="A fee per live post plus 20% of sales." />
    <meta property="og:image" content="https://kaplun.tech/opengraph-image" />
    <script type="application/ld+json">{"@type":"WebPage"}</script>
  </head>
  <body>
    <header><a href="/">Kaplun</a></header>
    <main id="main">
      <h1>What a programme costs</h1>
      <p>Fees are <strong>simple</strong> and the <a href="/pricing">price list</a> is public.</p>
      <table>
        <thead><tr><th>Cost</th><th>Covers</th></tr></thead>
        <tbody><tr><td>Fee</td><td>Live posts</td></tr></tbody>
      </table>
      <nav><a href="/guides">Guides</a></nav>
      <dl><dt>Is it monthly?</dt><dd>No.</dd></dl>
    </main>
    <footer>Talk to us</footer>
    <script>window.dataLayer = [];</script>
  </body>
</html>`;

describe("renderMarkdownPage", () => {
  const page = renderMarkdownPage(PAGE);

  it("prepends frontmatter from the page head", () => {
    expect(page.markdown.startsWith('---\ntitle: "Pricing: what a programme costs | Kaplun"')).toBe(
      true,
    );
    expect(page.markdown).toContain('description: "A fee per live post plus 20% of sales."');
    expect(page.markdown).toContain('image: "https://kaplun.tech/opengraph-image"');
  });

  it("converts only the main content", () => {
    expect(page.markdown).toContain("# What a programme costs");
    expect(page.markdown).toContain("**simple**");
    expect(page.markdown).toContain("[price list](/pricing)");
    expect(page.markdown).not.toContain("Kaplun](");
    expect(page.markdown).not.toContain("Guides");
    expect(page.markdown).not.toContain("Talk to us");
    expect(page.markdown).not.toContain("window.dataLayer");
    expect(page.markdown).not.toContain("@type");
  });

  it("keeps tables and definition lists as Markdown", () => {
    expect(page.markdown).toMatch(/\| Cost\s+\| Covers\s+\|/);
    expect(page.markdown).toContain("| Live posts |");
    expect(page.markdown).toContain("No.");
  });

  it("reports a positive token estimate and ends with one newline", () => {
    expect(page.tokens).toBeGreaterThan(0);
    expect(page.tokens).toBe(Math.ceil(page.markdown.length / 4));
    expect(page.markdown.endsWith("\n")).toBe(true);
    expect(page.markdown.endsWith("\n\n")).toBe(false);
  });
});
