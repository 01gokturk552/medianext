"use client";

import Link from "next/link";
import { useState } from "react";
import { ShowcaseHero } from "@/components/showcase-hero";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  CarouselControls,
  PersonCarousel,
  scrollCarousel,
} from "@/components/people-carousel";
import { usePublicSiteData } from "@/components/use-public-site";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { programDays } from "@/lib/program-data";

export default function PublicHome() {
  const { site } = usePublicSiteData();
  const [tickerPaused, setTickerPaused] = useState(false);
  const [setAboutRef, aboutVisible] = useScrollReveal(0.05, "slide-up");
  const [setProgramRef, programVisible] = useScrollReveal(0.05, "slide-up");
  const [setSpeakersRef, speakersVisible] = useScrollReveal(0.05, "slide-up");
  const [setSponsorsRef, sponsorsVisible] = useScrollReveal(0.05, "slide-up");
  const [setCtaRef, ctaVisible] = useScrollReveal(0.05, "scale");

  const hasSpeakers = site.speakers.length > 0;
  const hasSponsors = site.sponsors.length > 0;

  return (
    <>
      <SiteHeader />

      <main className="is-home-main">
        <ShowcaseHero
          eventDate={site.settings.eventDate}
          venue={site.settings.venue}
        />

        <div className="ticker-wrap" aria-label="MediaNext Zirvesi">
          <div className={tickerPaused ? "ticker is-paused" : "ticker"}>
            <div className="ticker-track" aria-hidden="true">
              <span>YENİ FİKİRLER</span>
              <b>✳</b>
              <span>YENİ SESLER</span>
              <b>✳</b>
              <span>YENİ MEDYA</span>
              <b>✳</b>
              <span>{site.settings.eventDate.toLocaleUpperCase("tr-TR")}</span>
              <b>✳</b>
              <span>YENİ FİKİRLER</span>
              <b>✳</b>
              <span>YENİ SESLER</span>
              <b>✳</b>
              <span>YENİ MEDYA</span>
              <b>✳</b>
              <span>{site.settings.eventDate.toLocaleUpperCase("tr-TR")}</span>
              <b>✳</b>
            </div>
          </div>
          <button
            type="button"
            className="ticker-toggle"
            aria-label={tickerPaused ? "Kayan şeridi başlat" : "Kayan şeridi duraklat"}
            onClick={() => setTickerPaused((paused) => !paused)}
          >
            {tickerPaused ? "▶" : "❚❚"}
          </button>
        </div>

        <section
          ref={setAboutRef}
          className={`about section-wrap ${aboutVisible ? "is-visible" : ""} reveal`}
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
              <Link className="underlined-link" href="/hakkimizda">
                Hikâyemizi keşfet <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div className="about-stats" aria-label="Zirve başlıkları">
            <div>
              <span className="stat-number">02</span>
              <span className="stat-caption">Gün süren zirve deneyimi</span>
            </div>
            <div>
              <span className="stat-number">06</span>
              <span className="stat-caption">Aktif organizasyon departmanı</span>
            </div>
            <div>
              <span className="stat-number">01</span>
              <span className="stat-caption">Ortak medya ekosistemi</span>
            </div>
            <span className="stat-aside">
              BİRLİKTE
              <br /> İLERİYE →
            </span>
          </div>
        </section>

        <section
          ref={setProgramRef}
          className={`schedule-section section-wrap ${programVisible ? "is-visible" : ""} reveal`}
          id="program"
          aria-labelledby="schedule-title"
        >
          <div className="section-label">
            <span>02 / PROGRAM</span>
            <span>İKİ GÜNLÜK AKIŞ</span>
          </div>
          <div className="section-split-head">
            <h2 id="schedule-title">
              Etkinlik <span>akışı.</span>
            </h2>
            <div className="section-split-action">
              <p>
                Söyleşiler, paneller, atölyeler ve fuaye buluşmalarıyla iki güne
                yayılan MediaNext deneyimi.
              </p>
              <Link className="underlined-link" href="/program">
                Tam programı aç &amp; PDF kaydet <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <div className="schedule-grid">
            {programDays.map((day, idx) => (
              <article
                className={idx === 1 ? "schedule-card is-offset" : "schedule-card"}
                key={day.id}
              >
                <header className="schedule-card-head">
                  <div>
                    <span className="schedule-day-tag">{day.dayNumber}</span>
                    <h3>{day.dateLabel}</h3>
                  </div>
                  <small>{day.subtitle}</small>
                </header>
                <ul className="schedule-rows">
                  {day.sessions.map((session) => (
                    <li
                      className={`schedule-row is-${session.kind}`}
                      key={`${day.id}-${session.time}`}
                    >
                      <time>{session.time}</time>
                      <div>
                        <strong>{session.title}</strong>
                        <p>{session.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section
          ref={setSpeakersRef}
          className={`speakers-section section-wrap ${speakersVisible ? "is-visible" : ""} reveal`}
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
            {hasSpeakers && <CarouselControls target="speaker-track" />}
          </div>
          <PersonCarousel
            id="speaker-track"
            people={site.speakers}
            kind="speaker"
          />
        </section>

        <section
          ref={setSponsorsRef}
          className={`sponsors section-wrap ${sponsorsVisible ? "is-visible" : ""} reveal`}
          id="sponsorlar"
          aria-labelledby="sponsors-title"
        >
          <div className="section-label">
            <span>04 / BİRLİKTE</span>
            <span>MARKALAR VE KURUMLAR</span>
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
              <Link className="underlined-link" href="/iletisim">
                İş birliği için iletişime geç <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          {hasSponsors ? (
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
                  {site.sponsors.map((sponsor) => (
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
                  ))}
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
          ) : (
            <div className="empty-showcase-card empty-showcase-compact">
              <span className="empty-showcase-tag">SPONSORLUK &amp; DESTEK</span>
              <h3>Sponsor ve paydaş markalarımız yakında açıklanacak.</h3>
              <p>
                Zirvede yer almak, fuaye standı açmak veya içerik ortağı olmak için
                doğrudan iletişim formundan bize ulaşabilirsiniz.
              </p>
            </div>
          )}
        </section>

        <section
          ref={setCtaRef}
          className={`closing-cta ${ctaVisible ? "is-visible" : ""} reveal-scale`}
          aria-labelledby="closing-title"
        >
          <p className="eyebrow">
            {site.settings.eventDate.toLocaleUpperCase("tr-TR")} · BAĞCILAR
          </p>
          <h2 id="closing-title">
            Gelecek burada
            <br />
            şekilleniyor<span>.</span>
          </h2>
          <div className="closing-cta-actions">
            <Link className="button button-light" href="/basvuru">
              Başvuru yap <span aria-hidden="true">↗</span>
            </Link>
            <Link className="button button-outline-light" href="/iletisim">
              İletişime geç
            </Link>
          </div>
          <span className="closing-asterisk" aria-hidden="true">
            ✳
          </span>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
