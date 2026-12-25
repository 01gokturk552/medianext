import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  applicationDepartments,
  isApplicationDepartment,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

const departmentTopics: Partial<Record<ApplicationDepartmentId, string[]>> = {
  PR: [
    "Sosyal medya içerik planlaması ve yönetimi",
    "Duyuru ve basın metinlerinin hazırlanması",
    "Topluluk iletişimi ve etkileşim takibi",
    "Etkinlik öncesi ve sonrası tanıtım kampanyaları",
  ],
  SAHA: [
    "Katılımcı karşılama ve kayıt masası yönetimi",
    "Yönlendirme ve salon düzeni koordinasyonu",
    "Konuşmacı ve misafir ağırlama desteği",
    "Etkinlik akışı ve lojistik takibi",
  ],
  PRESS: [
    "Etkinlik günü fotoğraf ve video çekimleri",
    "Sosyal medya için anlık görsel ve reels üretimi",
    "Arşivleme ve basın kiti hazırlığı",
    "Kamera, tripod ve gimbal ekipman koordinasyonu",
  ],
  IT: [
    "Web sitesi, başvuru ve takip altyapısı yönetimi",
    "Yaka kartı (badge), 3’lü post ve görsel tasarım süreçleri",
    "Etkinlik günü teknik destek ve QR giriş sistemleri",
    "Dijital araç ve otomasyon süreçlerinin yürütülmesi",
  ],
  FINANS: [
    "Sponsorluk görüşmeleri ve iş birliği takibi",
    "Etkinlik bütçesi planlama ve gider kontrolü",
    "Kaynak yönetimi ve finansal raporlama",
    "Ayni ve nakdi desteklerin koordinasyonu",
  ],
  IK: [
    "Ekip başvurularının incelenmesi ve mülakat süreçleri",
    "Departman içi iletişim ve koordinasyon desteği",
    "Görev takibi ve ekip motivasyonu",
    "Yeni üyelerin oryantasyon süreçleri",
  ],
};

function resolveDepartment(slug: string): ApplicationDepartmentId | null {
  const upper = slug.toUpperCase();
  if (upper === "DELEGE" || !isApplicationDepartment(upper)) return null;
  return upper;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const id = resolveDepartment(slug);
  if (!id) return { title: "Departman | MediaNext Zirvesi" };
  const dept = applicationDepartments[id];
  return {
    title: `${dept.name} | MediaNext Zirvesi`,
    description: dept.description,
  };
}

export default async function EkipDetayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const id = resolveDepartment(slug);
  if (!id) notFound();

  const dept = applicationDepartments[id];
  const topics = departmentTopics[id] ?? [];

  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="team-detail-title"
        >
          <div className="section-label">
            <span>DEPARTMAN / {id}</span>
            <span>{dept.name.toLocaleUpperCase("tr-TR")}</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">MEDIANEXT EKİPLERİ</p>
              <h1 id="team-detail-title">{dept.name}</h1>
            </div>
            <p className="page-heading-copy">{dept.description}</p>
          </div>

          <div className="about-grid">
            <div className="about-copy">
              <h2>Görev ve Sorumluluk Alanları</h2>
              <ul>
                {topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
              {dept.taskNote && (
                <div
                  className="application-policy-note"
                  style={{ whiteSpace: "pre-line", marginTop: "20px" }}
                >
                  {dept.taskNote}
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "24px",
                }}
              >
                <Link className="button button-dark" href={`/basvuru/${id}`}>
                  {id} departmanına başvur <span aria-hidden="true">↗</span>
                </Link>
                <Link className="button" href="/ekipler">
                  ← Tüm departmanlar
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
