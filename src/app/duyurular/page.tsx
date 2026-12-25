"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

const categories = [
  "Tümü",
  "Genel",
  "Delege",
  "Ekip",
  "PR",
  "Saha",
  "Press",
  "IT",
  "Finans",
  "İK",
] as const;

function matchesCategory(
  category: (typeof categories)[number],
  title: string,
  body: string,
  authorLabel: string,
) {
  if (category === "Tümü") return true;
  const text = `${title} ${body} ${authorLabel}`.toLocaleLowerCase("tr-TR");
  if (category === "Genel") return true;
  return text.includes(category.toLocaleLowerCase("tr-TR"));
}

export default function DuyurularPage() {
  const { site, siteError } = usePublicSiteData();
  const [activeCategory, setActiveCategory] =
    useState<(typeof categories)[number]>("Tümü");

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of categories) {
      map[cat] = site.announcements.filter((a) =>
        matchesCategory(cat, a.title, a.body, a.authorLabel),
      ).length;
    }
    return map;
  }, [site.announcements]);

  const filtered = useMemo(
    () =>
      site.announcements.filter((a) =>
        matchesCategory(activeCategory, a.title, a.body, a.authorLabel),
      ),
    [site.announcements, activeCategory],
  );

  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="announcements-title"
        >
          <div className="section-label">
            <span>GÜNCEL</span>
            <span>DUYURULAR</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">MEDIANEXT ZİRVESİ</p>
              <h1 id="announcements-title">
                Tüm <span>duyurular.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Başvuru tarihleri, program güncellemeleri ve departman
              bilgilendirmelerini kategoriye göre filtreleyebilirsin.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "28px",
            }}
            role="tablist"
            aria-label="Duyuru kategorileri"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={
                  activeCategory === cat
                    ? "button button-dark"
                    : "button"
                }
                onClick={() => setActiveCategory(cat)}
                style={{ padding: "8px 14px", fontSize: "0.85rem" }}
              >
                {cat} ({counts[cat] ?? 0})
              </button>
            ))}
          </div>

          {siteError ? (
            <p role="status">{siteError}</p>
          ) : filtered.length === 0 ? (
            <div className="contact-card">
              <span className="contact-card-label">{activeCategory}</span>
              <strong>Henüz bu kategoride duyuru bulunmuyor.</strong>
              <span className="contact-card-note">
                Yeni duyurular yayımlandığında burada otomatik olarak listelenecek.
              </span>
            </div>
          ) : (
            <div className="contact-grid">
              {filtered.map((item) => (
                <article className="contact-card" key={item.id}>
                  <span className="contact-card-label">
                    {new Date(item.createdAt).toLocaleDateString("tr-TR")}
                    {item.authorLabel ? ` · ${item.authorLabel}` : ""}
                  </span>
                  <strong>{item.title}</strong>
                  <span className="contact-card-note">{item.body}</span>
                </article>
              ))}
            </div>
          )}

          <p className="contact-footer-note">
            <Link href="/basvuru">Başvuru sayfasına git ↗</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
