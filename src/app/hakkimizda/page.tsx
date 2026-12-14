import type { Metadata } from "next";
import HakkimizdaPage from "@/components/hakkimizda-page";

export const metadata: Metadata = {
  title: "Hakkımızda | MediaNext Zirvesi",
  description: "MediaNext Zirvesi'nin vizyonu, misyonu ve hikâyesi.",
};

export default function Page() {
  return <HakkimizdaPage />;
}
