import { describe, expect, it } from "vitest";
import { site } from "@/lib/site";
import { homePageGraph, siteGraph } from "@/lib/structured-data";

type JsonLdNode = Record<string, unknown>;

function graphNodes(graph: Record<string, unknown>): JsonLdNode[] {
  const entries = graph["@graph"];
  return Array.isArray(entries) ? (entries as JsonLdNode[]) : [graph];
}

describe("brand structured data", () => {
  it("declares the preferred site name and a branded fallback", () => {
    const website = graphNodes(siteGraph).find((node) => node["@type"] === "WebSite");

    expect(website).toMatchObject({
      name: site.name,
      alternateName: [site.alternateName],
      url: `${site.url}/`,
      publisher: { "@id": `${site.url}/#organization` },
    });
  });

  it("publishes the raster logo Google requires for the brand entity", () => {
    const organization = graphNodes(siteGraph).find((node) => node["@type"] === "Organization");

    expect(organization?.logo).toMatchObject({
      "@type": "ImageObject",
      url: `${site.url}/brand/kaplun-icon-v2-512.png`,
      width: 512,
      height: 512,
    });
  });

  it("gives the homepage a WebPage entity tied to the brand and site", () => {
    const page = graphNodes(homePageGraph).find((node) => node["@type"] === "WebPage");

    expect(page).toMatchObject({
      url: `${site.url}/`,
      isPartOf: { "@id": `${site.url}/#website` },
      about: { "@id": `${site.url}/#organization` },
    });
  });
});
