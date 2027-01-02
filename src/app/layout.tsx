import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/providers";
import "./globals.css";
import "./site.css";

const siteUrl = "https://www.medianextzirve.com.tr";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MediaNext Zirvesi",
    template: "%s | MediaNext Zirvesi",
  },
  description:
    "Medya, iletişim ve yaratıcı endüstrilerin yeni nesil buluşması. Etkinlik tarihi ve lokasyonu çok yakında açıklanacak.",
  icons: { icon: "/medianext-logo.png" },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: siteUrl,
    siteName: "MediaNext Zirvesi",
    title: "MediaNext Zirvesi",
    description:
      "Medya, iletişim ve yaratıcı endüstrilerin yeni nesil buluşması.",
    images: [
      {
        url: "/medianext-logo.png",
        width: 768,
        height: 768,
        alt: "MediaNext Zirvesi",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "MediaNext Zirvesi",
    description:
      "Medya, iletişim ve yaratıcı endüstrilerin yeni nesil buluşması.",
    images: ["/medianext-logo.png"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );

  return (
    <html lang="tr">
      <body>
        <Providers clerkEnabled={clerkEnabled}>{children}</Providers>
      </body>
    </html>
  );
}
