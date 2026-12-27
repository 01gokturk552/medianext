import type { Metadata } from "next";
import HakkimizdaPage from "@/components/hakkimizda-page";

export const metadata: Metadata = {
  title: "Vizyon ve Misyon | MediaNext Zirvesi",
  description: "MediaNext Zirvesi'nin vizyonu ve misyonu.",
};

export default function Page() {
  return <HakkimizdaPage section="vizyon-misyon" />;
}
