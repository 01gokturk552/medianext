"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import { formatDeadline } from "@/components/application-form";

export default function DelegasyonPage() {
  const { site } = usePublicSiteData();
  const isOpen = site.settings.controls?.delegationOpen ?? true;

  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="delegation-title"
        >
          <div className="section-label">
            <span>KATILIM / DELEGASYON</span>
            <span>TOPLU BAŞVURU</span>
          </div>
          <div className="applications-heading">
            <h2 id="delegation-title">
              Delegasyon
              <br />
              <span>başvurusu.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>

          {!isOpen ? (
            <div className="contact-card" style={{ maxWidth: "600px" }}>
              <span className="contact-card-label">KAPALI</span>
              <strong>Delegasyon başvuruları şu anda kapalı.</strong>
              <span className="contact-card-note">
                Yeni dönem duyurularını{" "}
                <Link href="/duyurular">duyurular sayfasından</Link> takip
                edebilirsin.
              </span>
            </div>
          ) : (
            <div className="contact-card" style={{ maxWidth: "640px" }}>
              <span className="contact-card-label">OKUL / KURUM GRUBU</span>
              <strong>Toplu (Delegasyon) Katılım Başvurusu</strong>
              <span className="contact-card-note" style={{ display: "block", marginTop: "8px" }}>
                Okul veya kulüp olarak toplu katılım başvurusu yapmak için{" "}
                <Link href="/iletisim">İletişim formumuzdan</Link> “Sponsorluk /
                İş birliği” veya “Genel iletişim” konusuyla okul adı ve kişi
                sayısını iletebilirsiniz.
              </span>
              <div style={{ display: "flex", gap: "12px", marginTop: "18px", flexWrap: "wrap" }}>
                <Link className="button button-dark" href="/iletisim">
                  İletişim formuna git ↗
                </Link>
                <Link className="button" href="/basvuru">
                  ← Başvurulara dön
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
