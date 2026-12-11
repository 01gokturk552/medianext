import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import AdminPanel from "@/components/admin-panel";
import { getPanelAccess } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const roleLabels: Record<string, string> = {
  owner: "Members Development",
  admin: "Admin",
  president: "Departman Başkanı",
  member: "Departman Üyesi",
};

export default async function AdminPage() {
  const access = await getPanelAccess();

  if (!access.ok && access.status === 401) {
    redirect("/admin/sign-in");
  }

  if (!access.ok) {
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <Link className="wordmark" href="/" aria-label="ELİS ÇALIŞTAY ana sayfa">
            <Image className="brand-logo" src="/elis-calistay-logo.png" alt="ELİS ÇALIŞTAY Zirvesi" width={768} height={768} />
          </Link>
          <h1>{access.status === 403 ? "Bu alana erişim izniniz yok." : "Yönetim paneli henüz yapılandırılmadı."}</h1>
          <p>
            {access.status === 403
              ? "Yönetici erişimi için yetkili organizatörle iletişime geçin."
              : "Vercel ortam değişkenlerinde Clerk anahtarlarını ve ADMIN_EMAILS listesini ayarlayın."}
          </p>
          <Link className="button button-dark" href="/">Ana sayfaya dön <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  return (
    <AdminPanel
      email={access.email}
      role={access.role}
      roleLabel={roleLabels[access.role]}
      department={access.department}
      canManageContent={access.canManageContent}
      canReviewApplications={access.canReviewApplications}
      canPostAnnouncements={access.canPostAnnouncements}
    />
  );
}
