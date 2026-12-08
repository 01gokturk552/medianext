import type { Metadata } from "next";
import EkipPage from "@/components/ekip-page";

export const metadata: Metadata = {
  title: "Ekibimiz | MediaNext Zirvesi",
  description: "MediaNext’i hayata geçiren ekibimizle tanış.",
};

export default function Page() {
  return <EkipPage />;
}
