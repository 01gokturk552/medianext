"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SignOutButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import {
  applicationDepartments,
  applicationDepartmentIds,
  defaultSiteSettings,
  isApplicationDepartment,
  type ApplicationDepartmentId,
  type SiteSettings,
} from "@/lib/content-types";

type AnnouncementRecord = {
  id: string;
  title: string;
  body: string;
  published: boolean;
  createdAt: string;
};

type ApplicationRecord = {
  id: string;
  fullName: string;
  email: string;
  schoolOrWorkplace: string;
  department: ApplicationDepartmentId | null;
  departmentAnswers: Record<string, string>;
  interestArea: string;
  motivation: string;
  status: "pending" | "reviewing" | "accepted" | "rejected";
  createdAt: string;
};

type PersonRecord = {
  id: string;
  section: "team" | "speaker";
  name: string;
  title: string;
  imageUrl: string;
  sortOrder: number;
  visible: boolean;
};

type SponsorRecord = {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  sortOrder: number;
  visible: boolean;
};

type ApplicationData = { total: number; items: ApplicationRecord[] };
type PanelSection =
  | "settings"
  | "announcements"
  | "applications"
  | "team"
  | "speakers"
  | "sponsors";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "İşlem tamamlanamadı.";
    throw new Error(message);
  }

  return payload as T;
}

function localDateTime(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

const sections: { id: PanelSection; label: string }[] = [
  { id: "settings", label: "Etkinlik ayarları" },
  { id: "announcements", label: "Duyurular" },
  { id: "applications", label: "Ekip başvuruları" },
  { id: "team", label: "Ekibimiz" },
  { id: "speakers", label: "Konuşmacılar" },
  { id: "sponsors", label: "Sponsorlar" },
];

export default function AdminPanel({ email }: { email: string }) {
  const [activeSection, setActiveSection] = useState<PanelSection>("settings");
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationData>({
    total: 0,
    items: [],
  });
  const [applicationDepartmentFilter, setApplicationDepartmentFilter] = useState<
    ApplicationDepartmentId | "all"
  >("all");
  const [team, setTeam] = useState<PersonRecord[]>([]);
  const [speakers, setSpeakers] = useState<PersonRecord[]>([]);
  const [sponsors, setSponsors] = useState<SponsorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadPanel() {
    setLoading(true);
    setError("");
    try {
      const [
        nextSettings,
        nextAnnouncements,
        nextApplications,
        nextTeam,
        nextSpeakers,
        nextSponsors,
      ] = await Promise.all([
        requestJson<SiteSettings>("/api/admin/settings"),
        requestJson<AnnouncementRecord[]>("/api/admin/announcements"),
        requestJson<ApplicationData>("/api/admin/applications"),
        requestJson<PersonRecord[]>("/api/admin/people?section=team"),
        requestJson<PersonRecord[]>("/api/admin/people?section=speaker"),
        requestJson<SponsorRecord[]>("/api/admin/sponsors"),
      ]);
      setSettings(nextSettings);
      setAnnouncements(nextAnnouncements);
      setApplications(nextApplications);
      setTeam(nextTeam);
      setSpeakers(nextSpeakers);
      setSponsors(nextSponsors);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Panel yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      requestJson<SiteSettings>("/api/admin/settings"),
      requestJson<AnnouncementRecord[]>("/api/admin/announcements"),
      requestJson<ApplicationData>("/api/admin/applications"),
      requestJson<PersonRecord[]>("/api/admin/people?section=team"),
      requestJson<PersonRecord[]>("/api/admin/people?section=speaker"),
      requestJson<SponsorRecord[]>("/api/admin/sponsors"),
    ])
      .then(([nextSettings, nextAnnouncements, nextApplications, nextTeam, nextSpeakers, nextSponsors]) => {
        if (!active) return;
        setSettings(nextSettings);
        setAnnouncements(nextAnnouncements);
        setApplications(nextApplications);
        setTeam(nextTeam);
        setSpeakers(nextSpeakers);
        setSponsors(nextSponsors);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Panel yüklenemedi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function runAction(action: () => Promise<void>, successMessage: string) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await action();
      await loadPanel();
      setNotice(successMessage);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "İşlem başarısız.");
    } finally {
      setSaving(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextSettings = {
      eventDate: String(formData.get("eventDate") ?? ""),
      venue: String(formData.get("venue") ?? ""),
      instagramUrl: String(formData.get("instagramUrl") ?? ""),
      applicationDeadline: String(formData.get("applicationDeadline") ?? ""),
      applicationOpen: formData.get("applicationOpen") === "on",
      applicationPolicyUrl: String(formData.get("applicationPolicyUrl") ?? ""),
    };

    await runAction(async () => {
      await requestJson("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(nextSettings),
      });
    }, "Etkinlik ayarları kaydedildi.");
  }

  async function saveAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const content = {
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      published: formData.get("published") === "on",
    };

    await runAction(async () => {
      await requestJson("/api/admin/announcements", {
        method: "POST",
        body: JSON.stringify(content),
      });
      form.reset();
    }, "Duyuru oluşturuldu.");
  }

  async function updateAnnouncement(item: AnnouncementRecord, patch: Partial<AnnouncementRecord>) {
    await runAction(async () => {
      await requestJson(`/api/admin/announcements/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }, "Duyuru güncellendi.");
  }

  async function deleteRecord(resource: string, id: string) {
    if (!window.confirm("Bu kayıt kalıcı olarak silinsin mi?")) return;
    await runAction(async () => {
      await requestJson(`/api/admin/${resource}/${id}`, { method: "DELETE" });
    }, "Kayıt silindi.");
  }

  async function updateApplicationStatus(id: string, status: ApplicationRecord["status"]) {
    await runAction(async () => {
      await requestJson(`/api/admin/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    }, "Başvuru durumu güncellendi.");
  }

  async function savePerson(
    event: FormEvent<HTMLFormElement>,
    section: "team" | "speaker",
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const person = {
      section,
      name: String(values.get("name") ?? ""),
      title: String(values.get("title") ?? ""),
      imageUrl: String(values.get("imageUrl") ?? ""),
      sortOrder: Number(values.get("sortOrder") ?? 0),
      visible: values.get("visible") === "on",
    };

    await runAction(async () => {
      await requestJson("/api/admin/people", {
        method: "POST",
        body: JSON.stringify(person),
      });
      form.reset();
    }, section === "team" ? "Ekip üyesi eklendi." : "Konuşmacı eklendi.");
  }

  async function saveSponsor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const sponsor = {
      name: String(values.get("name") ?? ""),
      logoUrl: String(values.get("logoUrl") ?? ""),
      websiteUrl: String(values.get("websiteUrl") ?? ""),
      sortOrder: Number(values.get("sortOrder") ?? 0),
      visible: values.get("visible") === "on",
    };

    await runAction(async () => {
      await requestJson("/api/admin/sponsors", {
        method: "POST",
        body: JSON.stringify(sponsor),
      });
      form.reset();
    }, "Sponsor eklendi.");
  }

  const records = activeSection === "team" ? team : speakers;
  const recordSection = activeSection === "team" ? "team" : "speaker";
  const filteredApplications = applications.items.filter(
    (application) =>
      applicationDepartmentFilter === "all" ||
      application.department === applicationDepartmentFilter,
  );

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <Link className="wordmark" href="/" aria-label="MediaNext ana sayfa">
          <Image className="brand-logo" src="/medianext-logo.png" alt="MediaNext Zirvesi" width={768} height={768} />
        </Link>
        <div className="admin-user">
          <span>{email}</span>
          <SignOutButton redirectUrl="/admin/sign-in">
            <button type="button" className="admin-signout">Çıkış yap</button>
          </SignOutButton>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p className="eyebrow">MEDIANEXT / YÖNETİM</p>
          <h1>Kontrol<br /><span>merkezi.</span></h1>
          <nav aria-label="Yönetim bölümleri">
            {sections.map((section) => (
              <button
                type="button"
                key={section.id}
                className={activeSection === section.id ? "admin-nav-link is-active" : "admin-nav-link"}
                onClick={() => {
                  setActiveSection(section.id);
                  setError("");
                  setNotice("");
                }}
              >
                {section.label}
                {section.id === "applications" && (
                  <span className="admin-count">{applications.total}</span>
                )}
              </button>
            ))}
          </nav>
          <Link className="admin-back-link" href="/">← Siteyi görüntüle</Link>
        </aside>

        <section className="admin-content">
          <div className="admin-content-heading">
            <div>
              <p className="eyebrow">İÇERİKLERİNİ YÖNET</p>
              <h2>{sections.find((section) => section.id === activeSection)?.label}</h2>
            </div>
            <button type="button" className="admin-refresh" onClick={() => void loadPanel()}>
              Yenile ↻
            </button>
          </div>

          {error && <p className="admin-alert error" role="alert">{error}</p>}
          {notice && <p className="admin-alert success" role="status">{notice}</p>}
          {loading && <p className="admin-loading">İçerikler yükleniyor…</p>}

          {!loading && activeSection === "settings" && (
            <form className="admin-form settings-form" onSubmit={saveSettings}>
              <label>
                Zirve tarihi
                <input name="eventDate" required maxLength={100} defaultValue={settings.eventDate} />
              </label>
              <label>
                Mekân
                <input name="venue" required maxLength={240} defaultValue={settings.venue} />
              </label>
              <label>
                Instagram profil bağlantısı
                <input name="instagramUrl" type="url" required defaultValue={settings.instagramUrl} />
              </label>
              <label>
                Son başvuru tarihi
                <input name="applicationDeadline" type="datetime-local" defaultValue={localDateTime(settings.applicationDeadline)} />
              </label>
              <label>
                KVKK aydınlatma metni bağlantısı
                <input name="applicationPolicyUrl" type="url" placeholder="https://..." defaultValue={settings.applicationPolicyUrl} />
              </label>
              <label className="admin-checkbox">
                <input name="applicationOpen" type="checkbox" defaultChecked={settings.applicationOpen} />
                Ekip başvuruları açık
              </label>
              <p className="admin-form-note">
                Aydınlatma metni bağlantısı eklenmeden başvuru formu gönderime açılmaz.
              </p>
              <button className="button button-dark" type="submit" disabled={saving}>
                {saving ? "Kaydediliyor…" : "Ayarları kaydet"} <span aria-hidden="true">↗</span>
              </button>
            </form>
          )}

          {!loading && activeSection === "announcements" && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={saveAnnouncement}>
                <h3>Yeni duyuru</h3>
                <label>Başlık<input name="title" required minLength={3} maxLength={140} /></label>
                <label>İçerik<textarea name="body" required minLength={3} maxLength={3000} rows={4} /></label>
                <label className="admin-checkbox"><input name="published" type="checkbox" /> Hemen yayınla</label>
                <button className="button button-dark" type="submit" disabled={saving}>Duyuru ekle <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>Mevcut duyurular ({announcements.length})</h3>
                {announcements.length === 0 && <p>Henüz duyuru eklenmedi.</p>}
                {announcements.map((item) => (
                  <article className="admin-record" key={item.id}>
                    <div><h4>{item.title}</h4><p>{item.body}</p><small>{new Date(item.createdAt).toLocaleDateString("tr-TR")}</small></div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => void updateAnnouncement(item, { published: !item.published })}>
                        {item.published ? "Yayından kaldır" : "Yayınla"}
                      </button>
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("announcements", item.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && activeSection === "applications" && (
            <div className="admin-stack">
              <div className="application-total-card">
                <span>TOPLAM EKİP BAŞVURUSU</span>
                <strong>{applications.total}</strong>
                <small>Sayaç her yeni başvuruda otomatik artar.</small>
              </div>
              <div className="admin-record-list">
                <div className="application-list-heading">
                  <h3>Başvurular ({filteredApplications.length})</h3>
                  <label>
                    Departmana göre filtrele
                    <select
                      value={applicationDepartmentFilter}
                      onChange={(event) => {
                        const value = event.target.value;
                        setApplicationDepartmentFilter(
                          value === "all"
                            ? "all"
                            : isApplicationDepartment(value)
                              ? value
                              : "all",
                        );
                      }}
                    >
                      <option value="all">Tüm departmanlar</option>
                      {applicationDepartmentIds.map((departmentId) => (
                        <option key={departmentId} value={departmentId}>
                          {departmentId} · {applicationDepartments[departmentId].name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {filteredApplications.length === 0 && (
                  <p>
                    {applications.items.length === 0
                      ? "Henüz ekip başvurusu yok."
                      : "Bu departmanda başvuru bulunmuyor."}
                  </p>
                )}
                {filteredApplications.map((item) => {
                  const department = item.department
                    ? applicationDepartments[item.department]
                    : null;

                  return (
                  <article className="admin-record application-record" key={item.id}>
                    <div className="application-record-main">
                      <h4>{item.fullName}</h4>
                      <p className="application-department-label">
                        {department
                          ? `${item.department} · ${department.name}`
                          : `Önceki form · ${item.interestArea}`}
                      </p>
                      <p><a href={`mailto:${item.email}`}>{item.email}</a> · {item.schoolOrWorkplace}</p>
                      <p><strong>Motivasyon:</strong> {item.motivation}</p>
                      {department && (
                        <dl className="application-department-answers">
                          {department.fields.map((field) => {
                            const answer = item.departmentAnswers[field.key];
                            if (!answer) return null;
                            return (
                              <div key={field.key}>
                                <dt>{field.label}</dt>
                                <dd>{answer}</dd>
                              </div>
                            );
                          })}
                        </dl>
                      )}
                      <small>{new Date(item.createdAt).toLocaleString("tr-TR")}</small>
                    </div>
                    <label className="application-status">
                      Durum
                      <select value={item.status} onChange={(event) => void updateApplicationStatus(item.id, event.target.value as ApplicationRecord["status"])}>
                        <option value="pending">Yeni</option>
                        <option value="reviewing">İnceleniyor</option>
                        <option value="accepted">Kabul</option>
                        <option value="rejected">Olumsuz</option>
                      </select>
                    </label>
                  </article>
                  );
                })}
              </div>
            </div>
          )}

          {!loading && (activeSection === "team" || activeSection === "speakers") && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={(event) => void savePerson(event, recordSection)}>
                <h3>{activeSection === "team" ? "Ekip üyesi ekle" : "Konuşmacı ekle"}</h3>
                <label>Ad soyad<input name="name" required minLength={2} maxLength={100} /></label>
                <label>Görev / unvan<input name="title" required minLength={2} maxLength={120} /></label>
                <label>Fotoğraf URL’si (isteğe bağlı)<input name="imageUrl" type="url" /></label>
                <label>Sıra<input name="sortOrder" type="number" min={0} max={1000} defaultValue={0} /></label>
                <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked /> Sitede göster</label>
                <button className="button button-dark" type="submit" disabled={saving}>Ekle <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>{activeSection === "team" ? "Ekip üyeleri" : "Konuşmacılar"} ({records.length})</h3>
                {records.length === 0 && <p>Henüz kayıt eklenmedi.</p>}
                {records.map((person) => (
                  <article className="admin-record" key={person.id}>
                    <div>
                      <h4>{person.name}</h4>
                      <p>{person.title}</p>
                      <small>{person.visible ? "Sitede yayında" : "Gizli"}</small>
                    </div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => void requestJson(`/api/admin/people/${person.id}`, { method: "PATCH", body: JSON.stringify({ ...person, visible: !person.visible }) }).then(loadPanel).catch((actionError: Error) => setError(actionError.message))}>
                        {person.visible ? "Gizle" : "Yayınla"}
                      </button>
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("people", person.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && activeSection === "sponsors" && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={saveSponsor}>
                <h3>Sponsor ekle</h3>
                <label>Marka adı<input name="name" required minLength={2} maxLength={100} /></label>
                <label>Logo URL’si (isteğe bağlı)<input name="logoUrl" type="url" /></label>
                <label>Web sitesi (isteğe bağlı)<input name="websiteUrl" type="url" /></label>
                <label>Sıra<input name="sortOrder" type="number" min={0} max={1000} defaultValue={0} /></label>
                <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked /> Sitede göster</label>
                <button className="button button-dark" type="submit" disabled={saving}>Sponsor ekle <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>Sponsorlar ({sponsors.length})</h3>
                {sponsors.length === 0 && <p>Henüz sponsor eklenmedi.</p>}
                {sponsors.map((sponsor) => (
                  <article className="admin-record" key={sponsor.id}>
                    <div><h4>{sponsor.name}</h4><small>{sponsor.visible ? "Sitede yayında" : "Gizli"}</small></div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => void requestJson(`/api/admin/sponsors/${sponsor.id}`, { method: "PATCH", body: JSON.stringify({ ...sponsor, visible: !sponsor.visible }) }).then(loadPanel).catch((actionError: Error) => setError(actionError.message))}>
                        {sponsor.visible ? "Gizle" : "Yayınla"}
                      </button>
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("sponsors", sponsor.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
