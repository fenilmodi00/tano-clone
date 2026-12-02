import partners from "@/content/pages/partners.json";
import { buildPageMetadata } from "@/lib/metadata";
import { PartnersChooser } from "./_components/partners-chooser";

export const metadata = {
  ...buildPageMetadata(partners),
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function Page() {
  return <PartnersChooser />;
}
