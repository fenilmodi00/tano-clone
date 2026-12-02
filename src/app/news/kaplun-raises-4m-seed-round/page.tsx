import pageData from "@/content/pages/news/kaplun-raises-4m-seed-round.json";
import { buildPageMetadata } from "@/lib/metadata";
import { newsArticleGraph, pageGraph } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageShell } from "@/components/page-shell";
import { CapturedBody } from "./_components/captured-body";

export const metadata = buildPageMetadata(pageData);

/** From the page kicker: "News · 11 November 2026". */
const pageJsonLd = pageGraph({
  route: pageData.route,
  title: pageData.meta.title,
  description: pageData.meta.description,
});

const articleJsonLd = newsArticleGraph({
  route: pageData.route,
  title: pageData.meta.title,
  description: pageData.meta.description,
  datePublished: "2026-11-11",
});

export default function Page() {
  return (
    <PageShell>
      <JsonLd data={pageJsonLd} />
      <JsonLd data={articleJsonLd} />
      <CapturedBody />
    </PageShell>
  );
}
