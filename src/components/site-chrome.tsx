"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
};

const iconProps = {
  width: 20,
  height: 20,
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
    href: "/",
    label: "Ana sayfa",
    icon: (
      <svg {...iconProps}>
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
      </svg>
    ),
  },
  {
    href: "/hakkimizda",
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
    href: "/program",
    label: "Program",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>
    ),
  },
  {
    href: "/ekipler",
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

const adminIcon = (
  <svg {...iconProps}>
    <path d="M12 3l7 4v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V7l7-4Z" />
  </svg>
);

const applyIcon = (
  <svg {...iconProps}>
    <path d="M7 17 17 7" />
    <path d="M9 7h8v8" />
  </svg>
);

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminAllowed, setAdminAllowed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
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
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
      <nav
        className={menuOpen ? "site-nav is-open" : "site-nav"}
        id="site-nav"
        aria-label="Ana menü"
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            data-label={link.label}
            title={link.label}
            aria-label={link.label}
            aria-current={pathname === link.href ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-icon">{link.icon}</span>
            <span className="nav-label">{link.label}</span>
          </Link>
        ))}
        {adminAllowed && (
          <Link
            className="nav-admin"
            href="/admin"
            data-label="Admin panel"
            title="Admin panel"
            aria-label="Admin panel"
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-icon">{adminIcon}</span>
            <span className="nav-label">Admin panel</span>
          </Link>
        )}
        <Link
          className="nav-cta"
          href="/basvuru"
          data-label="Başvur"
          title="Başvur"
          aria-label="Başvur"
          onClick={() => setMenuOpen(false)}
        >
          <span className="nav-icon">{applyIcon}</span>
          <span className="nav-label">Başvur</span>
        </Link>
      </nav>
      <nav className="mobile-bottom-bar" aria-label="Hızlı erişim">
        <Link
          href="/basvuru"
          aria-current={pathname.startsWith("/basvuru") ? "page" : undefined}
        >
          <span className="nav-icon">{applyIcon}</span>
          <span>Başvur</span>
        </Link>
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <span className="nav-icon">{navLinks[0].icon}</span>
          <span>Ana</span>
        </Link>
        <Link
          href="/duyurular"
          aria-current={pathname.startsWith("/duyurular") ? "page" : undefined}
        >
          <span className="nav-icon">{navLinks[2].icon}</span>
          <span>Duyuru</span>
        </Link>
        <Link
          href="/program"
          aria-current={pathname.startsWith("/program") ? "page" : undefined}
        >
          <span className="nav-icon">{navLinks[3].icon}</span>
          <span>Program</span>
        </Link>
        <Link
          href="/feedback"
          aria-current={pathname.startsWith("/feedback") ? "page" : undefined}
        >
          <svg {...iconProps}>
            <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />
          </svg>
          <span>Puanla</span>
        </Link>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg {...iconProps}>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <span>Menü</span>
        </button>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="wordmark footer-wordmark" href="/" aria-label="MediaNext ana sayfa">
        <Image
          className="brand-logo"
          src="/medianext-logo.png"
          alt="MediaNext Zirvesi"
          width={768}
          height={768}
        />
      </Link>
      <span className="footer-caption">FİKİRLERİN BULUŞMA NOKTASI.</span>
      <Link className="back-top" href="/">
        BAŞA DÖN ↑
      </Link>
      <span className="copyright">© MEDIANEXT ZİRVESİ</span>
      <nav aria-label="Alt menü" style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
        <Link className="back-top" href="/basvuru/takip">Başvuru Takip</Link>
        <Link className="back-top" href="/feedback">Geri Bildirim</Link>
        <Link className="back-top" href="/soru-kutusu">Soru Kutusu</Link>
        <Link className="back-top" href="/sss">SSS</Link>
        <Link className="back-top" href="/aydinlatma">Aydınlatma Metni</Link>
        <Link className="back-top" href="/gizlilik">Gizlilik</Link>
      </nav>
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
    </footer>
  );
}
