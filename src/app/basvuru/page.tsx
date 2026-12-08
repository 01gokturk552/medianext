import type { Metadata } from "next";
import { BasvuruIndexPage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Başvurular | MediaNext Zirvesi",
  description: "MediaNext ekibine departman bazlı başvur.",
};

export default function Page() {
  return <BasvuruIndexPage />;
}
