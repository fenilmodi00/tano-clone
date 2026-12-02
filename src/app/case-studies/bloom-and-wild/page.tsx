import pageData from "@/content/pages/case-studies/bloom-and-wild.json";
import { buildPageMetadata } from "@/lib/metadata";
import { caseStudyGraph } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageShell } from "@/components/page-shell";
import { CapturedBody } from "./_components/captured-body";

export const metadata = buildPageMetadata(pageData);

const articleJsonLd = caseStudyGraph({
  route: pageData.route,
  title: pageData.meta.title,
  description: pageData.meta.description,
});

export default function Page() {
  return (
    <PageShell>
      <JsonLd data={articleJsonLd} />
      <CapturedBody />
    </PageShell>
  );
}
