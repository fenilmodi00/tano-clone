import partners from "@/content/pages/partners.json";
import { buildPageMetadata } from "@/lib/metadata";
import { PartnersChooser } from "./_components/partners-chooser";

export const metadata = buildPageMetadata(partners);

export default function Page() {
  return <PartnersChooser />;
}
