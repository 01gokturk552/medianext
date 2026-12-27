"use client";

import { useEffect, useState } from "react";

type FeedbackItem = {
  id: string;
  entryType: string;
  ratingOrg: number | null;
  ratingSessions: number | null;
  ratingOverall: number | null;
  category: string;
  title: string;
  message: string;
  name: string;
  email: string;
  createdAt: string;
};

type MessageItem = {
  id: string;
  category: string;
  message: string;
  approved: boolean;
  createdAt: string;
};

type ContactItem = {
  id: string;
  subject: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export function CommunityAdminModule() {
  const [subTab, setSubTab] = useState<"messages" | "feedback" | "contact">("messages");
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [contact, setContact] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/community", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Veriler yüklenemedi.");
      setFeedback(Array.isArray(data.feedback) ? data.feedback : []);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      setContact(Array.isArray(data.contact) ? data.contact : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Veriler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function toggleApproval(id: string, approved: boolean) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/community", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, approved }),
      });
      if (!res.ok) throw new Error("Güncelleme başarısız.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Güncelleme başarısız.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(table: "feedback" | "messages" | "contact", id: string) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/community", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table, id }),
      });
      if (!res.ok) throw new Error("Silme başarısız.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silme başarısız.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-stack">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        <button
          type="button"
          className={subTab === "messages" ? "button button-dark" : "button"}
          onClick={() => setSubTab("messages")}
        >
          Soru Kutusu ({messages.length})
        </button>
        <button
          type="button"
          className={subTab === "feedback" ? "button button-dark" : "button"}
          onClick={() => setSubTab("feedback")}
        >
          Geri Bildirimler ({feedback.length})
        </button>
        <button
          type="button"
          className={subTab === "contact" ? "button button-dark" : "button"}
          onClick={() => setSubTab("contact")}
        >
          İletişim Mesajları ({contact.length})
        </button>
      </div>

      {error && <p className="form-message error">{error}</p>}
      {loading && <p>Yükleniyor…</p>}

      {!loading && subTab === "messages" && (
        <div className="admin-record-list">
          <h3>Anonim Soru &amp; Mesaj Kutusu</h3>
          {messages.length === 0 && <p>Henüz mesaj yok.</p>}
          {messages.map((item) => (
            <article className="admin-record" key={item.id}>
              <div>
                <h4>
                  {item.category} · {item.approved ? "Yayında" : "Onay bekliyor"}
                </h4>
                <p>{item.message}</p>
                <small>{new Date(item.createdAt).toLocaleString("tr-TR")}</small>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="button button-dark"
                  disabled={busyId === item.id}
                  onClick={() => toggleApproval(item.id, !item.approved)}
                >
                  {item.approved ? "Gizle" : "Onayla"}
                </button>
                <button
                  type="button"
                  className="button"
                  disabled={busyId === item.id}
                  onClick={() => removeItem("messages", item.id)}
                >
                  Sil
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && subTab === "feedback" && (
        <div className="admin-record-list">
          <h3>Geri Bildirimler ve Puanlamalar</h3>
          {feedback.length === 0 && <p>Henüz geri bildirim yok.</p>}
          {feedback.map((item) => (
            <article className="admin-record" key={item.id}>
              <div>
                <h4>
                  {item.entryType === "rating"
                    ? `Puanlama (Org: ${item.ratingOrg ?? "-"} / Oturum: ${item.ratingSessions ?? "-"} / Genel: ${item.ratingOverall ?? "-"})`
                    : `${item.category} · ${item.title}`}
                </h4>
                <p>{item.message}</p>
                <small>
                  {new Date(item.createdAt).toLocaleString("tr-TR")}
                  {item.name ? ` · ${item.name}` : ""}
                  {item.email ? ` · ${item.email}` : ""}
                </small>
              </div>
              <button
                type="button"
                className="button"
                disabled={busyId === item.id}
                onClick={() => removeItem("feedback", item.id)}
              >
                Sil
              </button>
            </article>
          ))}
        </div>
      )}

      {!loading && subTab === "contact" && (
        <div className="admin-record-list">
          <h3>İletişim Formu Mesajları</h3>
          {contact.length === 0 && <p>Henüz iletişim mesajı yok.</p>}
          {contact.map((item) => (
            <article className="admin-record" key={item.id}>
              <div>
                <h4>
                  {item.subject} · {item.email}
                </h4>
                <p>{item.message}</p>
                <small>
                  {new Date(item.createdAt).toLocaleString("tr-TR")}
                  {item.name ? ` · ${item.name}` : ""}
                </small>
              </div>
              <button
                type="button"
                className="button"
                disabled={busyId === item.id}
                onClick={() => removeItem("contact", item.id)}
              >
                Sil
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
