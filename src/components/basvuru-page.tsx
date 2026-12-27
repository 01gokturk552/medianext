"use client";

import Link from "next/link";
import {
  ApplicationForm,
  DepartmentPicker,
  formatDeadline,
} from "@/components/application-form";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import {
  applicationDepartments,
  applicationDepartmentIds,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

export function BasvuruIndexPage() {
  const { site } = usePublicSiteData();
  const controls = site.settings.controls;
  const closedDepartments = controls?.closedDepartments ?? [];
  const openTeamCount = applicationDepartmentIds.filter(
    (id) => id !== "DELEGE" && !closedDepartments.includes(id),
  ).length;
  const showEkip = site.settings.applicationOpen && openTeamCount > 0;
  const showDelege = controls?.delegateOpen !== false;
  const showDelegasyon = controls?.delegationOpen !== false;
  const hasAnyOpen = showEkip || showDelege || showDelegasyon;

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>02 / KATILIM</span>
            <span>BAŞVURU TÜRÜNÜ SEÇ</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              Bu hikâyede
              <br />
              senin de <span>yerin var.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-type-grid">
            <Link className="application-type-card" href="/basvuru/ekip">
              <span className="application-number">
                EKİP / 01 — {String(Math.max(openTeamCount, 0)).padStart(2, "0")}
                <span className={`status-badge ${showEkip ? "is-open" : "is-closed"}`}>
                  {showEkip ? "AÇIK" : "KAPALI"}
                </span>
              </span>
              <h3>Ekip başvurusu</h3>
              <p>
                MediaNext’i hayata geçiren ekibin bir parçası olmak için
                departmanını seç ve kendi sayfandan başvurunu tamamla.
              </p>
              <span className="card-link">
                {showEkip ? "Departman seç" : "Durumu gör"}{" "}
                <span aria-hidden="true">↗</span>
              </span>
            </Link>
            <Link className="application-type-card" href="/basvuru/delege">
              <span className="application-number">
                DELEGE / BİREYSEL
                <span className={`status-badge ${showDelege ? "is-open" : "is-closed"}`}>
                  {showDelege ? "AÇIK" : "KAPALI"}
                </span>
              </span>
              <h3>Delege başvurusu</h3>
              <p>
                Etkinlik delegesi olarak sahnede ve katılımcı deneyiminde yer
                almak için başvurunu tamamla.
              </p>
              <span className="card-link">
                {showDelege ? "Başvur" : "Durumu gör"}{" "}
                <span aria-hidden="true">↗</span>
              </span>
            </Link>
            <Link className="application-type-card" href="/basvuru/delegasyon">
              <span className="application-number">
                DELEGASYON / OKUL
                <span className={`status-badge ${showDelegasyon ? "is-open" : "is-closed"}`}>
                  {showDelegasyon ? "AÇIK" : "KAPALI"}
                </span>
              </span>
              <h3>Delegasyon başvurusu</h3>
              <p>
                Okul veya topluluk olarak 5–20 kişilik toplu delegasyon
                başvurusu yapmak için formu doldur.
              </p>
              <span className="card-link">
                {showDelegasyon ? "Başvur" : "Durumu gör"}{" "}
                <span aria-hidden="true">↗</span>
              </span>
            </Link>
          </div>
          <div className="contact-card" style={{ marginTop: "20px", maxWidth: "640px" }}>
            <span className="contact-card-label">TAKİP &amp; QR KOD</span>
            <strong>Başvuru durumunu kontrol et</strong>
            <span className="contact-card-note" style={{ display: "block", marginTop: "6px" }}>
              Başvuru sonrası verilen takip koduyla değerlendirme durumunu ve
              kabul edildiğinde giriş QR kodlarını (delegasyonda kişi başı ayrı)
              görüntüleyebilirsin.
            </span>
            <Link
              className="button button-dark"
              href="/basvuru/takip"
              style={{ marginTop: "14px", width: "fit-content" }}
            >
              Başvuru Takip Sayfası ↗
            </Link>
          </div>
          <p className="application-note">
            <span className="live-dot" /> Başvurular yalnızca değerlendirme
            amacıyla kullanılır.
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

export function BasvuruEkipPage() {
  const { site } = usePublicSiteData();
  const closedDepartments = site.settings.controls?.closedDepartments ?? [];
  const openTeamCount = applicationDepartmentIds.filter(
    (id) => id !== "DELEGE" && !closedDepartments.includes(id),
  ).length;
  const ekipOpen = site.settings.applicationOpen && openTeamCount > 0;

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>KATILIM / EKİP</span>
            <span>DEPARTMANINI SEÇ</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              Bu hikâyede
              <br />
              senin de <span>yerin var.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">
                EKİP / {String(openTeamCount).padStart(2, "0")} AÇIK DEPARTMAN
              </span>
              <h3>Ekibin parçası ol.</h3>
              <p>
                Sana en uygun departmanı seç. Her ekip için ayrı sorularla
                kendi sayfasından başvurunu tamamla.
              </p>
              <p className="application-private-note">
                <Link href="/basvuru">← Başka bir başvuru türü seç</Link>
              </p>
              <p className="application-private-note">
                Toplam başvuru sayacı yalnızca yönetim panelinde
                görüntülenir.
              </p>
            </div>
            {ekipOpen ? (
              <DepartmentPicker closedDepartments={closedDepartments} />
            ) : (
              <div className="application-policy-note">
                Ekip başvuruları şu anda açık değil.
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

export function BasvuruDelegePage() {
  const { site, siteError } = usePublicSiteData();
  const departmentInfo = applicationDepartments.DELEGE;
  const delegateOpen = site.settings.controls?.delegateOpen !== false;

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>KATILIM / DELEGE</span>
            <span>{departmentInfo.name.toLocaleUpperCase("tr-TR")}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              {departmentInfo.name}
              <br />
              <span>başvurusu yap.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">DELEGE / BİREYSEL</span>
              <h3>{departmentInfo.name}</h3>
              <p>{departmentInfo.description}</p>
              <p className="application-private-note">
                Ekip başvurusu için{" "}
                <Link href="/basvuru/ekip">departman seçim sayfasına</Link>{" "}
                dönebilirsin.
              </p>
            </div>
            {delegateOpen ? (
              <ApplicationForm
                site={site}
                siteError={siteError}
                department="DELEGE"
              />
            ) : (
              <div className="application-policy-note">
                Delege başvuruları şu anda kapalı.
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

export function BasvuruDepartmentPage({
  department,
}: {
  department: ApplicationDepartmentId;
}) {
  const { site, siteError } = usePublicSiteData();
  const departmentInfo = applicationDepartments[department];
  const isClosed =
    site.settings.controls?.closedDepartments?.includes(department) ?? false;

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>KATILIM / {department}</span>
            <span>{departmentInfo.name.toLocaleUpperCase("tr-TR")}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              {departmentInfo.name}
              <br />
              <span>departmanına başvur.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">DEPARTMAN / {department}</span>
              <h3>{departmentInfo.name}</h3>
              <p>{departmentInfo.description}</p>
              <p className="application-private-note">
                Farklı bir departman için{" "}
                <Link href="/basvuru/ekip">departman seçim sayfasından</Link>{" "}
                seçim yapabilirsin.
              </p>
            </div>
            {isClosed ? (
              <div className="application-policy-note">
                Bu departmanın başvuruları şu anda kapalı.
              </div>
            ) : (
              <ApplicationForm
                site={site}
                siteError={siteError}
                department={department}
              />
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
