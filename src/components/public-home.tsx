"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import {
  applicationDepartments,
  applicationDepartmentIds,
  initialPublicSiteData,
  type ApplicationDepartmentId,
  type PublicSiteData,
} from "@/lib/content-types";

type ApplicationForm = {
  fullName: string;
  email: string;
  schoolOrWorkplace: string;
  department: ApplicationDepartmentId;
  departmentAnswers: Record<string, string>;
  motivation: string;
  privacyAccepted: boolean;
  website: string;
};

const emptyApplication: ApplicationForm = {
  fullName: "",
  email: "",
  schoolOrWorkplace: "",
  department: "PR",
  departmentAnswers: {},
  motivation: "",
  privacyAccepted: false,
  website: "",
};

const instagramPosts = [
  "https://www.instagram.com/p/Dgp7o6XieFh/",
  "https://www.instagram.com/p/Dgp7lZsCe2s/",
  "https://www.instagram.com/p/Dgp7gVMi-dD/",
];

function scrollCarousel(id: string, direction: number) {
  const track = document.getElementById(id);
  if (!track) return;
  const card = track.firstElementChild;
  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  const distance = card
    ? card.getBoundingClientRect().width + gap
    : track.clientWidth * 0.8;
  track.scrollBy({ left: direction * distance, behavior: "smooth" });
}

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
            <div className="instagram-topbar">
              <span className="instagram-wordmark">Instagram</span>
              <a className="instagram-profile-link" href={profileUrl} target="_blank" rel="noreferrer">
                Profili aç ↗
              </a>
            </div>
            <div className="instagram-posts">
              {instagramPosts.map((postUrl) => (
                <iframe
                  className="instagram-embed"
                  key={postUrl}
                  src={`${postUrl}embed/`}
                  title="MediaNext Instagram gönderisi"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="encrypted-media; picture-in-picture"
                />
              ))}
            </div>
            <a className="instagram-all-posts" href={profileUrl} target="_blank" rel="noreferrer">
              Instagram’da tüm gönderileri gör ↗
            </a>
          </div>
        </div>
        <p className="phone-caption"><span className="live-dot" /> GERÇEK INSTAGRAM GÖNDERİLERİ</p>
      </aside>
    </>
  );
}

function CarouselControls({ target }: { target: string }) {
  return (
    <div className="carousel-controls">
      <button type="button" className="carousel-button" aria-label="Öncekiler" onClick={() => scrollCarousel(target, -1)}>←</button>
      <button type="button" className="carousel-button" aria-label="Sonrakiler" onClick={() => scrollCarousel(target, 1)}>→</button>
    </div>
  );
}

function PersonCarousel({
  id,
  people,
  kind,
}: {
  id: string;
  people: PublicSiteData["team"];
  kind: "team" | "speaker";
}) {
  if (people.length === 0) {
    return <p className="carousel-note">{kind === "team" ? "Ekip üyeleri" : "Konuşmacılar"} yönetim panelinden eklendikçe burada yer alacak.</p>;
  }

  return (
    <div className="carousel-viewport">
      <div className="carousel-track" id={id} tabIndex={0} aria-label={kind === "team" ? "MediaNext ekip üyeleri" : "MediaNext konuşmacıları"}>
        {people.map((person, index) => (
          <article className="person-card" key={person.id}>
            <div className={`person-placeholder ${kind === "speaker" && index % 2 === 0 ? "placeholder-gray" : index % 2 === 0 ? "placeholder-red" : "placeholder-dark"}`}>
              {person.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={person.imageUrl} alt={person.name} />
              ) : <span>{person.name.slice(0, 1).toUpperCase()}</span>}
              <i>{String(index + 1).padStart(2, "0")}</i>
            </div>
            <div className="person-meta"><h3>{person.name}</h3><span>{person.title}</span></div>
          </article>
        ))}
      </div>
    </div>
  );
}

function formatDeadline(value: string) {
  if (!value) return "Yakında açıklanacak";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Yakında açıklanacak";
  return date.toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short" });
}

export default function PublicHome() {
  const [site, setSite] = useState<PublicSiteData>(initialPublicSiteData);
  const [siteError, setSiteError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [application, setApplication] = useState<ApplicationForm>(emptyApplication);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/site", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const content: unknown = await response.json();
        if (!response.ok) {
          const message = typeof content === "object" && content !== null && "error" in content && typeof content.error === "string"
            ? content.error
            : "Site içeriği yüklenemedi.";
          throw new Error(message);
        }
        return content as PublicSiteData;
      })
      .then((content) => {
        setSite(content);
        setSiteError("");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSiteError(error instanceof Error ? error.message : "Site içeriği yüklenemedi.");
      });

    return () => controller.abort();
  }, []);

  const canSubmitApplication =
    !siteError &&
    site.settings.applicationOpen &&
    Boolean(site.settings.applicationPolicyUrl);
  const selectedDepartment = applicationDepartments[application.department];

  function updateApplication(
    field: "fullName" | "email" | "schoolOrWorkplace" | "motivation" | "website",
    value: string,
  ) {
    setApplication((current) => ({ ...current, [field]: value }));
  }

  function updatePrivacyAccepted(value: boolean) {
    setApplication((current) => ({ ...current, privacyAccepted: value }));
  }

  function selectApplicationDepartment(department: ApplicationDepartmentId) {
    setApplication((current) => ({
      ...current,
      department,
      departmentAnswers: {},
    }));
    setApplicationError("");
    setApplicationMessage("");
  }

  function updateDepartmentAnswer(field: string, value: string) {
    setApplication((current) => ({
      ...current,
      departmentAnswers: {
        ...current.departmentAnswers,
        [field]: value,
      },
    }));
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setApplicationError("");
    setApplicationMessage("");

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(application),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result && typeof result.error === "string"
          ? result.error
          : "Başvuru gönderilemedi.";
        throw new Error(message);
      }

      setApplication(emptyApplication);
      setApplicationMessage("Başvurun alındı. İlgin için teşekkür ederiz.");
    } catch (error) {
      setApplicationError(error instanceof Error ? error.message : "Başvuru gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#anasayfa" aria-label="MediaNext ana sayfa">
          <Image className="brand-logo" src="/medianext-logo.png" alt="MediaNext Zirvesi" width={768} height={768} priority />
        </a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="site-nav" aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setMenuOpen((open) => !open)}>
          <span /><span />
        </button>
        <nav className={menuOpen ? "site-nav is-open" : "site-nav"} id="site-nav" aria-label="Ana menü">
          <a href="#hakkimizda" onClick={() => setMenuOpen(false)}>Zirve hakkında</a>
          <a href="#basvuru" onClick={() => setMenuOpen(false)}>Ekip başvurusu</a>
          <a href="#duyurular" onClick={() => setMenuOpen(false)}>Duyurular</a>
          <a href="#ekibimiz" onClick={() => setMenuOpen(false)}>Ekibimiz</a>
          <a className="nav-cta" href="#basvuru" onClick={() => setMenuOpen(false)}>Başvur <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <main>
        <section className="hero home-hero" id="anasayfa" aria-labelledby="hero-title">
          <div className="hero-topline">
            <span className="eyebrow"><span className="live-dot" /> MEDYA · İLETİŞİM · YARATICILIK</span>
            <span className="hero-edition">YENİ NESİL BULUŞMA <span>№ 01</span></span>
          </div>
          <div className="hero-main home-hero-main">
            <div className="hero-copy home-hero-copy">
              <p className="hero-kicker">FİKİRLERİN BULUŞMA NOKTASI</p>
              <h1 id="hero-title">Medyanın<br />sonraki <span>hali.</span></h1>
              <p className="hero-description">Değişen dünyayı birlikte okumak, yeni hikâyeler kurmak ve geleceğin medyasını konuşmak için bir araya geliyoruz.</p>
              <div className="event-details">
                <div className="event-detail"><span>TARİH</span><strong>{site.settings.eventDate}</strong></div>
                <div className="event-detail"><span>LOKASYON</span><strong>{site.settings.venue}</strong></div>
              </div>
              <section className="hero-announcements" id="duyurular" aria-labelledby="announcements-title">
                <div className="hero-announcements-heading">
                  <div><p className="eyebrow">MEDIANEXT’TEN</p><h2 id="announcements-title">Duyurular<span>.</span></h2></div>
                  <span className="announcement-count">{String(site.announcements.length).padStart(2, "0")}</span>
                </div>
                {siteError ? (
                  <p className="announcement-empty" role="status">{siteError}</p>
                ) : site.announcements.length === 0 ? (
                  <p className="announcement-empty">Yeni duyurular burada paylaşılacak.</p>
                ) : (
                  <div className="announcement-list">
                    {site.announcements.slice(0, 3).map((announcement) => (
                      <article className="announcement-item" key={announcement.id}>
                        <time dateTime={announcement.createdAt}>{new Date(announcement.createdAt).toLocaleDateString("tr-TR")}</time>
                        <div><h3>{announcement.title}</h3><p>{announcement.body}</p></div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
              <div className="hero-actions">
                <a className="button button-dark" href="#basvuru">Ekibe başvur <span aria-hidden="true">↘</span></a>
                <a className="text-link" href="#hakkimizda">Zirveyi keşfet <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <InstagramPhone profileUrl={site.settings.instagramUrl} />
          </div>
          <div className="hero-footer">
            <span className="event-fact"><span>TARİH</span><strong>{site.settings.eventDate}</strong></span>
            <span className="event-fact hero-venue-fact"><span>MEKÂN</span><strong>{site.settings.venue}</strong></span>
            <a className="scroll-hint" href="#hakkimizda">AŞAĞI KAYDIR <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <div className="ticker" aria-label="MediaNext Zirvesi">
          <div className="ticker-track" aria-hidden="true">
            <span>YENİ FİKİRLER</span><b>✳</b><span>YENİ SESLER</span><b>✳</b><span>YENİ MEDYA</span><b>✳</b>
            <span>YENİ FİKİRLER</span><b>✳</b><span>YENİ SESLER</span><b>✳</b><span>YENİ MEDYA</span><b>✳</b>
          </div>
        </div>

        <section className="about section-wrap" id="hakkimizda" aria-labelledby="about-title">
          <div className="section-label"><span>01 / HAKKIMIZDA</span><span>MEDIANEXT ZİRVESİ</span></div>
          <div className="about-grid">
            <h2 id="about-title">Medya değişiyor.<br /><span>Biz de.</span></h2>
            <div className="about-copy">
              <p>MediaNext; medya, iletişim ve yaratıcı endüstrilerin bugünüyle yarınını buluşturan yeni nesil bir zirve.</p>
              <p>Farklı disiplinlerden insanları aynı masada bir araya getiriyor; değişimi yalnızca izlemek değil, ona yön vermek için alan açıyoruz.</p>
              <a className="underlined-link" href="#basvuru">Bu buluşmanın parçası ol <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="about-stats" aria-label="Zirve başlıkları">
            <div><span className="stat-number">01</span><span className="stat-caption">Yeni bakış açıları</span></div>
            <div><span className="stat-number">02</span><span className="stat-caption">Gerçek bağlantılar</span></div>
            <div><span className="stat-number">03</span><span className="stat-caption">Ortak bir gelecek</span></div>
            <span className="stat-aside">BİRLİKTE<br />İLERİYE →</span>
          </div>
        </section>

        <section className="applications section-wrap" id="basvuru" aria-labelledby="apply-title">
          <div className="section-label"><span>02 / KATILIM</span><span>DEPARTMANINI SEÇ</span></div>
          <div className="applications-heading">
            <h2 id="apply-title">Bu hikâyede<br />senin de <span>yerin var.</span></h2>
            <div className="application-date"><span>SON BAŞVURU TARİHİ</span><strong>{formatDeadline(site.settings.applicationDeadline)}</strong></div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">EKİP / 01 — 05</span>
              <h3>Ekibin parçası ol.</h3>
              <p>Sana en uygun departmanı seç. Her ekip için ayrı sorularla başvurunu tamamla.</p>
              <p className="application-private-note">Toplam başvuru sayacı yalnızca yönetim panelinde görüntülenir.</p>
            </div>
            <form className="team-application-form" onSubmit={submitApplication}>
              <div className="department-picker form-wide" role="group" aria-label="Başvurmak istediğin departman">
                {applicationDepartmentIds.map((departmentId) => {
                  const department = applicationDepartments[departmentId];
                  const selected = application.department === departmentId;

                  return (
                    <button
                      className={selected ? "department-option is-selected" : "department-option"}
                      type="button"
                      key={departmentId}
                      aria-pressed={selected}
                      onClick={() => selectApplicationDepartment(departmentId)}
                    >
                      <span className="department-code">{departmentId}</span>
                      <span className="department-option-copy">
                        <strong>{department.name}</strong>
                        <small>{department.description}</small>
                      </span>
                      <span className="department-arrow" aria-hidden="true">↗</span>
                    </button>
                  );
                })}
              </div>
              <label>Ad soyad<input autoComplete="name" required minLength={2} maxLength={120} value={application.fullName} onChange={(event) => updateApplication("fullName", event.target.value)} /></label>
              <label>E-posta<input type="email" autoComplete="email" required maxLength={254} value={application.email} onChange={(event) => updateApplication("email", event.target.value)} /></label>
              <label className="form-wide">Okul / çalışma alanı<input required minLength={2} maxLength={160} value={application.schoolOrWorkplace} onChange={(event) => updateApplication("schoolOrWorkplace", event.target.value)} /></label>
              {selectedDepartment.fields.map((field) => (
                <label className="form-wide" key={field.key}>
                  {field.label}
                  {field.type === "textarea" ? (
                    <textarea
                      required={field.required}
                      minLength={field.minLength}
                      maxLength={field.maxLength}
                      rows={4}
                      placeholder={field.placeholder}
                      value={application.departmentAnswers[field.key] ?? ""}
                      onChange={(event) => updateDepartmentAnswer(field.key, event.target.value)}
                    />
                  ) : field.type === "select" ? (
                    <select
                      required={field.required}
                      value={application.departmentAnswers[field.key] ?? ""}
                      onChange={(event) => updateDepartmentAnswer(field.key, event.target.value)}
                    >
                      <option value="">Bir seçenek seç</option>
                      {field.options?.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      required={field.required}
                      minLength={field.minLength}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={application.departmentAnswers[field.key] ?? ""}
                      onChange={(event) => updateDepartmentAnswer(field.key, event.target.value)}
                    />
                  )}
                </label>
              ))}
              <label className="form-wide">Bu departmana neden başvuruyorsun?<textarea required minLength={20} maxLength={2000} rows={4} value={application.motivation} onChange={(event) => updateApplication("motivation", event.target.value)} /></label>
              <label className="honeypot-field" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={application.website} onChange={(event) => updateApplication("website", event.target.value)} /></label>
              <label className="privacy-consent form-wide">
                <input type="checkbox" required checked={application.privacyAccepted} onChange={(event) => updatePrivacyAccepted(event.target.checked)} disabled={!site.settings.applicationPolicyUrl} />
                <span>Başvurumun değerlendirilmesi için bilgilerimin işlenmesini kabul ediyorum.{" "}
                  {site.settings.applicationPolicyUrl && <a href={site.settings.applicationPolicyUrl} target="_blank" rel="noreferrer">Aydınlatma metnini oku</a>}
                </span>
              </label>
              {!site.settings.applicationPolicyUrl && <p className="application-policy-note form-wide">Başvuru formu, yönetim paneline aydınlatma metni bağlantısı eklenince açılacaktır.</p>}
              {!site.settings.applicationOpen && <p className="application-policy-note form-wide">Ekip başvuruları şu anda açık değil.</p>}
              {siteError && <p className="application-policy-note form-wide">{siteError}</p>}
              {applicationMessage && <p className="form-message success form-wide" role="status">{applicationMessage}</p>}
              {applicationError && <p className="form-message error form-wide" role="alert">{applicationError}</p>}
              <button className="button button-dark form-wide" type="submit" disabled={!canSubmitApplication || submitting}>
                {submitting ? "Gönderiliyor…" : `${application.department} departmanına başvur`} <span aria-hidden="true">↗</span>
              </button>
            </form>
          </div>
        </section>

        <section className="people section-wrap" id="ekibimiz" aria-labelledby="team-title">
          <div className="section-label"><span>03 / EKİBİMİZ</span><span>BİRLİKTE ÜRETENLER</span></div>
          <div className="carousel-heading">
            <div><p className="eyebrow">MEDIANEXT’İ HAYATA GEÇİRENLER</p><h2 id="team-title">Ekibimiz<span>.</span></h2></div>
            <CarouselControls target="team-track" />
          </div>
          <PersonCarousel id="team-track" people={site.team} kind="team" />
        </section>

        <section className="speakers-section section-wrap" id="konusmacilar" aria-labelledby="speakers-title">
          <div className="section-label"><span>04 / SAHNEDE</span><span>FİKİRLERİYLE İZ BIRAKANLAR</span></div>
          <div className="carousel-heading">
            <div><p className="eyebrow">YENİ SESLER, GÜÇLÜ FİKİRLER</p><h2 id="speakers-title">Konuşmacılar<span>.</span></h2></div>
            <CarouselControls target="speaker-track" />
          </div>
          <PersonCarousel id="speaker-track" people={site.speakers} kind="speaker" />
        </section>

        <section className="sponsors section-wrap" id="sponsorlar" aria-labelledby="sponsors-title">
          <div className="section-label"><span>05 / BİRLİKTE</span><span>GÜCÜNÜ BİRLİKTELİKTEN AL</span></div>
          <div className="sponsor-intro">
            <div><p className="eyebrow">ORTAK GELECEĞE DESTEK VER</p><h2 id="sponsors-title">İyi fikirler<br /><span>birlikte büyür.</span></h2></div>
            <div className="sponsor-copy">
              <p>MediaNext’in geleceği şekillendiren markaları ve kurumlarıyla tanışmak için sabırsızlanıyoruz.</p>
              <a className="underlined-link" href={site.settings.instagramUrl} target="_blank" rel="noreferrer">İş birliği için iletişime geç <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="sponsor-carousel">
            <button type="button" className="carousel-button" aria-label="Önceki sponsorlar" onClick={() => scrollCarousel("sponsor-track", -1)}>←</button>
            <div className="carousel-viewport">
              <div className="sponsor-track" id="sponsor-track" tabIndex={0} aria-label="MediaNext sponsorları">
                {site.sponsors.length === 0 ? (
                  <div className="sponsor-placeholder">SPONSORLAR<br /><span>YAKINDA</span></div>
                ) : site.sponsors.map((sponsor) => (
                  <a className="sponsor-placeholder" key={sponsor.id} href={sponsor.websiteUrl || undefined} target={sponsor.websiteUrl ? "_blank" : undefined} rel={sponsor.websiteUrl ? "noreferrer" : undefined}>
                    {sponsor.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={sponsor.logoUrl} alt={sponsor.name} />
                    ) : sponsor.name}
                  </a>
                ))}
              </div>
            </div>
            <button type="button" className="carousel-button" aria-label="Sonraki sponsorlar" onClick={() => scrollCarousel("sponsor-track", 1)}>→</button>
          </div>
        </section>

        <section className="closing-cta" aria-labelledby="closing-title">
          <p className="eyebrow">17–18 NİSAN 2027 · BAĞCILAR</p>
          <h2 id="closing-title">Gelecek burada<br />şekilleniyor<span>.</span></h2>
          <a className="button button-light" href="#basvuru">MediaNext ekibine katıl <span aria-hidden="true">↗</span></a>
          <span className="closing-asterisk" aria-hidden="true">✳</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#anasayfa" aria-label="MediaNext ana sayfa">
          <Image className="brand-logo" src="/medianext-logo.png" alt="MediaNext Zirvesi" width={768} height={768} />
        </a>
        <span className="footer-caption">FİKİRLERİN BULUŞMA NOKTASI.</span>
        <a className="back-top" href="#anasayfa">BAŞA DÖN ↑</a>
        <span className="copyright">© MEDIANEXT ZİRVESİ</span>
      </footer>
    </>
  );
}
