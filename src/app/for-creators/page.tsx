import pageData from "@/content/pages/for-creators.json";
import { buildPageMetadata } from "@/lib/metadata";
import { faqPage, pageGraph } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageShell } from "@/components/page-shell";
import { CapturedBody } from "./_components/captured-body";

export const metadata = buildPageMetadata(pageData);

const pageJsonLd = pageGraph({
  route: pageData.route,
  title: pageData.meta.title,
  description: pageData.meta.description,
});

const faqJsonLd = faqPage(pageData.faq ?? []);

export default function Page() {
  return (
    <PageShell>
      <JsonLd data={pageJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      <CapturedBody />
    </PageShell>
  );
}
