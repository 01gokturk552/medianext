import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import ReferencePhotoCapture from "@/components/reference-photo";
import { getPanelAccess } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
import {
  applicationDepartments,
  isApplicationDepartment,
} from "@/lib/content-types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katılımcı Doğrulama | MediaNext",
  robots: { index: false, follow: false },
};

const statusLabels: Record<string, string> = {
  pending: "Yeni",
  reviewing: "İnceleniyor",
  accepted: "Kabul edildi",
  rejected: "Olumsuz",
};

export default async function KapiPage({
  params,
}: PageProps<"/kapi/[id]">) {
  const access = await getPanelAccess();
  if (!access.ok) {
    if (access.status === 401) redirect("/admin/sign-in");
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <Link className="wordmark" href="/" aria-label="MediaNext ana sayfa">
            <Image className="brand-logo" src="/medianext-logo.png" alt="MediaNext Zirvesi" width={768} height={768} />
          </Link>
          <h1>Bu alana erişim izniniz yok.</h1>
          <p>{access.message}</p>
          <Link className="button button-dark" href="/admin">Panele dön <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  const { id } = await params;
  const sql = getSql();
  const rows = await sql`
    SELECT id, full_name, email, school_or_workplace, department,
           department_answers, interest_area, motivation, status,
           reference_photo, created_at
    FROM applications
    WHERE id = ${id}
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) notFound();

  if (access.department && row.department !== access.department) {
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <h1>Bu başvuruya erişim izniniz yok.</h1>
          <p>Yalnızca kendi departmanınızdaki başvuruları görüntüleyebilirsiniz.</p>
          <Link className="button button-dark" href="/admin">Panele dön <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  const department =
    row.department && isApplicationDepartment(row.department)
      ? applicationDepartments[row.department]
      : null;
  const answers =
    typeof row.department_answers === "object" && row.department_answers !== null
      ? (row.department_answers as Record<string, unknown>)
      : {};
  const status = statusLabels[String(row.status)] ?? String(row.status);

  return (
    <main className="kapi-page">
      <header className="kapi-header">
        <Link className="wordmark" href="/" aria-label="MediaNext ana sayfa">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="/medianext-logo.png" alt="MediaNext Zirvesi" />
        </Link>
        <Link className="admin-back-link" href="/admin">← Panele dön</Link>
      </header>

      <section className="kapi-card">
        <p className="eyebrow">KATILIMCI DOĞRULAMA</p>
        <h1>{String(row.full_name)}</h1>
        <p className={`kapi-status kapi-status-${String(row.status)}`}>
          {status}
        </p>

        <dl className="kapi-details">
          <div><dt>E-posta</dt><dd><a href={`mailto:${String(row.email)}`}>{String(row.email)}</a></dd></div>
          <div><dt>Okul / çalışma alanı</dt><dd>{String(row.school_or_workplace)}</dd></div>
          <div><dt>Departman</dt><dd>{row.department ? String(row.department) : row.interest_area ? String(row.interest_area) : "—"}</dd></div>
          <div><dt>Başvuru tarihi</dt><dd>{new Date(String(row.created_at)).toLocaleString("tr-TR")}</dd></div>
        </dl>

        {department && department.fields.length > 0 && (
          <dl className="kapi-details">
            {department.fields.map((field) => {
              const answer = answers[field.key];
              if (typeof answer !== "string" || !answer) return null;
              return (
                <div key={field.key}>
                  <dt>{field.label}</dt>
                  <dd>{answer}</dd>
                </div>
              );
            })}
          </dl>
        )}

        <div className="kapi-motivation">
          <h3>Motivasyon</h3>
          <p>{String(row.motivation)}</p>
        </div>

        <ReferencePhotoCapture
          applicationId={String(row.id)}
          existingPhoto={row.reference_photo ? String(row.reference_photo) : null}
        />
      </section>
    </main>
  );
}
