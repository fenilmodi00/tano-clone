import pageData from "@/content/pages/influencer-marketing-india.json";
import { GuideTemplate } from "@/app/guides/_components/guide-template";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata(pageData);

export default function Page() {
  return <GuideTemplate page={pageData} />;
}
