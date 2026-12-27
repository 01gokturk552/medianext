"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const categories = [
  "Anonim İtiraf",
  "Etkinlik Düşüncesi",
  "Soru",
  "Komik Anı",
  "Genel Mesaj",
] as const;

type MessageItem = {
  id: string;
  category: string;
  message: string;
  createdAt: string;
};

export default function SoruKutusuPage() {
  const [category, setCategory] =
    useState<(typeof categories)[number]>("Genel Mesaj");
  const [filter, setFilter] = useState<string>("Tümü");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [items, setItems] = useState<MessageItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [allItems, setAllItems] = useState<MessageItem[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/messages", { signal: controller.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data) => {
        const list = Array.isArray(data?.items) ? data.items : [];
        setAllItems(list);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (filter === "Tümü") {
      setItems(allItems);
    } else {
      setItems(allItems.filter((item) => item.category === filter));
    }
  }, [filter, allItems]);

  const countFor = (cat: string) =>
    cat === "Tümü"
      ? allItems.length
      : allItems.filter((item) => item.category === cat).length;

  const charRatio = Math.min(100, Math.round((message.length / 600) * 100));
  const charColor =
    message.length >= 580
      ? "#ef7b7b"
      : message.length >= 500
        ? "#e8b48f"
        : "var(--accent, #ffffff)";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSuccess("");
    setError("");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, message, website }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error ?? "Mesaj gönderilemedi.");
      }
      setSuccess(data?.message ?? "Mesajın moderasyon onayına gönderildi.");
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
          aria-labelledby="box-title"
        >
          <div className="section-label">
            <span>TOPLULUK</span>
            <span>ANONİM PAYLAŞIM KUTUSU</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">MODERASYONLU</p>
              <h1 id="box-title">
                Soru &amp; Mesaj <span>Kutusu.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Kimlik bilgisi tutulmaz. Kişisel veri içeren mesajlar engellenir
              ve tüm paylaşımlar onay sonrası yayımlanır.
            </p>
          </div>

          <form
            className="team-application-form"
            onSubmit={onSubmit}
            style={{ maxWidth: "680px", marginBottom: "40px" }}
          >
            <div className="form-wide" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={category === cat ? "button button-dark" : "button"}
                  onClick={() => setCategory(cat)}
                  style={{ padding: "8px 12px", fontSize: "0.85rem" }}
                >
                  {cat}
                </button>
              ))}
            </div>
            <label className="form-wide">
              <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <span>Mesajın</span>
                <small style={{ color: charColor }}>{message.length} / 600 karakter</small>
              </span>
              <textarea
                required
                minLength={3}
                maxLength={600}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Düşünceni, sorunu veya anını paylaş..."
              />
              <span
                aria-hidden="true"
                style={{
                  display: "block",
                  height: "3px",
                  width: "100%",
                  background: "var(--line)",
                  marginTop: "6px",
                  borderRadius: "2px",
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    display: "block",
                    height: "100%",
                    width: `${charRatio}%`,
                    background: charColor,
                    transition: "width 120ms ease",
                  }}
                />
              </span>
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
              {submitting ? "Gönderiliyor…" : "Onaya Gönder ↗"}
            </button>
          </form>

          <h2 style={{ marginBottom: "12px" }}>Onaylanan Paylaşımlar</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "20px" }}>
            {["Tümü", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                className={filter === cat ? "button button-dark" : "button"}
                onClick={() => setFilter(cat)}
                style={{ padding: "6px 12px", fontSize: "0.85rem" }}
              >
                {cat} ({countFor(cat)})
              </button>
            ))}
          </div>

          {items.length === 0 ? (
            <div className="contact-card">
              <span className="contact-card-label">{filter}</span>
              <strong>Henüz onaylanmış paylaşım yok.</strong>
              <span className="contact-card-note">
                İlk mesajı sen gönderebilirsin.
              </span>
            </div>
          ) : (
            <div className="contact-grid">
              {items.map((item) => (
                <article className="contact-card" key={item.id}>
                  <span className="contact-card-label">
                    {item.category} ·{" "}
                    {new Date(item.createdAt).toLocaleDateString("tr-TR")}
                  </span>
                  <span className="contact-card-note">{item.message}</span>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
