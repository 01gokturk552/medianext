"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import { formatDeadline } from "@/components/application-form";

type ParticipantRow = {
  fullName: string;
  email: string;
  grade: string;
};

type SubmittedResult = {
  trackingCode: string;
  participants: Array<{ fullName: string; trackingCode: string }>;
};

const emptyParticipant = (): ParticipantRow => ({
  fullName: "",
  email: "",
  grade: "",
});

export default function DelegasyonPage() {
  const { site } = usePublicSiteData();
  const isOpen = site.settings.controls?.delegationOpen ?? true;

  const [organizationName, setOrganizationName] = useState("");
  const [advisorName, setAdvisorName] = useState("");
  const [advisorEmail, setAdvisorEmail] = useState("");
  const [advisorPhone, setAdvisorPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [participants, setParticipants] = useState<ParticipantRow[]>(() =>
    Array.from({ length: 5 }, emptyParticipant),
  );
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedResult | null>(null);

  function updateParticipant(
    index: number,
    field: keyof ParticipantRow,
    value: string,
  ) {
    setParticipants((current) =>
      current.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  function addParticipant() {
    if (participants.length >= 20) return;
    setParticipants((current) => [...current, emptyParticipant()]);
  }

  function removeParticipant(index: number) {
    if (participants.length <= 5) return;
    setParticipants((current) => current.filter((_, i) => i !== index));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSubmitted(null);

    try {
      const response = await fetch("/api/delegations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationName,
          advisorName,
          advisorEmail,
          advisorPhone,
          notes,
          participants,
          privacyAccepted,
          website,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error ?? "Delegasyon başvurusu gönderilemedi.");
      }
      setSubmitted({
        trackingCode: String(data.trackingCode ?? ""),
        participants: Array.isArray(data.participants) ? data.participants : [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Delegasyon başvurusu gönderilemedi.",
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
          className="applications section-wrap page-hero"
          aria-labelledby="delegation-title"
        >
          <div className="section-label">
            <span>KATILIM / DELEGASYON</span>
            <span>5 — 20 KATILIMCI</span>
          </div>
          <div className="applications-heading">
            <h2 id="delegation-title">
              Delegasyon
              <br />
              <span>başvurusu.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>

          {!isOpen ? (
            <div className="contact-card" style={{ maxWidth: "600px" }}>
              <span className="contact-card-label">KAPALI</span>
              <strong>Delegasyon başvuruları şu anda kapalı.</strong>
              <span className="contact-card-note">
                Yeni dönem duyurularını{" "}
                <Link href="/duyurular">duyurular sayfasından</Link> takip
                edebilirsin.
              </span>
            </div>
          ) : submitted ? (
            <div className="contact-card" style={{ maxWidth: "720px" }}>
              <span className="contact-card-label">BAŞVURU ALINDI</span>
              <strong>Ana takip kodun: {submitted.trackingCode}</strong>
              <span
                className="contact-card-note"
                style={{ display: "block", marginTop: "6px" }}
              >
                Bu kodu veya aşağıdaki kişi bazlı kodları{" "}
                <Link href="/basvuru/takip">başvuru takip sayfasında</Link>{" "}
                sorgulayabilirsin. Başvuru onaylandığında her katılımcı için
                ayrı giriş QR kodu oluşturulur.
              </span>
              <ul className="mission-list" style={{ marginTop: "14px" }}>
                {submitted.participants.map((p) => (
                  <li key={p.trackingCode}>
                    <strong>{p.fullName}</strong> — <code>{p.trackingCode}</code>
                  </li>
                ))}
              </ul>
              <Link
                className="button button-dark"
                href="/basvuru/takip"
                style={{ marginTop: "14px", width: "fit-content" }}
              >
                Takip sayfasına git ↗
              </Link>
            </div>
          ) : (
            <form
              className="team-application-form"
              onSubmit={onSubmit}
              style={{ maxWidth: "760px" }}
            >
              <label className="form-wide">
                Okul / kurum veya topluluk adı
                <input
                  required
                  minLength={2}
                  maxLength={160}
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                />
              </label>
              <label>
                Sorumlu / danışman ad soyad
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={advisorName}
                  onChange={(e) => setAdvisorName(e.target.value)}
                />
              </label>
              <label>
                Sorumlu e-posta
                <input
                  type="email"
                  required
                  maxLength={254}
                  value={advisorEmail}
                  onChange={(e) => setAdvisorEmail(e.target.value)}
                />
              </label>
              <label className="form-wide">
                Sorumlu telefon numarası
                <input
                  type="tel"
                  required
                  minLength={7}
                  maxLength={40}
                  value={advisorPhone}
                  onChange={(e) => setAdvisorPhone(e.target.value)}
                />
              </label>

              <div className="form-wide" style={{ marginTop: "8px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginBottom: "10px",
                  }}
                >
                  <strong>Katılımcı Listesi ({participants.length} / 20)</strong>
                  <button
                    type="button"
                    className="button"
                    onClick={addParticipant}
                    disabled={participants.length >= 20}
                    style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                  >
                    + Katılımcı ekle
                  </button>
                </div>
                <div style={{ display: "grid", gap: "10px" }}>
                  {participants.map((row, index) => (
                    <div
                      key={index}
                      className="admin-form-row"
                      style={{
                        gridTemplateColumns:
                          "minmax(0, 1.4fr) minmax(0, 1.2fr) minmax(0, 0.7fr) auto",
                        alignItems: "center",
                      }}
                    >
                      <input
                        required
                        minLength={2}
                        maxLength={120}
                        placeholder={`${index + 1}. Katılımcı ad soyad`}
                        value={row.fullName}
                        onChange={(e) =>
                          updateParticipant(index, "fullName", e.target.value)
                        }
                      />
                      <input
                        type="email"
                        maxLength={254}
                        placeholder="E-posta (isteğe bağlı)"
                        value={row.email}
                        onChange={(e) =>
                          updateParticipant(index, "email", e.target.value)
                        }
                      />
                      <input
                        maxLength={40}
                        placeholder="Sınıf (ops.)"
                        value={row.grade}
                        onChange={(e) =>
                          updateParticipant(index, "grade", e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className="button"
                        onClick={() => removeParticipant(index)}
                        disabled={participants.length <= 5}
                        aria-label={`${index + 1}. katılımcıyı kaldır`}
                        style={{ padding: "8px 10px" }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <label className="form-wide">
                Ek not (isteğe bağlı)
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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

              <label className="privacy-consent form-wide">
                <input
                  type="checkbox"
                  required
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                />
                <span>
                  Başvurumuzun değerlendirilmesi için bilgilerin işlenmesini
                  kabul ediyorum.{" "}
                  <Link href="/aydinlatma">Aydınlatma metnini oku</Link>
                </span>
              </label>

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
                {submitting
                  ? "Gönderiliyor…"
                  : `${participants.length} kişilik delegasyon başvurusunu gönder ↗`}
              </button>
            </form>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
