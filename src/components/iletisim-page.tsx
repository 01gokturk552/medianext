"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

export default function IletisimPage() {
  const { site } = usePublicSiteData();
  const [subject, setSubject] = useState<
    "Genel iletişim" | "Sponsorluk / İş birliği" | "Basın / Medya" | "Diğer"
  >("Genel iletişim");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSuccess("");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, name, email, message, website }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error ?? "Mesaj gönderilemedi.");
      }
      setSuccess(data?.message ?? "Mesajın alındı.");
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mesaj gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="contact-title"
        >
          <div className="section-label">
            <span>İLETİŞİM</span>
            <span>MEDIANEXT ZİRVESİ</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">BİZİMLE İLETİŞİME GEÇ</p>
              <h1 id="contact-title">
                Birlikte
                <br />
                <span>konuşalım.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Soruların, iş birliği önerilerin veya etkinlik detayları için
              aşağıdaki kanallardan ya da doğrudan mesaj formundan bize
              ulaşabilirsin.
            </p>
          </div>
          <div className="contact-grid">
            <a
              className="contact-card"
              href={site.settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-card-label">INSTAGRAM</span>
              <strong>@medianext.zirve</strong>
              <span className="contact-card-note">
                Güncel duyurular ve gönderiler için profilimizi takip et ↗
              </span>
            </a>
            <div className="contact-card">
              <span className="contact-card-label">TARİH</span>
              <strong>{site.settings.eventDate}</strong>
              <span className="contact-card-note">
                MediaNext Zirvesi etkinlik günleri
              </span>
            </div>
            <div className="contact-card">
              <span className="contact-card-label">MEKÂN</span>
              <strong>{site.settings.venue}</strong>
              <span className="contact-card-note">
                Etkinlik adresi ve katılımcı bilgilendirmesi
              </span>
            </div>
            <Link className="contact-card" href="/basvuru">
              <span className="contact-card-label">EKİP BAŞVURUSU</span>
              <strong>Departmanını seç ↗</strong>
              <span className="contact-card-note">
                MediaNext ekibine katılmak için başvuru sayfamızı kullan
              </span>
            </Link>
            <a
              className="contact-card"
              href="mailto:info@medianextzirve.com.tr"
            >
              <span className="contact-card-label">GENEL İLETİŞİM</span>
              <strong>info@medianextzirve.com.tr</strong>
              <span className="contact-card-note">
                Genel sorular ve etkinlik bilgileri için
              </span>
            </a>
            <a
              className="contact-card"
              href="mailto:pr@medianextzirve.com.tr"
            >
              <span className="contact-card-label">SPONSORLUK &amp; PR</span>
              <strong>pr@medianextzirve.com.tr</strong>
              <span className="contact-card-note">
                İş birliği, sponsorluk ve basın iletişimi için
              </span>
            </a>
            <a
              className="contact-card"
              href="mailto:finans@medianextzirve.com.tr"
            >
              <span className="contact-card-label">FİNANS</span>
              <strong>finans@medianextzirve.com.tr</strong>
              <span className="contact-card-note">
                Ücret, ödeme ve delegasyon işlemleri için
              </span>
            </a>
            <a
              className="contact-card"
              href="mailto:ik@medianextzirve.com.tr"
            >
              <span className="contact-card-label">İNSAN KAYNAKLARI</span>
              <strong>ik@medianextzirve.com.tr</strong>
              <span className="contact-card-note">
                Ekip başvuruları ve insan kaynakları süreçleri için
              </span>
            </a>
          </div>

          <form
            className="team-application-form"
            onSubmit={onSubmit}
            style={{ maxWidth: "680px", marginTop: "36px" }}
          >
            <h2 className="form-wide">Doğrudan mesaj gönder</h2>
            <label className="form-wide">
              Konu
              <select
                value={subject}
                onChange={(e) =>
                  setSubject(
                    e.target.value as
                      | "Genel iletişim"
                      | "Sponsorluk / İş birliği"
                      | "Basın / Medya"
                      | "Diğer",
                  )
                }
              >
                <option value="Genel iletişim">Genel iletişim</option>
                <option value="Sponsorluk / İş birliği">
                  Sponsorluk / İş birliği
                </option>
                <option value="Basın / Medya">Basın / Medya</option>
                <option value="Diğer">Diğer</option>
              </select>
            </label>
            <label>
              Ad soyad (isteğe bağlı)
              <input
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              E-posta
              <input
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="form-wide">
              Mesajın
              <textarea
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <label className="honeypot-field" aria-hidden="true">
              Website
              <input
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
            {success && (
              <p className="form-message success form-wide" role="status">
                {success}
              </p>
            )}
            {error && (
              <p className="form-message error form-wide" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button-dark form-wide"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Gönderiliyor…" : "Gönder ↗"}
            </button>
          </form>

          <p className="contact-footer-note">
            Sıkça sorulan sorular için <Link href="/sss">SSS sayfamızı</Link>{" "}
            veya başvurular için{" "}
            <Link href="/basvuru">başvuru sayfamızı</Link> ziyaret edebilirsin.
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
