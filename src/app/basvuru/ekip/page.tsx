import type { Metadata } from "next";
import { BasvuruEkipPage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Ekip Başvurusu | MediaNext Zirvesi",
  description: "MediaNext ekibine departman bazlı başvur.",
};

export default function Page() {
  return <BasvuruEkipPage />;
}
