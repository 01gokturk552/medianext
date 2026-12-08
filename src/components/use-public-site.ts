"use client";

import { useEffect, useState } from "react";
import {
  initialPublicSiteData,
  type PublicSiteData,
} from "@/lib/content-types";

export function usePublicSiteData() {
  const [site, setSite] = useState<PublicSiteData>(initialPublicSiteData);
  const [siteError, setSiteError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/site", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const content: unknown = await response.json();
        if (!response.ok) {
          const message =
            typeof content === "object" &&
            content !== null &&
            "error" in content &&
            typeof content.error === "string"
              ? content.error
              : "Site içeriği yüklenemedi.";
          throw new Error(message);
        }
        return content as PublicSiteData;
      })
      .then((content) => {
        setSite(content);
        setSiteError("");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSiteError(
          error instanceof Error ? error.message : "Site içeriği yüklenemedi.",
        );
      });

    return () => controller.abort();
  }, []);

  return { site, siteError };
}
