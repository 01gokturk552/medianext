"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const days = [
  {
    id: "gun-1",
    label: "1. Gün · 17 Nisan 2027",
    sessions: [
      {
        time: "09:00 – 09:45",
        title: "Kayıt ve Karşılama",
        detail: "Yaka kartı teslimi ve katılımcı giriş kontrolü.",
      },
      {
        time: "10:00 – 10:45",
        title: "Açılış Konuşması",
        detail: "MediaNext Zirvesi açılışı ve günün akışı bilgilendirmesi.",
      },
      {
        time: "11:00 – 12:30",
        title: "1. Oturum",
        detail: "Konuşmacı ve başlık detayları yakında açıklanacak.",
      },
      {
        time: "12:30 – 13:45",
        title: "Öğle Arası ve Networking",
        detail: "Katılımcı ve ekipler arası tanışma alanı.",
      },
      {
        time: "14:00 – 16:30",
        title: "Öğleden Sonra Oturumları & Atölyeler",
        detail: "Detaylı konuşmacı takvimi güncellenecek.",
      },
    ],
  },
  {
    id: "gun-2",
    label: "2. Gün · 18 Nisan 2027",
    sessions: [
      {
        time: "09:30 – 10:00",
        title: "2. Gün Giriş ve Hazırlık",
        detail: "Salon yerleşimi ve günün özet akışı.",
      },
      {
        time: "10:00 – 12:00",
        title: "Sabah Oturumu ve Panel",
        detail: "Konuşmacı kadrosu duyurularla paylaşılacak.",
      },
      {
        time: "12:00 – 13:15",
        title: "Öğle Arası",
        detail: "Dinlenme ve stant alanı ziyaretleri.",
      },
      {
        time: "13:30 – 15:30",
        title: "Kapanış Oturumu",
        detail: "Değerlendirme, teşekkür ve hatıra fotoğrafı.",
      },
      {
        time: "15:30 – 16:15",
        title: "Kapanış ve Katılım Belgeleri",
        detail: "Sertifika bilgilendirmesi ve uğurlama.",
      },
    ],
  },
] as const;

export default function ProgramPage() {
  const [activeDay, setActiveDay] = useState<string>(days[0].id);
  const current = days.find((d) => d.id === activeDay) ?? days[0];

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
              <p className="eyebrow">17–18 NİSAN 2027</p>
              <h1 id="program-title">
                Etkinlik <span>programı.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              İki günlük zirve akışını aşağıdan takip edebilir, PDF olarak
              kaydedebilir veya yazdırabilirsin.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              marginBottom: "28px",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {days.map((day) => (
                <button
                  key={day.id}
                  type="button"
                  className={
                    activeDay === day.id ? "button button-dark" : "button"
                  }
                  onClick={() => setActiveDay(day.id)}
                  style={{ padding: "10px 16px" }}
                >
                  {day.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="button"
              onClick={() => window.print()}
            >
              PDF olarak kaydet / yazdır ↗
            </button>
          </div>

          <div className="contact-grid">
            {current.sessions.map((session) => (
              <article className="contact-card" key={session.time}>
                <span className="contact-card-label">{session.time}</span>
                <strong>{session.title}</strong>
                <span className="contact-card-note">{session.detail}</span>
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
