import type { Metadata } from "next";
import HakkimizdaPage from "@/components/hakkimizda-page";

export const metadata: Metadata = {
  title: "Ne Amaçlıyoruz? | MediaNext Zirvesi",
  description: "MediaNext Zirvesi'nin hedefleri ve gençlere sunduğu fırsatlar.",
};

export default function Page() {
  return <HakkimizdaPage section="amacimiz" />;
}
