"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

export default function IletisimPage() {
  const { site } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="contact-title"
        >
          <div className="section-label">
            <span>İLETİŞİM</span>
            <span>MEDIANEXT ZİRVESİ</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">BİZİMLE İLETİŞİME GEÇ</p>
              <h1 id="contact-title">
                Birlikte
                <br />
                <span>konuşalım.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Soruların, iş birliği önerilerin veya etkinlik detayları için
              aşağıdaki kanallardan bize ulaşabilirsin.
            </p>
          </div>
          <div className="contact-grid">
            <a
              className="contact-card"
              href={site.settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-card-label">INSTAGRAM</span>
              <strong>@elis.calistay</strong>
              <span className="contact-card-note">
                Güncel duyurular ve gönderiler için profilimizi takip et ↗
              </span>
            </a>
            <div className="contact-card">
              <span className="contact-card-label">TARİH</span>
              <strong>{site.settings.eventDate}</strong>
              <span className="contact-card-note">
                ELİS ÇALIŞTAY Zirvesi etkinlik günleri
              </span>
            </div>
            <div className="contact-card">
              <span className="contact-card-label">MEKÂN</span>
              <strong>{site.settings.venue}</strong>
              <span className="contact-card-note">
                Etkinlik adresi ve katılımcı bilgilendirmesi
              </span>
            </div>
            <Link className="contact-card" href="/basvuru">
              <span className="contact-card-label">EKİP BAŞVURUSU</span>
              <strong>Departmanını seç ↗</strong>
              <span className="contact-card-note">
                ELİS ÇALIŞTAY ekibine katılmak için başvuru sayfamızı kullan
              </span>
            </Link>
          </div>
          <p className="contact-footer-note">
            İş birliği ve sponsorluk talepleri için Instagram üzerinden direct
            mesaj gönderebilir veya ekibimizin bir parçası olmak için{" "}
            <Link href="/basvuru">başvuru sayfamızı</Link> ziyaret
            edebilirsin.
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
