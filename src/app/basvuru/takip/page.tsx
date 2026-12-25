"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

type TrackResult = {
  trackingCode: string;
  fullName: string;
  department: string | null;
  status: string;
  statusLabel: string;
  createdAt: string;
  qrUrl: string | null;
};

export default function BasvuruTakipPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    setQrDataUrl("");

    try {
      const response = await fetch(
        `/api/applications/track?code=${encodeURIComponent(code.trim())}`,
        { cache: "no-store" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error ?? "Başvuru sorgulanamadı.");
      }
      setResult(data as TrackResult);
      if (data.qrUrl) {
        const url = await QRCode.toDataURL(String(data.qrUrl), { width: 220 });
        setQrDataUrl(url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Başvuru sorgulanamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="track-title"
        >
          <div className="section-label">
            <span>BAŞVURU</span>
            <span>DURUM TAKİBİ</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">TAKİP KODU</p>
              <h1 id="track-title">
                Başvurunu <span>takip et.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Başvuru gönderdikten sonra verilen takip kodunu girerek güncel
              değerlendirme durumunu ve onaylandığında giriş QR kodunu
              görüntüleyebilirsin.
            </p>
          </div>

          <form
            className="team-application-form"
            onSubmit={onSubmit}
            style={{ maxWidth: "560px" }}
          >
            <label className="form-wide">
              Takip kodu
              <input
                required
                minLength={8}
                maxLength={64}
                placeholder="Örn. A1B2C3D4E5F6G7H8"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            {error && (
              <p className="form-message error form-wide" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button-dark form-wide"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sorgulanıyor…" : "Durumu görüntüle ↗"}
            </button>
          </form>

          {result && (
            <div
              className="contact-card"
              style={{ maxWidth: "560px", marginTop: "24px" }}
            >
              <span className="contact-card-label">
                {result.department ?? "GENEL"} · {result.trackingCode}
              </span>
              <strong>{result.statusLabel}</strong>
              <span className="contact-card-note">
                {result.fullName} ·{" "}
                {new Date(result.createdAt).toLocaleDateString("tr-TR")}
              </span>
              {qrDataUrl && (
                <div style={{ marginTop: "16px" }}>
                  <img
                    src={qrDataUrl}
                    alt="Etkinlik giriş QR kodu"
                    width={220}
                    height={220}
                    style={{ borderRadius: "8px", background: "#fff", padding: "8px" }}
                  />
                  <span className="contact-card-note" style={{ display: "block", marginTop: "8px" }}>
                    Etkinlik günü girişte bu QR kodu görevliye gösterebilirsin.
                  </span>
                </div>
              )}
            </div>
          )}

          <p className="contact-footer-note">
            Henüz başvurmadın mı? <Link href="/basvuru">Başvuru sayfasına dön ↗</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
