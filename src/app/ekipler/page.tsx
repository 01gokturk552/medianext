import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  applicationDepartmentIds,
  applicationDepartments,
} from "@/lib/content-types";

export const metadata: Metadata = {
  title: "Ekipler | MediaNext Zirvesi",
  description:
    "MediaNext Zirvesi departmanları, sorumluluk alanları ve başvuru bağlantıları.",
};

const teamIds = applicationDepartmentIds.filter((id) => id !== "DELEGE");

export default function EkiplerPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="teams-title"
        >
          <div className="section-label">
            <span>ORGANİZASYON</span>
            <span>{teamIds.length} DEPARTMAN</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">MEDIANEXT EKİPLERİ</p>
              <h1 id="teams-title">
                Departmanları <span>keşfet.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Zirveyi hayata geçiren {teamIds.length} departmanın görev
              alanlarını inceleyip doğrudan ilgili ekibe başvurabilirsin.
            </p>
          </div>

          <div className="department-grid">
            {teamIds.map((id) => {
              const dept = applicationDepartments[id];
              return (
                <Link
                  className="department-card"
                  href={`/ekipler/${id.toLowerCase()}`}
                  key={id}
                >
                  <span className="department-code">{id}</span>
                  <span className="department-option-copy">
                    <strong>{dept.name}</strong>
                    <small>{dept.description}</small>
                  </span>
                  <span className="department-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
