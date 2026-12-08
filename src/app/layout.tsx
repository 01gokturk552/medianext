import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/providers";
import "./globals.css";
import "./site.css";

export const metadata: Metadata = {
  title: "MediaNext Zirvesi",
  description: "Medya, iletişim ve yaratıcı endüstrilerin yeni nesil buluşması.",
  icons: { icon: "/medianext-logo.png" },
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
