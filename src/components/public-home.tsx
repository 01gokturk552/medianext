"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  CarouselControls,
  PersonCarousel,
  scrollCarousel,
} from "@/components/people-carousel";
import { usePublicSiteData } from "@/components/use-public-site";

const instagramPosts = [
  { code: "Dgp7o6XieFh", url: "https://www.instagram.com/p/Dgp7o6XieFh/" },
  { code: "Dgp7lZsCe2s", url: "https://www.instagram.com/p/Dgp7lZsCe2s/" },
  { code: "Dgp7gVMi-dD", url: "https://www.instagram.com/p/Dgp7gVMi-dD/" },
];

function InstagramPhone({ profileUrl }: { profileUrl: string }) {
  return (
    <>
      <aside className="phone-stage" aria-label="MediaNext Instagram gönderileri">
        <div className="phone-glow" aria-hidden="true" />
        <div className="iphone">
          <div className="iphone-screen">
            <div className="dynamic-island" aria-hidden="true" />
            <div className="phone-status-bar">
              <span>9:41</span><span aria-hidden="true">● ▮ ▰</span>
            </div>
            <div className="instagram-profile-header">
              <span className="instagram-avatar" aria-hidden="true">M</span>
              <div className="instagram-profile-copy">
                <strong>medianext.zirve</strong>
                <small>MediaNext Zirvesi · Bağcılar</small>
              </div>
              <a
                className="instagram-profile-link"
                href={profileUrl}
                target="_blank"
                rel="noreferrer"
              >
                Profil ↗
              </a>
            </div>
            <div className="instagram-grid">
              {instagramPosts.map((post) => (
                <a
                  className="instagram-cell"
                  key={post.code}
                  href={post.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="MediaNext Instagram gönderisi"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://www.instagram.com/p/${post.code}/media/?size=m`}
                    alt="MediaNext Instagram gönderisi"
                    loading="lazy"
                  />
                </a>
              ))}
            </div>
            <a
              className="instagram-all-posts"
              href={profileUrl}
              target="_blank"
              rel="noreferrer"
            >
              Instagram’da tüm gönderileri gör ↗
            </a>
          </div>
        </div>
        <p className="phone-caption">
          <span className="live-dot" /> @medianext.zirve · CANLI INSTAGRAM
        </p>
      </aside>
    </>
  );
}

export default function PublicHome() {
  const { site, siteError } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section className="hero home-hero" id="anasayfa" aria-labelledby="hero-title">
          <div className="hero-topline">
            <span className="eyebrow">
              <span className="live-dot" /> MEDYA · İLETİŞİM · YARATICILIK
            </span>
            <span className="hero-edition">
              YENİ NESİL BULUŞMA <span>№ 01</span>
            </span>
          </div>
          <div className="hero-main home-hero-main">
            <div className="hero-copy home-hero-copy">
              <p className="hero-kicker">FİKİRLERİN BULUŞMA NOKTASI</p>
              <h1 id="hero-title">
                Medyanın
                <br /> sonraki <span>hali.</span>
              </h1>
              <p className="hero-description">
                Değişen dünyayı birlikte okumak, yeni hikâyeler kurmak ve
                geleceğin medyasını konuşmak için bir araya geliyoruz.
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
              <section
                className="hero-announcements"
                id="duyurular"
                aria-labelledby="announcements-title"
              >
                <div className="hero-announcements-heading">
                  <div>
                    <p className="eyebrow">MEDIANEXT’TEN</p>
                    <h2 id="announcements-title">
                      Duyurular<span>.</span>
                    </h2>
                  </div>
                  <span className="announcement-count">
                    {String(site.announcements.length).padStart(2, "0")}
                  </span>
                </div>
                {siteError ? (
                  <p className="announcement-empty" role="status">
                    {siteError}
                  </p>
                ) : site.announcements.length === 0 ? (
                  <p className="announcement-empty">
                    Yeni duyurular burada paylaşılacak.
                  </p>
                ) : (
                  <div className="announcement-list">
                    {site.announcements.slice(0, 3).map((announcement) => (
                      <article className="announcement-item" key={announcement.id}>
                        <time dateTime={announcement.createdAt}>
                          {new Date(announcement.createdAt).toLocaleDateString(
                            "tr-TR",
                          )}
                        </time>
                        <div>
                          <h3>{announcement.title}</h3>
                          <p>{announcement.body}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
              <div className="hero-actions">
                <Link className="button button-dark" href="/basvuru">
                  Ekibe başvur <span aria-hidden="true">↘</span>
                </Link>
                <Link className="text-link" href="/ekip">
                  Ekibimizle tanış <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <InstagramPhone profileUrl={site.settings.instagramUrl} />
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
            <a className="scroll-hint" href="#hakkimizda">
              AŞAĞI KAYDIR <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <div className="ticker" aria-label="MediaNext Zirvesi">
          <div className="ticker-track" aria-hidden="true">
            <span>YENİ FİKİRLER</span>
            <b>✳</b>
            <span>YENİ SESLER</span>
            <b>✳</b>
            <span>YENİ MEDYA</span>
            <b>✳</b>
            <span>YENİ FİKİRLER</span>
            <b>✳</b>
            <span>YENİ SESLER</span>
            <b>✳</b>
            <span>YENİ MEDYA</span>
            <b>✳</b>
          </div>
        </div>

        <section
          className="about section-wrap"
          id="hakkimizda"
          aria-labelledby="about-title"
        >
          <div className="section-label">
            <span>01 / HAKKIMIZDA</span>
            <span>MEDIANEXT ZİRVESİ</span>
          </div>
          <div className="about-grid">
            <h2 id="about-title">
              Medya değişiyor.
              <br />
              <span>Biz de.</span>
            </h2>
            <div className="about-copy">
              <p>
                MediaNext; medya, iletişim ve yaratıcı endüstrilerin bugünüyle
                yarınını buluşturan yeni nesil bir zirve.
              </p>
              <p>
                Farklı disiplinlerden insanları aynı masada bir araya getiriyor;
                değişimi yalnızca izlemek değil, ona yön vermek için alan
                açıyoruz.
              </p>
              <Link className="underlined-link" href="/basvuru">
                Bu buluşmanın parçası ol <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div className="about-stats" aria-label="Zirve başlıkları">
            <div>
              <span className="stat-number">01</span>
              <span className="stat-caption">Yeni bakış açıları</span>
            </div>
            <div>
              <span className="stat-number">02</span>
              <span className="stat-caption">Gerçek bağlantılar</span>
            </div>
            <div>
              <span className="stat-number">03</span>
              <span className="stat-caption">Ortak bir gelecek</span>
            </div>
            <span className="stat-aside">
              BİRLİKTE
              <br /> İLERİYE →
            </span>
          </div>
        </section>

        <section
          className="speakers-section section-wrap"
          id="konusmacilar"
          aria-labelledby="speakers-title"
        >
          <div className="section-label">
            <span>02 / SAHNEDE</span>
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
            <span>03 / BİRLİKTE</span>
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
                MediaNext’in geleceği şekillendiren markaları ve kurumlarıyla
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
                aria-label="MediaNext sponsorları"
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

        <section className="closing-cta" aria-labelledby="closing-title">
          <p className="eyebrow">17–18 NİSAN 2027 · BAĞCILAR</p>
          <h2 id="closing-title">
            Gelecek burada
            <br />
            şekilleniyor<span>.</span>
          </h2>
          <Link className="button button-light" href="/basvuru">
            MediaNext ekibine katıl <span aria-hidden="true">↗</span>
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
