"use client";

import { useEffect, useState } from "react";
import {
  applicationDepartmentIds,
  applicationDepartments,
  defaultApplicationControls,
  type ApplicationControls,
} from "@/lib/content-types";

const teamIds = applicationDepartmentIds.filter((id) => id !== "DELEGE");

export function ApplicationControlsPanel() {
  const [controls, setControls] = useState<ApplicationControls>(
    defaultApplicationControls,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/application-controls", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : defaultApplicationControls))
      .then((data) => {
        if (active && data) {
          setControls({
            delegateOpen: Boolean(data.delegateOpen),
            delegationOpen: Boolean(data.delegationOpen),
            feedbackOpen: Boolean(data.feedbackOpen),
            closedDepartments: Array.isArray(data.closedDepartments)
              ? data.closedDepartments
              : [],
          });
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function save(next: ApplicationControls) {
    setSaving(true);
    setMessage("");
    setError("");
    setControls(next);
    try {
      const res = await fetch("/api/admin/application-controls", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Ayarlar kaydedilemedi.");
      setMessage("Başvuru görünürlüğü güncellendi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ayarlar kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  function toggleDepartment(id: string) {
    const isClosed = controls.closedDepartments.includes(id);
    const closedDepartments = isClosed
      ? controls.closedDepartments.filter((d) => d !== id)
      : [...controls.closedDepartments, id];
    void save({ ...controls, closedDepartments });
  }

  if (loading) return null;

  return (
    <div className="admin-stack" style={{ marginTop: "28px" }}>
      <div className="admin-record-list">
        <h3>Başvuru ve Feedback Görünürlük Kontrolleri</h3>
        <p className="admin-form-note">
          Kapattığın başvuru veya departman, başvuru sayfasından anında kalkar ve gönderim kabul etmez.
        </p>
        {message && <p className="admin-alert success">{message}</p>}
        {error && <p className="admin-alert error">{error}</p>}

        <article className="admin-record">
          <div>
            <h4>Delege Başvuruları</h4>
            <small>{controls.delegateOpen ? "Açık — /basvuru sayfasında görünür" : "Kapalı — gizli"}</small>
          </div>
          <button
            type="button"
            className={controls.delegateOpen ? "button" : "button button-dark"}
            disabled={saving}
            onClick={() => void save({ ...controls, delegateOpen: !controls.delegateOpen })}
          >
            {controls.delegateOpen ? "Kapat" : "Aç"}
          </button>
        </article>

        <article className="admin-record">
          <div>
            <h4>Delegasyon Başvuruları</h4>
            <small>{controls.delegationOpen ? "Açık — /basvuru sayfasında görünür" : "Kapalı — gizli"}</small>
          </div>
          <button
            type="button"
            className={controls.delegationOpen ? "button" : "button button-dark"}
            disabled={saving}
            onClick={() => void save({ ...controls, delegationOpen: !controls.delegationOpen })}
          >
            {controls.delegationOpen ? "Kapat" : "Aç"}
          </button>
        </article>

        <article className="admin-record">
          <div>
            <h4>Feedback (Geri Bildirim) Sayfası</h4>
            <small>{controls.feedbackOpen ? "Açık — gönderim kabul ediyor" : "Kapalı — form gizli"}</small>
          </div>
          <button
            type="button"
            className={controls.feedbackOpen ? "button" : "button button-dark"}
            disabled={saving}
            onClick={() => void save({ ...controls, feedbackOpen: !controls.feedbackOpen })}
          >
            {controls.feedbackOpen ? "Kapat" : "Aç"}
          </button>
        </article>

        <h3 style={{ marginTop: "20px" }}>Ekip Departman Başvuruları</h3>
        {teamIds.map((id) => {
          const isOpen = !controls.closedDepartments.includes(id);
          return (
            <article className="admin-record" key={id}>
              <div>
                <h4>
                  {id} · {applicationDepartments[id].name}
                </h4>
                <small>
                  {isOpen
                    ? "Açık — /basvuru/ekip sayfasında listeleniyor"
                    : "Kaldırıldı / Kapalı — başvuru sayfasında gizli"}
                </small>
              </div>
              <button
                type="button"
                className={isOpen ? "button" : "button button-dark"}
                disabled={saving}
                onClick={() => toggleDepartment(id)}
              >
                {isOpen ? "Başvurudan kaldır" : "Tekrar aç"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
