import type { Metadata } from "next";
import HakkimizdaPage from "@/components/hakkimizda-page";

export const metadata: Metadata = {
  title: "Biz Kimiz? | MediaNext Zirvesi",
  description: "MediaNext Zirvesi'nin hikâyesi ve organizasyon yapısı.",
};

export default function Page() {
  return <HakkimizdaPage section="biz-kimiz" />;
}
