"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ShowcaseSlide = {
  id: string;
  tabLabel: string;
  eyebrow: string;
  title: string;
  watermark: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  glowPosition: string;
  accentTint: string;
};

const slides: ShowcaseSlide[] = [
  {
    id: "baskanlar",
    tabLabel: "BAŞKANLAR",
    eyebrow: "YÖNETİM VE KOORDİNASYON",
    title: "BAŞKANLAR",
    watermark: "MN",
    description:
      "MediaNext Zirvesi’nin vizyonunu, ekipler arası koordinasyonunu ve tüm sahne deneyimini yöneten lider ekip.",
    ctaLabel: "Ekibi keşfet",
    ctaHref: "/ekip",
    glowPosition: "76% 36%",
    accentTint: "rgba(158, 218, 254, 0.28)",
  },
  {
    id: "pr",
    tabLabel: "PR",
    eyebrow: "HALKLA İLİŞKİLER VE İLETİŞİM",
    title: "PR",
    watermark: "PR",
    description:
      "Zirvenin sesini, sosyal medya hikâyesini ve katılımcılarla kurulan tüm iletişimi tasarlayan yaratıcı ekip.",
    ctaLabel: "PR ekibini gör",
    ctaHref: "/ekipler/pr",
    glowPosition: "72% 44%",
    accentTint: "rgba(125, 200, 255, 0.30)",
  },
  {
    id: "saha",
    tabLabel: "SAHA",
    eyebrow: "SAHA OPERASYONLARI",
    title: "SAHA",
    watermark: "SH",
    description:
      "Karşılamadan kulise, salon düzeninden fuaye akışına etkinliğin her noktasında aktif saha ekibi.",
    ctaLabel: "Saha ekibini gör",
    ctaHref: "/ekipler/saha",
    glowPosition: "78% 50%",
    accentTint: "rgba(104, 186, 250, 0.28)",
  },
  {
    id: "press",
    tabLabel: "PRESS",
    eyebrow: "FOTOĞRAF, VİDEO VE BASIN",
    title: "PRESS",
    watermark: "PS",
    description:
      "Her anı kadraja alan, zirve atmosferini fotoğraf, video ve anlık içeriklerle belgeleyen medya ekibi.",
    ctaLabel: "Press ekibini gör",
    ctaHref: "/ekipler/press",
    glowPosition: "74% 38%",
    accentTint: "rgba(158, 218, 254, 0.32)",
  },
  {
    id: "it",
    tabLabel: "IT",
    eyebrow: "YAZILIM, TASARIM VE TEKNİK",
    title: "IT",
    watermark: "IT",
    description:
      "Web altyapısı, QR giriş sistemleri, görsel kimlik ve sahne teknolojilerini hayata geçiren ekip.",
    ctaLabel: "IT ekibini gör",
    ctaHref: "/ekipler/it",
    glowPosition: "70% 42%",
    accentTint: "rgba(116, 198, 255, 0.30)",
  },
  {
    id: "finans",
    tabLabel: "FİNANS",
    eyebrow: "SPONSORLUK VE BÜTÇE",
    title: "FİNANS",
    watermark: "FN",
    description:
      "Marka iş birlikleri, sponsorluk görüşmeleri ve sürdürülebilir bütçe planlamasını yürüten ekip.",
    ctaLabel: "Finans ekibini gör",
    ctaHref: "/ekipler/finans",
    glowPosition: "77% 46%",
    accentTint: "rgba(140, 210, 252, 0.26)",
  },
  {
    id: "ik",
    tabLabel: "İK",
    eyebrow: "İNSAN KAYNAKLARI",
    title: "İK",
    watermark: "İK",
    description:
      "Başvuru değerlendirme, takım uyumu ve departman içi iletişim kültürünü güçlendiren ekip.",
    ctaLabel: "İK ekibini gör",
    ctaHref: "/ekipler/ik",
    glowPosition: "73% 40%",
    accentTint: "rgba(158, 218, 254, 0.28)",
  },
];

function GlobeBadge({ label, active }: { label: string; active: boolean }) {
  return (
    <span className={active ? "showcase-globe is-active" : "showcase-globe"} aria-hidden="true">
      <svg viewBox="0 0 80 80" fill="none">
        <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="2.2" opacity="0.9" />
        <ellipse cx="40" cy="40" rx="16" ry="32" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
        <ellipse cx="40" cy="40" rx="32" ry="13" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
        <line x1="8" y1="40" x2="72" y2="40" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
      </svg>
      <strong>{label}</strong>
    </span>
  );
}

function MiniGlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9" />
      <line x1="3.5" y1="12" x2="20.5" y2="12" />
      <line x1="5.2" y1="7.8" x2="18.8" y2="7.8" />
      <line x1="5.2" y1="16.2" x2="18.8" y2="16.2" />
    </svg>
  );
}

export function ShowcaseHero({ eventDate, venue }: { eventDate: string; venue: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const active = slides[activeIndex];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  function step(delta: number) {
    setActiveIndex((prev) => (prev + delta + count) % count);
  }

  return (
    <section
      className="ina-showcase"
      id="anasayfa"
      aria-label="MediaNext ekip vitrini"
    >
      <div
        className="ina-showcase-bg"
        style={{
          backgroundImage: `radial-gradient(circle at ${active.glowPosition}, ${active.accentTint} 0%, rgba(18, 52, 108, 0.34) 28%, rgba(3, 8, 17, 0.96) 66%)`,
        }}
        aria-hidden="true"
      />
      <div className="ina-showcase-scrim" aria-hidden="true" />
      <div className="ina-showcase-watermark" key={`wm-${active.id}`} aria-hidden="true">
        <svg className="ina-watermark-globe" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="200" r="170" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="200" cy="200" rx="88" ry="170" stroke="currentColor" strokeWidth="1.1" />
          <ellipse cx="200" cy="200" rx="170" ry="70" stroke="currentColor" strokeWidth="1.1" />
          <line x1="30" y1="200" x2="370" y2="200" stroke="currentColor" strokeWidth="1" />
          <line x1="200" y1="30" x2="200" y2="370" stroke="currentColor" strokeWidth="1" />
        </svg>
        <span>{active.watermark}</span>
      </div>

      <div className="ina-showcase-content">
        <div className="ina-showcase-copy" key={active.id}>
          <p className="ina-eyebrow">
            <MiniGlobeIcon />
            <span>{active.eyebrow}</span>
          </p>
          <h1>{active.title}</h1>
          <p className="ina-desc">{active.description}</p>
          <div className="ina-cta-row">
            <Link className="ina-pill-btn" href={active.ctaHref}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              <span>{active.ctaLabel}</span>
            </Link>
            <Link className="ina-ghost-link" href="/basvuru">
              Başvur ↗
            </Link>
          </div>
          <p className="ina-meta-line">
            {eventDate} · {venue}
          </p>
        </div>

        <button
          type="button"
          className="ina-pause-btn"
          aria-label={paused ? "Geçişleri başlat" : "Geçişleri duraklat"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? "▶" : "❚❚"}
        </button>
      </div>

      <div className="ina-showcase-dock">
        <div className="ina-progress-track" aria-hidden="true">
          <div
            className="ina-progress-fill"
            style={{
              width: `${100 / count}%`,
              transform: `translateX(${activeIndex * 100}%)`,
            }}
          />
        </div>

        <div className="ina-tabs-row">
          <button
            type="button"
            className="ina-arrow-btn"
            aria-label="Önceki ekip"
            onClick={() => step(-1)}
          >
            ‹
          </button>

          <div className="ina-tabs" role="tablist" aria-label="MediaNext ekipleri">
            {slides.map((slide, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={isActive ? "ina-tab is-active" : "ina-tab"}
                  onClick={() => setActiveIndex(index)}
                >
                  <GlobeBadge
                    label={slide.id === "baskanlar" ? "BŞK" : slide.tabLabel}
                    active={isActive}
                  />
                  <span>{slide.tabLabel}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="ina-arrow-btn"
            aria-label="Sonraki ekip"
            onClick={() => step(1)}
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
