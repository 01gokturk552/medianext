"use client";

import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";

export default function Providers({
  children,
  clerkEnabled,
}: {
  children: ReactNode;
  clerkEnabled: boolean;
}) {
  return clerkEnabled ? (
    <ClerkProvider>{children}</ClerkProvider>
  ) : (
    children
  );
}
