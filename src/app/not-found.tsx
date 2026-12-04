import type { Metadata } from "next";
import { LostPage } from "@/components/sections/lost-page";

export const metadata: Metadata = {
  title: "Page Not Found | Kaplun",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <LostPage />;
}
