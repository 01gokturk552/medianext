import type { Metadata } from "next";
import { BasvuruDelegePage } from "@/components/basvuru-page";

export const metadata: Metadata = {
  title: "Delege Başvurusu | MediaNext Zirvesi",
  description: "MediaNext Zirvesi delegatesi başvurusu.",
};

export default function Page() {
  return <BasvuruDelegePage />;
}
