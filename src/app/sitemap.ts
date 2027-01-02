import type { MetadataRoute } from "next";

const baseUrl = "https://www.medianextzirve.com.tr";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/hakkimizda",
    "/hakkimizda/biz-kimiz",
    "/hakkimizda/amacimiz",
    "/hakkimizda/vizyon-misyon",
    "/program",
    "/ekipler",
    "/ekipler/pr",
    "/ekipler/saha",
    "/ekipler/press",
    "/ekipler/it",
    "/ekipler/finans",
    "/ekipler/ik",
    "/duyurular",
    "/basvuru",
    "/basvuru/ekip",
    "/basvuru/delege",
    "/basvuru/delegasyon",
    "/basvuru/takip",
    "/sss",
    "/iletisim",
    "/feedback",
    "/soru-kutusu",
    "/aydinlatma",
    "/gizlilik",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" || route === "/duyurular" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/basvuru" || route === "/program" ? 0.9 : 0.7,
  }));
}
