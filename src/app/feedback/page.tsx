"use client";

import { useState, type FormEvent } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

function StarRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="form-wide">
      <span style={{ display: "block", marginBottom: "6px" }}>{label}</span>
      <div style={{ display: "flex", gap: "8px" }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={star <= value ? "button button-dark" : "button"}
            onClick={() => onChange(star)}
            aria-label={`${label}: ${star} yıldız`}
            style={{ padding: "8px 12px" }}
          >
            {star} ★
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const { site } = usePublicSiteData();
  const feedbackOpen = site.settings.controls?.feedbackOpen !== false;
  const [tab, setTab] = useState<"rating" | "suggestion">("rating");
  const [ratingOrg, setRatingOrg] = useState(5);
  const [ratingSessions, setRatingSessions] = useState(5);
  const [ratingOverall, setRatingOverall] = useState(5);
  const [category, setCategory] = useState<
    "Öneri" | "Şikâyet / Eleştiri" | "Yeni Fikir" | "Diğer"
  >("Öneri");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSuccess("");
    setError("");

    const payload =
      tab === "rating"
        ? {
            entryType: "rating",
            ratingOrg,
            ratingSessions,
            ratingOverall,
            message,
            name,
            email,
            website,
          }
        : {
            entryType: "suggestion",
            category,
            title,
            message,
            name,
            email,
            website,
          };

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error ?? "Geri bildirim gönderilemedi.");
      }
      setSuccess(data?.message ?? "Geri bildirimin alındı.");
      setTitle("");
      setMessage("");
      setName("");
      setEmail("");
      setWebsite("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Geri bildirim gönderilemedi.",
      );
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
          aria-labelledby="feedback-title"
        >
          <div className="section-label">
            <span>GERİ BİLDİRİM</span>
            <span>PUANLA &amp; ÖNER</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">DEĞERLENDİRME</p>
              <h1 id="feedback-title">
                Fikrin <span>önemli.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Geri bildirimler yalnızca organizasyon yönetimi tarafından
              görüntülenir.
            </p>
          </div>

          {!feedbackOpen ? (
            <div className="application-policy-note" style={{ maxWidth: "560px" }}>
              Geri bildirim formu şu anda kapalı.
            </div>
          ) : (
          <>
          <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
            <button
              type="button"
              className={tab === "rating" ? "button button-dark" : "button"}
              onClick={() => {
                setTab("rating");
                setSuccess("");
                setError("");
              }}
            >
              Etkinliği Puanla
            </button>
            <button
              type="button"
              className={tab === "suggestion" ? "button button-dark" : "button"}
              onClick={() => {
                setTab("suggestion");
                setSuccess("");
                setError("");
              }}
            >
              Öneri ve Şikâyet
            </button>
          </div>

          <form className="team-application-form" onSubmit={onSubmit} style={{ maxWidth: "680px" }}>
            {tab === "rating" ? (
              <>
                <StarRow
                  label="Organizasyon"
                  value={ratingOrg}
                  onChange={setRatingOrg}
                />
                <StarRow
                  label="Oturumlar ve konuşmacılar"
                  value={ratingSessions}
                  onChange={setRatingSessions}
                />
                <StarRow
                  label="Genel deneyim"
                  value={ratingOverall}
                  onChange={setRatingOverall}
                />
              </>
            ) : (
              <>
                <label className="form-wide">
                  Kategori
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as
                          | "Öneri"
                          | "Şikâyet / Eleştiri"
                          | "Yeni Fikir"
                          | "Diğer",
                      )
                    }
                  >
                    <option value="Öneri">Öneri</option>
                    <option value="Şikâyet / Eleştiri">Şikâyet / Eleştiri</option>
                    <option value="Yeni Fikir">Yeni Fikir</option>
                    <option value="Diğer">Diğer</option>
                  </select>
                </label>
                <label className="form-wide">
                  Başlık
                  <input
                    required
                    minLength={3}
                    maxLength={140}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </label>
              </>
            )}

            <label className="form-wide">
              {tab === "rating" ? "Değerlendirmen" : "Açıklama"}
              <textarea
                required
                minLength={tab === "rating" ? 5 : 10}
                maxLength={2000}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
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
              E-posta (isteğe bağlı)
              <input
                type="email"
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
          </>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
