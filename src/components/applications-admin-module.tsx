"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  applicationDepartments,
  applicationDepartmentIds,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

export type AdminApplicationRecord = {
  id: string;
  fullName: string;
  email: string;
  schoolOrWorkplace: string;
  department: ApplicationDepartmentId | null;
  departmentAnswers: Record<string, unknown>;
  interestArea: string;
  motivation: string;
  status: "pending" | "reviewing" | "accepted" | "rejected";
  hasPhoto: boolean;
  createdAt: string;
};

type DelegationParticipant = {
  fullName?: string;
  email?: string;
  grade?: string;
  trackingCode?: string;
};

type SortKey = "newest" | "oldest" | "name_asc" | "school_asc";

const statusMeta: Record<
  AdminApplicationRecord["status"],
  { label: string; color: string; border: string; bg: string }
> = {
  pending: {
    label: "Yeni",
    color: "#e8b48f",
    border: "rgba(232,180,143,0.45)",
    bg: "rgba(232,180,143,0.12)",
  },
  reviewing: {
    label: "İnceleniyor",
    color: "#9ec5fe",
    border: "rgba(158,197,254,0.45)",
    bg: "rgba(158,197,254,0.12)",
  },
  accepted: {
    label: "Kabul",
    color: "#93d5aa",
    border: "#315941",
    bg: "rgba(49,89,65,0.22)",
  },
  rejected: {
    label: "Olumsuz",
    color: "#efaf91",
    border: "#76323a",
    bg: "rgba(118,50,58,0.22)",
  },
};

function isDelegationRecord(item: AdminApplicationRecord) {
  return (
    item.interestArea === "DELEGASYON" ||
    item.departmentAnswers?.applicationType === "delegation"
  );
}

function getDelegationParticipants(
  item: AdminApplicationRecord,
): DelegationParticipant[] {
  const raw = item.departmentAnswers?.participants;
  return Array.isArray(raw) ? (raw as DelegationParticipant[]) : [];
}

function escapeCsvCell(value: unknown) {
  const str = String(value ?? "").replaceAll("\r\n", " ").replaceAll("\n", " ");
  if (/[",;]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function ApplicationsAdminModule({
  items,
  total,
  isScoped,
  scopedDepartment,
  canReviewApplications,
  canManageContent,
  onUpdateStatus,
  onDeleteApplication,
  onShowQr,
}: {
  items: AdminApplicationRecord[];
  total: number;
  isScoped: boolean;
  scopedDepartment: string | null;
  canReviewApplications: boolean;
  canManageContent: boolean;
  onUpdateStatus: (
    id: string,
    status: AdminApplicationRecord["status"],
  ) => Promise<void>;
  onDeleteApplication: (id: string) => Promise<void>;
  onShowQr: (item: AdminApplicationRecord) => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | AdminApplicationRecord["status"]
  >("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [toast, setToast] = useState("");

  const canEditStatus = canReviewApplications || canManageContent;

  const stats = useMemo(() => {
    const byStatus = { pending: 0, reviewing: 0, accepted: 0, rejected: 0 };
    const byDept: Record<string, number> = {};
    let delegations = 0;
    let delegationPeople = 0;

    for (const item of items) {
      byStatus[item.status] += 1;
      if (isDelegationRecord(item)) {
        delegations += 1;
        delegationPeople += getDelegationParticipants(item).length;
        byDept.DELEGASYON = (byDept.DELEGASYON ?? 0) + 1;
      } else if (item.department) {
        byDept[item.department] = (byDept[item.department] ?? 0) + 1;
      } else {
        byDept.DIGER = (byDept.DIGER ?? 0) + 1;
      }
    }
    return { byStatus, byDept, delegations, delegationPeople };
  }, [items]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");
    const list = items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!isScoped && departmentFilter !== "all") {
        if (departmentFilter === "DELEGASYON") {
          if (!isDelegationRecord(item)) return false;
        } else if (isDelegationRecord(item)) {
          return false;
        } else if (item.department !== departmentFilter) {
          return false;
        }
      }
      if (!query) return true;
      const haystack = [
        item.fullName,
        item.email,
        item.schoolOrWorkplace,
        item.motivation,
        item.department ?? "",
        item.interestArea,
        JSON.stringify(item.departmentAnswers ?? {}),
      ]
        .join(" ")
        .toLocaleLowerCase("tr-TR");
      return haystack.includes(query);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }
      if (sortBy === "name_asc") {
        return a.fullName.localeCompare(b.fullName, "tr");
      }
      if (sortBy === "school_asc") {
        return a.schoolOrWorkplace.localeCompare(b.schoolOrWorkplace, "tr");
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [items, search, departmentFilter, statusFilter, sortBy, isScoped]);

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllVisible() {
    setSelectedIds(new Set(filtered.map((item) => item.id)));
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function expandAllVisible() {
    setExpandedIds(new Set(filtered.map((item) => item.id)));
  }

  function collapseAll() {
    setExpandedIds(new Set());
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      flash(label);
    } catch {
      flash("Panoya kopyalanamadı.");
    }
  }

  async function runBulkStatus(status: AdminApplicationRecord["status"]) {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    setBulkBusy(true);
    try {
      for (const id of ids) {
        await onUpdateStatus(id, status);
      }
      clearSelection();
      flash(`${ids.length} başvuru "${statusMeta[status].label}" olarak güncellendi.`);
    } finally {
      setBulkBusy(false);
    }
  }

  function exportCsv() {
    const headers = [
      "Ad Soyad",
      "E-posta",
      "Okul / Kurum",
      "Departman / Tür",
      "Durum",
      "Motivasyon",
      "Tarih",
    ];
    const rows = filtered.map((item) => [
      item.fullName,
      item.email,
      item.schoolOrWorkplace,
      isDelegationRecord(item)
        ? `DELEGASYON (${getDelegationParticipants(item).length} kişi)`
        : item.department ?? item.interestArea,
      statusMeta[item.status].label,
      item.motivation,
      new Date(item.createdAt).toLocaleString("tr-TR"),
    ]);
    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map(escapeCsvCell).join(";"))
        .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `medianext-basvurular-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    flash(`${filtered.length} kayıt CSV olarak indirildi.`);
  }

  const selectedEmails = items
    .filter((item) => selectedIds.has(item.id))
    .map((item) => item.email);

  return (
    <div className="admin-stack">
      {/* KPI özet kartları */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
          gap: "10px",
        }}
      >
        <div className="application-total-card" style={{ padding: "14px" }}>
          <span>{isScoped && scopedDepartment ? `${scopedDepartment} TOPLAM` : "TOPLAM"}</span>
          <strong style={{ fontSize: "28px" }}>{total}</strong>
        </div>
        {(["pending", "reviewing", "accepted", "rejected"] as const).map((st) => (
          <button
            key={st}
            type="button"
            className="application-total-card"
            onClick={() => setStatusFilter(statusFilter === st ? "all" : st)}
            style={{
              padding: "14px",
              textAlign: "left",
              cursor: "pointer",
              borderColor:
                statusFilter === st ? statusMeta[st].border : "var(--line)",
              background:
                statusFilter === st ? statusMeta[st].bg : "var(--surface)",
            }}
          >
            <span style={{ color: statusMeta[st].color }}>
              {statusMeta[st].label.toLocaleUpperCase("tr-TR")}
            </span>
            <strong style={{ fontSize: "28px" }}>{stats.byStatus[st]}</strong>
          </button>
        ))}
        {!isScoped && stats.delegations > 0 && (
          <button
            type="button"
            className="application-total-card"
            onClick={() =>
              setDepartmentFilter(
                departmentFilter === "DELEGASYON" ? "all" : "DELEGASYON",
              )
            }
            style={{
              padding: "14px",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <span>DELEGASYON</span>
            <strong style={{ fontSize: "28px" }}>{stats.delegations}</strong>
            <small>{stats.delegationPeople} katılımcı</small>
          </button>
        )}
      </div>

      {/* Departman dağılım çipleri */}
      {!isScoped && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          <button
            type="button"
            className="admin-record-action-btn"
            onClick={() => setDepartmentFilter("all")}
            style={{
              borderColor:
                departmentFilter === "all" ? "var(--accent)" : "var(--line)",
            }}
          >
            Tümü ({items.length})
          </button>
          {applicationDepartmentIds.map((deptId) => (
            <button
              key={deptId}
              type="button"
              className="admin-record-action-btn"
              onClick={() =>
                setDepartmentFilter(
                  departmentFilter === deptId ? "all" : deptId,
                )
              }
              style={{
                borderColor:
                  departmentFilter === deptId ? "var(--accent)" : "var(--line)",
              }}
            >
              {deptId} ({stats.byDept[deptId] ?? 0})
            </button>
          ))}
          <button
            type="button"
            className="admin-record-action-btn"
            onClick={() =>
              setDepartmentFilter(
                departmentFilter === "DELEGASYON" ? "all" : "DELEGASYON",
              )
            }
            style={{
              borderColor:
                departmentFilter === "DELEGASYON"
                  ? "var(--accent)"
                  : "var(--line)",
            }}
          >
            DELEGASYON ({stats.byDept.DELEGASYON ?? 0})
          </button>
        </div>
      )}

      {/* Arama, filtre, sıralama ve dışa aktarma araç çubuğu */}
      <div
        className="admin-form"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "10px",
          padding: "14px",
        }}
      >
        <label style={{ gridColumn: "span 1" }}>
          Ara (ad, e-posta, okul, cevap)
          <input
            type="search"
            placeholder="Başvurularda ara…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label>
          Durum
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as "all" | AdminApplicationRecord["status"],
              )
            }
          >
            <option value="all">Tüm durumlar</option>
            <option value="pending">Yeni</option>
            <option value="reviewing">İnceleniyor</option>
            <option value="accepted">Kabul</option>
            <option value="rejected">Olumsuz</option>
          </select>
        </label>
        <label>
          Sıralama
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortKey)}
          >
            <option value="newest">En yeni önce</option>
            <option value="oldest">En eski önce</option>
            <option value="name_asc">Ad soyad (A–Z)</option>
            <option value="school_asc">Okul / Kurum (A–Z)</option>
          </select>
        </label>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            alignItems: "flex-end",
          }}
        >
          <button
            type="button"
            className="admin-record-action-btn"
            onClick={exportCsv}
            disabled={filtered.length === 0}
          >
            CSV İndir ({filtered.length})
          </button>
          <button
            type="button"
            className="admin-record-action-btn"
            onClick={
              expandedIds.size > 0 ? collapseAll : expandAllVisible
            }
            disabled={filtered.length === 0}
          >
            {expandedIds.size > 0 ? "Tümünü kapat" : "Tümünü aç"}
          </button>
        </div>
      </div>

      {/* Toplu işlem çubuğu */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 12px",
          border: "1px solid var(--line)",
          background: "var(--surface)",
        }}
      >
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: "11px", color: "var(--muted)" }}>
            Gösterilen: <strong>{filtered.length}</strong> / {items.length}
            {selectedIds.size > 0 ? ` · Seçili: ${selectedIds.size}` : ""}
          </span>
          <button
            type="button"
            className="admin-record-action-btn"
            onClick={
              selectedIds.size === filtered.length && filtered.length > 0
                ? clearSelection
                : selectAllVisible
            }
            disabled={filtered.length === 0}
          >
            {selectedIds.size === filtered.length && filtered.length > 0
              ? "Seçimi temizle"
              : "Görünenleri seç"}
          </button>
        </div>
        {selectedIds.size > 0 && (
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className="admin-record-action-btn"
              onClick={() =>
                void copyText(
                  selectedEmails.join(", "),
                  `${selectedEmails.length} e-posta panoya kopyalandı.`,
                )
              }
            >
              E-postaları kopyala
            </button>
            {canEditStatus && (
              <>
                <button
                  type="button"
                  className="admin-record-action-btn"
                  disabled={bulkBusy}
                  onClick={() => void runBulkStatus("reviewing")}
                >
                  İnceleniyor
                </button>
                <button
                  type="button"
                  className="admin-record-action-btn"
                  disabled={bulkBusy}
                  onClick={() => void runBulkStatus("accepted")}
                >
                  Kabul et
                </button>
                <button
                  type="button"
                  className="admin-record-action-btn"
                  disabled={bulkBusy}
                  onClick={() => void runBulkStatus("rejected")}
                >
                  Olumsuz
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {toast && (
        <p className="form-message success" role="status">
          {toast}
        </p>
      )}

      {/* Başvuru listesi */}
      <div className="admin-record-list">
        {filtered.length === 0 && (
          <p>
            {items.length === 0
              ? "Henüz ekip başvurusu yok."
              : "Seçili arama ve filtrelerle eşleşen başvuru bulunamadı."}
          </p>
        )}

        {filtered.map((item) => {
          const isDelegation = isDelegationRecord(item);
          const participants = isDelegation
            ? getDelegationParticipants(item)
            : [];
          const departmentInfo =
            !isDelegation && item.department
              ? applicationDepartments[item.department]
              : null;
          const isExpanded = expandedIds.has(item.id);
          const isSelected = selectedIds.has(item.id);
          const meta = statusMeta[item.status];

          return (
            <article
              className="admin-record application-record"
              key={item.id}
              style={{
                borderColor: isSelected ? "var(--accent)" : undefined,
              }}
            >
              <div className="application-record-main">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(item.id)}
                    aria-label={`${item.fullName} seç`}
                  />
                  <h4 style={{ margin: 0 }}>{item.fullName}</h4>
                  <span
                    style={{
                      padding: "2px 8px",
                      fontSize: "9px",
                      borderRadius: "3px",
                      color: meta.color,
                      border: `1px solid ${meta.border}`,
                      background: meta.bg,
                      fontFamily: "var(--mono)",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {meta.label.toLocaleUpperCase("tr-TR")}
                  </span>
                  {item.hasPhoto && (
                    <span className="photo-badge">REFERANS FOTOĞRAF VAR</span>
                  )}
                </div>

                <p className="application-department-label" style={{ marginTop: "6px" }}>
                  {isDelegation
                    ? `DELEGASYON · ${participants.length} katılımcı`
                    : departmentInfo
                      ? `${item.department} · ${departmentInfo.name}`
                      : `Önceki form · ${item.interestArea}`}
                </p>

                <p>
                  <a href={`mailto:${item.email}`}>{item.email}</a>{" "}
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(item.email, "E-posta kopyalandı.")
                    }
                    style={{
                      marginLeft: "6px",
                      border: 0,
                      background: "transparent",
                      color: "var(--muted)",
                      fontSize: "10px",
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                  >
                    kopyala
                  </button>{" "}
                  · {item.schoolOrWorkplace}
                </p>

                <small>
                  {new Date(item.createdAt).toLocaleString("tr-TR")}
                </small>

                {!isExpanded ? (
                  <p style={{ marginTop: "8px", color: "var(--muted)" }}>
                    {item.motivation.length > 140
                      ? `${item.motivation.slice(0, 140)}…`
                      : item.motivation}
                  </p>
                ) : (
                  <div style={{ marginTop: "10px" }}>
                    <p>
                      <strong>Motivasyon / Not:</strong> {item.motivation}
                    </p>
                    {isDelegation && participants.length > 0 && (
                      <div style={{ marginTop: "10px" }}>
                        <strong style={{ fontSize: "11px" }}>
                          Katılımcı Listesi ({participants.length})
                        </strong>
                        <ul className="mission-list" style={{ marginTop: "6px" }}>
                          {participants.map((p, idx) => (
                            <li key={p.trackingCode ?? idx}>
                              <strong>{p.fullName}</strong>
                              {p.grade ? ` · ${p.grade}` : ""}
                              {p.email ? ` · ${p.email}` : ""}
                              {p.trackingCode ? (
                                <>
                                  {" "}
                                  — <code>{p.trackingCode}</code>
                                </>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {departmentInfo && (
                      <dl className="application-department-answers">
                        {departmentInfo.fields.map((field) => {
                          const answer = item.departmentAnswers[field.key];
                          if (!answer) return null;
                          return (
                            <div key={field.key}>
                              <dt>{field.label}</dt>
                              <dd>{String(answer)}</dd>
                            </div>
                          );
                        })}
                      </dl>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => toggleExpand(item.id)}
                  style={{
                    marginTop: "8px",
                    padding: 0,
                    border: 0,
                    background: "transparent",
                    color: "var(--accent)",
                    fontSize: "10px",
                    cursor: "pointer",
                  }}
                >
                  {isExpanded ? "▲ Detayları gizle" : "▼ Detayları göster"}
                </button>
              </div>

              <div className="application-record-side">
                <button
                  type="button"
                  className="admin-record-action-btn"
                  onClick={() => void onShowQr(item)}
                >
                  QR kod
                </button>
                <Link
                  className="admin-record-action-btn"
                  href={`/kapi/${item.id}`}
                >
                  Doğrula ↗
                </Link>
                {canEditStatus ? (
                  <label className="application-status">
                    Durum
                    <select
                      value={item.status}
                      onChange={(event) =>
                        void onUpdateStatus(
                          item.id,
                          event.target.value as AdminApplicationRecord["status"],
                        )
                      }
                    >
                      <option value="pending">Yeni</option>
                      <option value="reviewing">İnceleniyor</option>
                      <option value="accepted">Kabul</option>
                      <option value="rejected">Olumsuz</option>
                    </select>
                  </label>
                ) : (
                  <span className="application-status-readonly">
                    {meta.label}
                  </span>
                )}
                {canManageContent && (
                  <button
                    type="button"
                    className="admin-record-action-btn"
                    style={{ borderColor: "#76323a", color: "#efaf91" }}
                    onClick={() => {
                      if (
                        window.confirm(
                          `${item.fullName} başvurusunu kalıcı olarak silmek istiyor musun?`,
                        )
                      ) {
                        void onDeleteApplication(item.id);
                      }
                    }}
                  >
                    Sil
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
