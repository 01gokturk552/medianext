"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { upload } from "@vercel/blob/client";
import { requestJson } from "@/components/admin-panel";

type PrVideo = {
  id: string;
  title: string;
  videoUrl: string;
  caption: string;
  scheduledAt: string;
  status: string;
  error: string | null;
  createdBy: string;
};

type PrItem = {
  id: string;
  name: string;
  description: string;
  photoUrl: string;
  sortOrder: number;
  createdBy: string;
};

type DepotItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  note: string;
  updatedBy: string;
  updatedAt: string;
};

type MailCampaign = {
  id: string;
  department: string;
  subject: string;
  body: string;
  recipients: string[];
  sendAt: string;
  status: string;
  error: string | null;
  sentAt: string | null;
  createdBy: string;
};

type IntegrationStatus = {
  googleOAuthConfigured: boolean;
  googleConnected: boolean;
  googleEmail: string;
  instagramConfigured: boolean;
};

const statusLabels: Record<string, string> = {
  scheduled: "Zamanlandı",
  publishing: "Yayınlanıyor",
  published: "Yayında",
  sent: "Gönderildi",
  failed: "Hata",
  cancelled: "İptal",
  sending: "Gönderiliyor",
};

function ModuleMessage({ error, notice }: { error: string; notice: string }) {
  if (!error && !notice) return null;
  return (
    <p className={error ? "admin-form-error" : "admin-form-note"} role="status">
      {error || notice}
    </p>
  );
}

export function PrVideosModule() {
  const [videos, setVideos] = useState<PrVideo[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [scheduledAtValue, setScheduledAtValue] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [nextVideos, nextIntegrations] = await Promise.all([
        requestJson<PrVideo[]>("/api/admin/pr-videos"),
        requestJson<IntegrationStatus>("/api/admin/integrations"),
      ]);
      setVideos(nextVideos);
      setIntegrations(nextIntegrations);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setScheduledAtValue(
      new Date(Date.now() + 60 * 60 * 1000)
        .toISOString()
        .slice(0, 16),
    );
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Lütfen bir video dosyası seçin.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      setUploading(true);
      const blob = await upload(`pr-videos/${file.name}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/blob-upload",
      });
      setUploading(false);
      await requestJson("/api/admin/pr-videos", {
        method: "POST",
        body: JSON.stringify({
          title: String(data.get("title") ?? ""),
          videoUrl: blob.url,
          caption: String(data.get("caption") ?? ""),
          scheduledAt: String(data.get("scheduledAt") ?? ""),
        }),
      });
      form.reset();
      if (fileRef.current) fileRef.current.value = "";
      setNotice("Video planlandı — tarihi gelince Instagram'a gönderilecek.");
      await load();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Video eklenemedi.",
      );
    } finally {
      setUploading(false);
      setSaving(false);
    }
  }

  async function cancelVideo(video: PrVideo) {
    try {
      await requestJson(`/api/admin/pr-videos/${video.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "İşlem başarısız.");
    }
  }

  async function removeVideo(video: PrVideo) {
    if (!window.confirm(`"${video.title}" silinsin mi?`)) return;
    try {
      await requestJson(`/api/admin/pr-videos/${video.id}`, { method: "DELETE" });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Silinemedi.");
    }
  }

  return (
    <div className="admin-stack">
      <form className="admin-form" onSubmit={onSubmit}>
        <h3>Yeni video planla</h3>
        <label>Başlık<input name="title" required minLength={3} maxLength={140} /></label>
        <label>
          Video dosyası (mp4)
          <input ref={fileRef} name="video" type="file" accept="video/mp4,video/quicktime" required />
        </label>
        <label>Instagram açıklaması<textarea name="caption" maxLength={2200} rows={3} placeholder="Gönderi caption'ı (opsiyonel)" /></label>
        <label>Paylaşım tarihi<input name="scheduledAt" type="datetime-local" required value={scheduledAtValue} onChange={(e) => setScheduledAtValue(e.target.value)} /></label>
        <ModuleMessage error={error} notice={notice} />
        {integrations && !integrations.instagramConfigured && (
          <p className="admin-form-note">
            Instagram bağlı değil — INSTAGRAM_ACCESS_TOKEN ve INSTAGRAM_USER_ID ortam değişkenleri gerekli.
          </p>
        )}
        <button className="button button-dark" type="submit" disabled={saving}>
          {uploading ? "Yükleniyor…" : saving ? "Kaydediliyor…" : "Planla"} <span aria-hidden="true">↗</span>
        </button>
      </form>
      <div className="admin-record-list">
        <h3>Planlanan videolar ({videos.length})</h3>
        {loading && <p>Yükleniyor…</p>}
        {!loading && videos.length === 0 && <p>Henüz video planlanmadı.</p>}
        {videos.map((video) => (
          <article className="admin-record" key={video.id}>
            <div>
              <h4>{video.title}</h4>
              <p>{video.caption || "—"}</p>
              <small>
                {new Date(video.scheduledAt).toLocaleString("tr-TR")} · {statusLabels[video.status] ?? video.status}
                {video.error ? ` · ${video.error}` : ""}
              </small>
            </div>
            <div className="admin-record-actions">
              {video.status === "scheduled" && (
                <button type="button" onClick={() => void cancelVideo(video)}>İptal</button>
              )}
              <button type="button" className="danger-link" onClick={() => void removeVideo(video)}>Sil</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PrInventoryModule() {
  const [items, setItems] = useState<PrItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await requestJson<PrItem[]>("/api/admin/pr-inventory"));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = fileRef.current?.files?.[0];
    setSaving(true);
    setError("");
    setNotice("");
    try {
      let photoUrl = "";
      if (file) {
        setUploading(true);
        const blob = await upload(`pr-inventory/${file.name}`, file, {
          access: "public",
          handleUploadUrl: "/api/admin/blob-upload",
        });
        setUploading(false);
        photoUrl = blob.url;
      }
      await requestJson("/api/admin/pr-inventory", {
        method: "POST",
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          description: String(data.get("description") ?? ""),
          photoUrl,
          sortOrder: 0,
        }),
      });
      form.reset();
      if (fileRef.current) fileRef.current.value = "";
      setNotice("Eşya eklendi.");
      await load();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Eklenemedi.");
    } finally {
      setUploading(false);
      setSaving(false);
    }
  }

  async function removeItem(item: PrItem) {
    if (!window.confirm(`"${item.name}" silinsin mi?`)) return;
    try {
      await requestJson(`/api/admin/pr-inventory/${item.id}`, { method: "DELETE" });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Silinemedi.");
    }
  }

  return (
    <div className="admin-stack">
      <form className="admin-form" onSubmit={onSubmit}>
        <h3>Yeni PR eşyası</h3>
        <label>Eşya adı<input name="name" required minLength={2} maxLength={140} placeholder="Örn. Basın kiti, Rozet" /></label>
        <label>Açıklama<textarea name="description" maxLength={1000} rows={3} /></label>
        <label>Fotoğraf (opsiyonel)<input ref={fileRef} name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        <ModuleMessage error={error} notice={notice} />
        <button className="button button-dark" type="submit" disabled={saving}>
          {uploading ? "Yükleniyor…" : saving ? "Kaydediliyor…" : "Ekle"} <span aria-hidden="true">↗</span>
        </button>
      </form>
      <div className="admin-record-list">
        <h3>Mevcut eşyalar ({items.length})</h3>
        {loading && <p>Yükleniyor…</p>}
        {!loading && items.length === 0 && <p>Henüz eşya eklenmedi.</p>}
        {items.map((item) => (
          <article className="admin-record" key={item.id}>
            {item.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.photoUrl} alt={item.name} className="admin-record-thumb" />
            )}
            <div>
              <h4>{item.name}</h4>
              <p>{item.description || "—"}</p>
              <small>{item.createdBy}</small>
            </div>
            <div className="admin-record-actions">
              <button type="button" className="danger-link" onClick={() => void removeItem(item)}>Sil</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function DepotModule() {
  const [items, setItems] = useState<DepotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await requestJson<DepotItem[]>("/api/admin/depot"));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/admin/depot", {
        method: "POST",
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          quantity: Number(data.get("quantity") ?? 0),
          unit: String(data.get("unit") ?? "adet"),
          note: String(data.get("note") ?? ""),
        }),
      });
      form.reset();
      setNotice("Depo kaydı eklendi.");
      await load();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Eklenemedi.");
    } finally {
      setSaving(false);
    }
  }

  async function adjust(item: DepotItem, delta: number) {
    try {
      await requestJson(`/api/admin/depot/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: Math.max(0, item.quantity + delta) }),
      });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Güncellenemedi.");
    }
  }

  async function saveQuantity(item: DepotItem, value: string) {
    const quantity = Number(value);
    if (!Number.isInteger(quantity) || quantity < 0) return;
    try {
      await requestJson(`/api/admin/depot/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Güncellenemedi.");
    }
  }

  async function removeItem(item: DepotItem) {
    if (!window.confirm(`"${item.name}" silinsin mi?`)) return;
    try {
      await requestJson(`/api/admin/depot/${item.id}`, { method: "DELETE" });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Silinemedi.");
    }
  }

  return (
    <div className="admin-stack">
      <form className="admin-form" onSubmit={onSubmit}>
        <h3>Yeni depo kalemi</h3>
        <label>Kalem adı<input name="name" required minLength={2} maxLength={140} placeholder="Örn. Su, Suçisi, Çay" /></label>
        <div className="admin-form-row">
          <label>Miktar<input name="quantity" type="number" min={0} defaultValue={0} required /></label>
          <label>Birim<input name="unit" defaultValue="adet" maxLength={30} /></label>
        </div>
        <label>Not<textarea name="note" maxLength={500} rows={2} /></label>
        <ModuleMessage error={error} notice={notice} />
        <button className="button button-dark" type="submit" disabled={saving}>
          {saving ? "Kaydediliyor…" : "Ekle"} <span aria-hidden="true">↗</span>
        </button>
      </form>
      <div className="admin-record-list">
        <h3>Depo durumu ({items.length})</h3>
        {loading && <p>Yükleniyor…</p>}
        {!loading && items.length === 0 && <p>Henüz depo kalemi yok.</p>}
        {items.map((item) => (
          <article className="admin-record" key={item.id}>
            <div>
              <h4>{item.name}</h4>
              <p>{item.note || "—"}</p>
              <small>
                Son güncelleme: {new Date(item.updatedAt).toLocaleString("tr-TR")} · {item.updatedBy}
              </small>
            </div>
            <div className="admin-record-actions depot-actions">
              <button type="button" onClick={() => void adjust(item, -1)}>−</button>
              <input
                type="number"
                min={0}
                defaultValue={item.quantity}
                key={`${item.id}-${item.quantity}`}
                onBlur={(event) => void saveQuantity(item, event.target.value)}
                className="depot-quantity-input"
                aria-label={`${item.name} miktarı`}
              />
              <span className="depot-unit">{item.unit}</span>
              <button type="button" onClick={() => void adjust(item, 1)}>+</button>
              <button type="button" className="danger-link" onClick={() => void removeItem(item)}>Sil</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function MailModule({
  department,
  canManageGoogle,
}: {
  department: "FINANS" | "IK";
  canManageGoogle: boolean;
}) {
  const [campaigns, setCampaigns] = useState<MailCampaign[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sendAtValue, setSendAtValue] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [nextCampaigns, nextIntegrations] = await Promise.all([
        requestJson<MailCampaign[]>("/api/admin/mail-campaigns"),
        requestJson<IntegrationStatus>("/api/admin/integrations"),
      ]);
      setCampaigns(nextCampaigns);
      setIntegrations(nextIntegrations);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSendAtValue(
      new Date(Date.now() + 60 * 60 * 1000)
        .toISOString()
        .slice(0, 16),
    );
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await requestJson("/api/admin/mail-campaigns", {
        method: "POST",
        body: JSON.stringify({
          department: String(data.get("department") ?? ""),
          subject: String(data.get("subject") ?? ""),
          body: String(data.get("body") ?? ""),
          recipients: String(data.get("recipients") ?? ""),
          sendAt: String(data.get("sendAt") ?? ""),
        }),
      });
      form.reset();
      setNotice("Kampanya planlandı — tarihi gelince gönderilecek.");
      await load();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Oluşturulamadı.");
    } finally {
      setSaving(false);
    }
  }

  async function cancelCampaign(campaign: MailCampaign) {
    try {
      await requestJson(`/api/admin/mail-campaigns/${campaign.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "İşlem başarısız.");
    }
  }

  async function removeCampaign(campaign: MailCampaign) {
    if (!window.confirm(`"${campaign.subject}" kampanyası silinsin mi?`)) return;
    try {
      await requestJson(`/api/admin/mail-campaigns/${campaign.id}`, { method: "DELETE" });
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Silinemedi.");
    }
  }

  return (
    <div className="admin-stack">
      <form className="admin-form" onSubmit={onSubmit}>
        <h3>Yeni mail kampanyası</h3>
        <input type="hidden" name="department" value={department} />
        <label>Konu<input name="subject" required minLength={3} maxLength={200} /></label>
        <label>Mesaj<textarea name="body" required minLength={10} maxLength={20000} rows={6} /></label>
        <label>
          Alıcılar (her satıra bir e-posta)
          <textarea name="recipients" required rows={4} placeholder={"ornek@mail.com\nbaska@mail.com"} />
        </label>
        <label>Gönderim tarihi<input name="sendAt" type="datetime-local" required value={sendAtValue} onChange={(e) => setSendAtValue(e.target.value)} /></label>
        <ModuleMessage error={error} notice={notice} />
        {integrations && !integrations.googleConnected && (
          <p className="admin-form-note">
            {department === "FINANS"
              ? "Google hesabı bağlı değil — kampanyalar gönderilemez."
              : "Google hesabı bağlı değil — onay/red mailleri gönderilemez."}
            {canManageGoogle && integrations.googleOAuthConfigured && (
              <>
                {" "}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/api/admin/google/start">Google hesabını bağla</a>
              </>
            )}
          </p>
        )}
        {integrations?.googleConnected && integrations.googleEmail && (
          <p className="admin-form-note">Bağlı hesap: {integrations.googleEmail}</p>
        )}
        <button className="button button-dark" type="submit" disabled={saving}>
          {saving ? "Kaydediliyor…" : "Planla"} <span aria-hidden="true">↗</span>
        </button>
      </form>
      <div className="admin-record-list">
        <h3>Kampanyalar ({campaigns.filter((c) => c.department === department).length})</h3>
        {loading && <p>Yükleniyor…</p>}
        {!loading && campaigns.filter((c) => c.department === department).length === 0 && (
          <p>Henüz kampanya yok.</p>
        )}
        {campaigns
          .filter((c) => c.department === department)
          .map((campaign) => (
          <article className="admin-record" key={campaign.id}>
            <div>
              <h4>{campaign.subject}</h4>
              <p>
                {campaign.recipients.length} alıcı · {campaign.department}
              </p>
              <small>
                {new Date(campaign.sendAt).toLocaleString("tr-TR")} · {statusLabels[campaign.status] ?? campaign.status}
                {campaign.error ? ` · ${campaign.error}` : ""}
              </small>
            </div>
            <div className="admin-record-actions">
              {campaign.status === "scheduled" && (
                <button type="button" onClick={() => void cancelCampaign(campaign)}>İptal</button>
              )}
              <button type="button" className="danger-link" onClick={() => void removeCampaign(campaign)}>Sil</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
