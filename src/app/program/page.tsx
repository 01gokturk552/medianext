"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import { programDays } from "@/lib/program-data";

export default function ProgramPage() {
  const { site } = usePublicSiteData();
  const [viewMode, setViewMode] = useState<string>("all");

  const visibleDays =
    viewMode === "all"
      ? programDays
      : programDays.filter((day) => day.id === viewMode);

  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="program-title"
        >
          <div className="section-label">
            <span>TAKVİM</span>
            <span>ETKİNLİK PROGRAMI</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                {site.settings.eventDate.toLocaleUpperCase("tr-TR")}
              </p>
              <h1 id="program-title">
                Etkinlik <span>programı.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              İki günlük zirve akışını yan yana veya gün bazlı inceleyebilir,
              PDF olarak kaydedebilir ya da yazdırabilirsin.
            </p>
          </div>

          <div className="program-toolbar">
            <div className="program-tabs" role="tablist" aria-label="Program görünümü">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "all"}
                className={viewMode === "all" ? "button button-dark" : "button button-subtle"}
                onClick={() => setViewMode("all")}
              >
                2 Gün Yan Yana
              </button>
              {programDays.map((day) => (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === day.id}
                  className={viewMode === day.id ? "button button-dark" : "button button-subtle"}
                  onClick={() => setViewMode(day.id)}
                >
                  {day.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="button button-subtle"
              onClick={() => window.print()}
            >
              PDF olarak kaydet / yazdır ↗
            </button>
          </div>

          <div className={visibleDays.length === 2 ? "schedule-grid" : "schedule-grid is-single"}>
            {visibleDays.map((day, idx) => (
              <article
                className={
                  visibleDays.length === 2 && idx === 1
                    ? "schedule-card is-offset"
                    : "schedule-card"
                }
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

          <p className="contact-footer-note">
            Konuşmacı isimleri ve kesin saatler{" "}
            <Link href="/duyurular">duyurular sayfasından</Link> paylaşılacaktır.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
