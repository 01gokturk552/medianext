"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  CarouselControls,
  PersonCarousel,
  scrollCarousel,
} from "@/components/people-carousel";
import { usePublicSiteData } from "@/components/use-public-site";
import type { PublicSiteData } from "@/lib/content-types";

function AnnouncementsPhone({
  announcements,
  activities,
  siteError,
}: {
  announcements: PublicSiteData["announcements"];
  activities: PublicSiteData["activities"];
  siteError: string;
}) {
  return (
    <aside className="phone-stage" aria-label="ELİS ÇALIŞTAY duyuruları">
      <div className="phone-glow" aria-hidden="true" />
      <div className="iphone">
        <div className="iphone-screen">
          <div className="dynamic-island" aria-hidden="true" />
          <div className="phone-status-bar">
            <span>9:41</span><span aria-hidden="true">● ▮ ▰</span>
          </div>
          <div className="phone-announcements-header">
            <span className="phone-announcements-title">Duyurular</span>
            <span className="phone-announcements-count">
              {String(announcements.length).padStart(2, "0")}
            </span>
          </div>
          <div className="phone-announcements">
            {siteError ? (
              <p className="phone-announcement-empty" role="status">
                {siteError}
              </p>
            ) : announcements.length === 0 && activities.length === 0 ? (
              <p className="phone-announcement-empty">
                Yeni duyurular burada paylaşılacak.
              </p>
            ) : (
              <>
                {announcements.map((announcement) => (
                  <article className="phone-announcement" key={announcement.id}>
                    <time dateTime={announcement.createdAt}>
                      {new Date(announcement.createdAt).toLocaleDateString(
                        "tr-TR",
                      )}
                    </time>
                    <h3>{announcement.title}</h3>
                    {announcement.authorLabel && (
                      <span className="phone-announcement-author">
                        {announcement.authorLabel}
                      </span>
                    )}
                    <p>{announcement.body}</p>
                  </article>
                ))}
                {activities.map((activity) => (
                  <article className="phone-announcement phone-activity" key={activity.id}>
                    <time dateTime={activity.createdAt}>
                      {new Date(activity.createdAt).toLocaleDateString("tr-TR")}
                    </time>
                    <span className="phone-activity-badge">{activity.action}</span>
                    <p>{activity.description}</p>
                    <small className="phone-activity-actor">
                      {activity.actor}
                      {activity.department ? ` · ${activity.department}` : ""}
                    </small>
                  </article>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
      <p className="phone-caption">
        <span className="live-dot" /> ELİS ÇALIŞTAY'DAN · CANLI DUYURULAR
      </p>
    </aside>
  );
}

export default function PublicHome() {
  const { site, siteError } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="hero home-hero"
          id="anasayfa"
          aria-labelledby="hero-title"
        >
          <div className="hero-topline">
            <span className="eyebrow">
              <span className="live-dot" /> YARATICILIK · İLHAM · KEŞFETME
            </span>
            <span className="hero-edition">
              YENİ NESİL ÇALIŞTAY <span>№ 01</span>
            </span>
          </div>
          <div className="hero-main home-hero-main">
            <div className="hero-copy home-hero-copy">
              <p className="hero-kicker">FİKİRLERİN PARLADIĞI YER</p>
              <h1 id="hero-title">
                ELİS
                <br /> <span>ÇALIŞTAY</span>
              </h1>
              <p className="hero-description">
                Sınırları kırarak, yeni yollar açarak ve birlikte yaratıcı
                bir gelecek inşa etmek için bir araya geliyoruz.
              </p>
              <div className="event-details">
                <div className="event-detail">
                  <span>TARİH</span>
                  <strong>{site.settings.eventDate}</strong>
                </div>
                <div className="event-detail">
                  <span>LOKASYON</span>
                  <strong>{site.settings.venue}</strong>
                </div>
              </div>
              <div className="hero-actions">
                <Link className="button button-dark" href="/basvuru">
                  Ekibe başvur <span aria-hidden="true">↘</span>
                </Link>
                <Link className="text-link" href="/ekip">
                  Ekibimizle tanış <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <AnnouncementsPhone
              announcements={site.announcements}
              activities={site.activities}
              siteError={siteError}
            />
          </div>
          <div className="hero-footer">
            <span className="event-fact">
              <span>TARİH</span>
              <strong>{site.settings.eventDate}</strong>
            </span>
            <span className="event-fact hero-venue-fact">
              <span>MEKÂN</span>
              <strong>{site.settings.venue}</strong>
            </span>
            <a className="scroll-hint" href="#komisyonlar">
              AŞAĞI KAYDIR <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <div className="ticker" aria-label="ELİS ÇALIŞTAY">
          <div className="ticker-track" aria-hidden="true">
            <span>YENİ FİKİRLER</span>
            <b>◆</b>
            <span>YENİ SESLER</span>
            <b>◆</b>
            <span>YARATICILIK</span>
            <b>◆</b>
            <span>YENİ FİKİRLER</span>
            <b>◆</b>
            <span>YENİ SESLER</span>
            <b>◆</b>
            <span>YARATICILIK</span>
            <b>◆</b>
          </div>
        </div>

        <section
          className="commissions section-wrap"
          id="komisyonlar"
          aria-labelledby="commissions-title"
        >
          <div className="section-label">
            <span>02 / KOMİSYONLAR</span>
            <span>ETKİNLİK YÖNETİMİ</span>
          </div>
          <div className="commissions-intro">
            <div>
              <p className="eyebrow">KOMİSYONLARIMIZ</p>
              <h2 id="commissions-title">
                Her komisyon
                <br />
                <span>kendi alanında.</span>
              </h2>
            </div>
            <div className="commissions-copy">
              <p>
                ELİS ÇALIŞTAY'ın her yönünü yöneten profesyonel komisyonlarımız
                ile tanışın.
              </p>
              <a
                className="underlined-link"
                href="#ekip"
              >
                Ekip yapısını gör <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div className="commission-grid">
            <div className="commission-card">
              <span className="card-index">01</span>
              <h3>Program Komisyonu</h3>
              <p>Etkinlik programını, konuşmacıları ve atölyeleri planlayan komisyon.</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </div>
            <div className="commission-card">
              <span className="card-index">02</span>
              <h3>İletişim Komisyonu</h3>
              <p>Dış ilişkiler, sponsorluklar ve medya iletişiminden sorumlu komisyon.</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </div>
            <div className="commission-card">
              <span className="card-index">03</span>
              <h3>Teknik Komisyon</h3>
              <p>Ses, ışık ve sahne düzenlemelerinden sorumlu teknik ekip.</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </div>
            <div className="commission-card">
              <span className="card-index">04</span>
              <h3>Konaklama Komisyonu</h3>
              <p>Katılımcı konaklaması ve lojistik koordinasyonundan sorumlu komisyon.</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </div>
            <div className="commission-card">
              <span className="card-index">05</span>
              <h3>Güvenlik Komisyonu</h3>
              <p>Etkinlik güvenliği ve acil durum yönetiminden sorumlu komisyon.</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </div>
            <div className="commission-card">
              <span className="card-index">06</span>
              <h3>Sosyal Medya Komisyonu</h3>
              <p>Sosyal medya içerikleri ve dijital pazarlamadan sorumlu komisyon.</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </div>
          </div>
        </section>

        <section
          className="speakers-section section-wrap"
          id="konusmacilar"
          aria-labelledby="speakers-title"
        >
          <div className="section-label">
            <span>03 / SAHNEDE</span>
            <span>FİKİRLERİYLE İZ BIRAKANLAR</span>
          </div>
          <div className="carousel-heading">
            <div>
              <p className="eyebrow">YENİ SESLER, GÜÇLÜ FİKİRLER</p>
              <h2 id="speakers-title">
                Konuşmacılar<span>.</span>
              </h2>
            </div>
            <CarouselControls target="speaker-track" />
          </div>
          <PersonCarousel
            id="speaker-track"
            people={site.speakers}
            kind="speaker"
          />
        </section>

        <section
          className="sponsors section-wrap"
          id="sponsorlar"
          aria-labelledby="sponsors-title"
        >
          <div className="section-label">
            <span>04 / BİRLİKTE</span>
            <span>GÜCÜNÜ BİRLİKTELİKTEN AL</span>
          </div>
          <div className="sponsor-intro">
            <div>
              <p className="eyebrow">ORTAK GELECEĞE DESTEK VER</p>
              <h2 id="sponsors-title">
                İyi fikirler
                <br />
                <span>birlikte büyür.</span>
              </h2>
            </div>
            <div className="sponsor-copy">
              <p>
                ELİS ÇALIŞTAY'ın geleceğini şekillendiren markaları ve kurumlarıyla
                tanışmak için sabırsızlanıyoruz.
              </p>
              <a
                className="underlined-link"
                href={site.settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
              >
                İş birliği için iletişime geç <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div className="sponsor-carousel">
            <button
              type="button"
              className="carousel-button"
              aria-label="Önceki sponsorlar"
              onClick={() => scrollCarousel("sponsor-track", -1)}
            >
              ←
            </button>
            <div className="carousel-viewport">
              <div
                className="sponsor-track"
                id="sponsor-track"
                tabIndex={0}
                aria-label="ELİS ÇALIŞTAY sponsorları"
              >
                {site.sponsors.length === 0 ? (
                  <div className="sponsor-placeholder">
                    SPONSORLAR
                    <br />
                    <span>YAKINDA</span>
                  </div>
                ) : (
                  site.sponsors.map((sponsor) => (
                    <a
                      className="sponsor-placeholder"
                      key={sponsor.id}
                      href={sponsor.websiteUrl || undefined}
                      target={sponsor.websiteUrl ? "_blank" : undefined}
                      rel={sponsor.websiteUrl ? "noreferrer" : undefined}
                    >
                      {sponsor.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={sponsor.logoUrl} alt={sponsor.name} />
                      ) : (
                        sponsor.name
                      )}
                    </a>
                  ))
                )}
              </div>
            </div>
            <button
              type="button"
              className="carousel-button"
              aria-label="Sonraki sponsorlar"
              onClick={() => scrollCarousel("sponsor-track", 1)}
            >
              →
            </button>
          </div>
        </section>

        <section
          className="closing-cta"
          aria-labelledby="closing-title"
        >
          <p className="eyebrow">17–18 NİSAN 2027 · BAĞCILAR</p>
          <h2 id="closing-title">
            Gelecek burada
            <br />
            şekilleniyor<span>.</span>
          </h2>
          <Link className="button button-light" href="/basvuru">
            ELİS ÇALIŞTAY ekibine katıl <span aria-hidden="true">↗</span>
          </Link>
          <span className="closing-asterisk" aria-hidden="true">
            ✳
          </span>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
