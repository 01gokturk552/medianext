"use client";

import Link from "next/link";
import { ApplicationForm, DepartmentPicker, formatDeadline } from "@/components/application-form";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import {
  applicationDepartments,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

export function BasvuruIndexPage() {
  const { site } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section className="applications section-wrap page-hero" aria-labelledby="apply-title">
          <div className="section-label">
            <span>02 / KATILIM</span>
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
              <strong>{formatDeadline(site.settings.applicationDeadline)}</strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">EKİP / 01 — 05</span>
              <h3>Ekibin parçası ol.</h3>
              <p>
                Sana en uygun departmanı seç. Her ekip için ayrı sorularla
                kendi sayfasından başvurunu tamamla.
              </p>
              <p className="application-private-note">
                Toplam başvuru sayacı yalnızca yönetim panelinde görüntülenir.
              </p>
            </div>
            <DepartmentPicker />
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

  return (
    <>
      <SiteHeader />

      <main>
        <section className="applications section-wrap page-hero" aria-labelledby="apply-title">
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
              <strong>{formatDeadline(site.settings.applicationDeadline)}</strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">
                DEPARTMAN / {department}
              </span>
              <h3>{departmentInfo.name}</h3>
              <p>{departmentInfo.description}</p>
              <p className="application-private-note">
                Farklı bir departman için{" "}
                <Link href="/basvuru">başvuru sayfasından</Link> seçim
yapabilirsin.
              </p>
            </div>
            <ApplicationForm
              site={site}
              siteError={siteError}
              department={department}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
