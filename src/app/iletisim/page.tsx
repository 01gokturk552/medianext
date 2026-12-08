import type { Metadata } from "next";
import IletisimPage from "@/components/iletisim-page";

export const metadata: Metadata = {
  title: "İletişim | MediaNext Zirvesi",
  description: "MediaNext Zirvesi ile iletişime geç.",
};

export default function Page() {
  return <IletisimPage />;
}
