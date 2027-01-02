"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { usePublicSiteData } from "@/components/use-public-site";

type NavItem = {
  href: string;
  sectionId?: string;
  label: string;
  icon: ReactNode;
};

const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
};

const navLinks: NavItem[] = [
  {
    href: "/hakkimizda",
    sectionId: "hakkimizda",
    label: "Hakkımızda",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <circle cx="12" cy="7.5" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    href: "/ekipler",
    sectionId: "ekipler",
    label: "Ekipler",
    icon: (
      <svg {...iconProps}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 19a6 6 0 0 1 12 0" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M15.5 14a5 5 0 0 1 5.5 5" />
      </svg>
    ),
  },
  {
    href: "/program",
    sectionId: "program",
    label: "Program",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>
    ),
  },
  {
    href: "/duyurular",
    label: "Duyurular",
    icon: (
      <svg {...iconProps}>
        <path d="M4 11v2a2 2 0 0 0 2 2h2l5 4V5L8 9H6a2 2 0 0 0-2 2Z" />
        <path d="M17 9a4 4 0 0 1 0 6" />
      </svg>
    ),
  },
  {
    href: "/sss",
    label: "SSS",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2 1-1.2 1.8" />
        <circle cx="12" cy="16.5" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    href: "/iletisim",
    label: "İletişim",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
];

const homeIcon = (
  <svg {...iconProps}>
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5 9.5V20h14V9.5" />
  </svg>
);

const applyIcon = (
  <svg {...iconProps}>
    <path d="M7 17 17 7" />
    <path d="M9 7h8v8" />
  </svg>
);

const overlayQuickLinks = [
  { href: "/basvuru", label: "Başvuru Yap" },
  { href: "/basvuru/takip", label: "Başvuru Takip" },
  { href: "/feedback", label: "Geri Bildirim" },
  { href: "/soru-kutusu", label: "Soru Kutusu" },
  { href: "/aydinlatma", label: "Aydınlatma Metni" },
  { href: "/gizlilik", label: "Gizlilik" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminAllowed, setAdminAllowed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const pathname = usePathname();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/panel-access", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return { allowed: false };
        return (await response.json()) as { allowed?: boolean };
      })
      .then((data) => setAdminAllowed(Boolean(data.allowed)))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }
    const ids = ["hakkimizda", "program", "konusmacilar", "sponsorlar"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isNavActive = (link: NavItem) => {
    if (pathname === "/" && link.sectionId && activeSection === link.sectionId) {
      return true;
    }
    return pathname === link.href || pathname.startsWith(`${link.href}/`);
  };

  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <Link
          className="wordmark"
          href="/"
          aria-label="MediaNext ana sayfa"
          title="MediaNext Zirvesi"
        >
          <Image
            className="brand-logo"
            src="/medianext-logo.png"
            alt="MediaNext Zirvesi"
            width={768}
            height={768}
            priority
          />
          <span className="brand-text">
            MEDIANEXT<small>ZİRVESİ</small>
          </span>
        </Link>

        <nav className="site-nav-desktop" aria-label="Ana menü">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isNavActive(link) ? "nav-link is-active" : "nav-link"}
              aria-current={isNavActive(link) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          {adminAllowed && (
            <Link className="nav-admin" href="/admin">
              Admin
            </Link>
          )}
          <Link className="nav-cta" href="/basvuru">
            Başvur <span aria-hidden="true">↗</span>
          </Link>
          <button
            className={menuOpen ? "menu-toggle is-open" : "menu-toggle"}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="fullscreen-menu"
            aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        id="fullscreen-menu"
        className={menuOpen ? "nav-overlay is-open" : "nav-overlay"}
        aria-hidden={!menuOpen}
      >
        <div className="nav-overlay-inner">
          <div className="nav-overlay-primary">
            <p className="eyebrow">MEDIANEXT ZİRVESİ · 2027</p>
            <Link href="/" onClick={() => setMenuOpen(false)}>
              <span>00</span> Ana Sayfa
            </Link>
            {navLinks.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span> {link.label}
              </Link>
            ))}
            {adminAllowed && (
              <Link href="/admin" onClick={() => setMenuOpen(false)}>
                <span>07</span> Admin Panel
              </Link>
            )}
          </div>
          <div className="nav-overlay-secondary">
            <p className="eyebrow">HIZLI ERİŞİM</p>
            <div className="nav-overlay-quick">
              {overlayQuickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label} <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
            <div className="nav-overlay-contact">
              <p className="eyebrow">İLETİŞİM</p>
              <a href="mailto:medianextzirve@gmail.com">
                medianextzirve@gmail.com
              </a>
              <a
                href="https://www.instagram.com/medianext.zirve/"
                target="_blank"
                rel="noreferrer"
              >
                Instagram · @medianext.zirve ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <nav className="mobile-bottom-bar" aria-label="Hızlı erişim">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <span className="nav-icon">{homeIcon}</span>
          <span>Ana</span>
        </Link>
        <Link
          href="/program"
          aria-current={pathname.startsWith("/program") ? "page" : undefined}
        >
          <span className="nav-icon">{navLinks[2].icon}</span>
          <span>Program</span>
        </Link>
        <Link
          href="/duyurular"
          aria-current={pathname.startsWith("/duyurular") ? "page" : undefined}
        >
          <span className="nav-icon">{navLinks[3].icon}</span>
          <span>Duyuru</span>
        </Link>
        <Link
          href="/basvuru"
          aria-current={pathname.startsWith("/basvuru") ? "page" : undefined}
        >
          <span className="nav-icon">{applyIcon}</span>
          <span>Başvur</span>
        </Link>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="fullscreen-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg {...iconProps}>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <span>Menü</span>
        </button>
      </nav>
    </>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const { site } = usePublicSiteData();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-top">
        <Link
          className="wordmark footer-wordmark"
          href="/"
          aria-label="MediaNext ana sayfa"
        >
          <Image
            className="brand-logo"
            src="/medianext-logo.png"
            alt="MediaNext Zirvesi"
            width={768}
            height={768}
          />
          <span className="brand-text">
            MEDIANEXT<small>ZİRVESİ</small>
          </span>
        </Link>
        <span className="footer-caption">
          FİKİRLERİN BULUŞMA NOKTASI · {site.settings.eventDate.toLocaleUpperCase("tr-TR")}
        </span>
        {pathname === "/" ? (
          <button
            type="button"
            className="back-top-btn"
            onClick={handleBackToTop}
          >
            BAŞA DÖN ↑
          </button>
        ) : (
          <Link className="back-top-btn" href="/#anasayfa">
            BAŞA DÖN ↑
          </Link>
        )}
      </div>

      <div className="site-footer-grid">
        <div className="footer-col">
          <h3>ZİRVE</h3>
          <ul>
            <li><Link href="/hakkimizda">Hakkımızda</Link></li>
            <li><Link href="/ekipler">Ekipler</Link></li>
            <li><Link href="/program">Program</Link></li>
            <li><Link href="/duyurular">Duyurular</Link></li>
            <li><Link href="/sss">Sıkça Sorulan Sorular</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>KATILIM</h3>
          <ul>
            <li><Link href="/basvuru">Başvuru Yap</Link></li>
            <li><Link href="/basvuru/takip">Başvuru Takip</Link></li>
            <li><Link href="/feedback">Geri Bildirim</Link></li>
            <li><Link href="/soru-kutusu">Soru Kutusu</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>ULAŞIM</h3>
          <p className="footer-address">
            {site.settings.venue}
          </p>
          <a
            className="footer-inline-link"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.settings.venue)}`}
            target="_blank"
            rel="noreferrer"
          >
            Haritada aç ↗
          </a>
        </div>
        <div className="footer-col">
          <h3>İLETİŞİM</h3>
          <ul>
            <li>
              <a href="mailto:medianextzirve@gmail.com">
                medianextzirve@gmail.com
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/medianext.zirve/"
                target="_blank"
                rel="noreferrer"
              >
                Instagram · @medianext.zirve ↗
              </a>
            </li>
            <li><Link href="/iletisim">İletişim Formu</Link></li>
            <li><Link href="/aydinlatma">Aydınlatma Metni</Link></li>
            <li><Link href="/gizlilik">Gizlilik Politikası</Link></li>
          </ul>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span className="copyright">© 2027 MEDIANEXT ZİRVESİ · Tüm hakları saklıdır.</span>
        <span className="footer-credit">
          Site tasarımı &amp; geliştirme:{" "}
          <a
            href="https://www.instagram.com/membeers/"
            target="_blank"
            rel="noreferrer"
          >
            Members Ekibi ↗
          </a>
        </span>
      </div>
    </footer>
  );
}
