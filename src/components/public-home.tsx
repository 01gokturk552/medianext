"use client";

import Link from "next/link";
import { CountdownTimer } from "@/components/countdown-timer";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  CarouselControls,
  PersonCarousel,
  scrollCarousel,
} from "@/components/people-carousel";
import { usePublicSiteData } from "@/components/use-public-site";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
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
    <aside className="phone-stage" aria-label="MediaNext duyuruları">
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
        <span className="live-dot" /> MEDIANEXT’TEN · CANLI DUYURULAR
      </p>
    </aside>
  );
}

export default function PublicHome() {
  const { site, siteError } = usePublicSiteData();
  const [setHeroRef, heroVisible] = useScrollReveal(0.05, "fade");
  const [setAboutRef, aboutVisible] = useScrollReveal(0.1, "slide-up");
  const [setSpeakersRef, speakersVisible] = useScrollReveal(0.1, "slide-up");
  const [setSponsorsRef, sponsorsVisible] = useScrollReveal(0.1, "slide-up");
  const [setCtaRef, ctaVisible] = useScrollReveal(0.1, "scale");

  return (
    <>
      <SiteHeader />

      <main>
        <section
          ref={setHeroRef}
          className={`hero home-hero ${heroVisible ? 'is-visible' : ''} reveal-fade`}
          id="anasayfa"
          aria-labelledby="hero-title"
        >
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
              <div className="hero-actions">
                <Link className="button button-dark" href="/basvuru">
                  Başvuru yap <span aria-hidden="true">↘</span>
                </Link>
                <Link className="text-link" href="/basvuru/takip">
                  Başvuru takip <span aria-hidden="true">↗</span>
                </Link>
                <Link className="text-link" href="/program">
                  Program <span aria-hidden="true">↗</span>
                </Link>
                <Link className="text-link" href="/duyurular">
                  Duyurular <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <CountdownTimer />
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
          ref={setAboutRef}
          className={`about section-wrap ${aboutVisible ? 'is-visible' : ''} reveal stagger-1`}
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
          ref={setSpeakersRef}
          className={`speakers-section section-wrap ${speakersVisible ? 'is-visible' : ''} reveal stagger-2`}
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
          ref={setSponsorsRef}
          className={`sponsors section-wrap ${sponsorsVisible ? 'is-visible' : ''} reveal stagger-3`}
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

        <section
          ref={setCtaRef}
          className={`closing-cta ${ctaVisible ? 'is-visible' : ''} reveal-scale stagger-4`}
          aria-labelledby="closing-title"
        >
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
