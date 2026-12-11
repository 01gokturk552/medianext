import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const commissions = [
  {
    id: "program",
    name: "Program Komisyonu",
    slug: "program",
    description: "Etkinlik programını, konuşmacıları ve atölyeleri planlayan komisyon.",
    president: "Ahmet Yılmaz",
    topics: [
      "Konuşmacı davetleri ve iletişimi",
      "Program akışı planlama",
      "Atölye oturumları tasarımı",
      "Zaman çizelgesi yönetimi",
      "Etkinlik akışı koordinasyonu"
    ]
  },
  {
    id: "iletisim",
    name: "İletişim Komisyonu",
    slug: "iletisim",
    description: "Dış ilişkiler, sponsorluklar ve medya iletişiminden sorumlu komisyon.",
    president: "Zeynep Demir",
    topics: [
      "Sponsor görüşmeleri",
      "Medya basın bülteni",
      "Sosyal medya yönetimi",
      "Basın açıklamaları",
      "Dış ilişkiler"
    ]
  },
  {
    id: "teknik",
    name: "Teknik Komisyonu",
    slug: "teknik",
    description: "Ses, ışık ve sahne düzenlemelerinden sorumlu teknik ekip.",
    president: "Mehmet Kaya",
    topics: [
      "Ses sistemi kurulumu",
      "Işık tasarımı",
      "Sahne düzenlemeleri",
      "Teknik ekip koordinasyonu",
      "Ekipman yönetimi"
    ]
  },
  {
    id: "konaklama",
    name: "Konaklama Komisyonu",
    slug: "konaklama",
    description: "Katılımcı konaklaması ve lojistik koordinasyonundan sorumlu komisyon.",
    president: "Ayşe Çelik",
    topics: [
      "Konaklama yerleri tespiti",
      "Lojistik planlama",
      "Ulaşım koordinasyonu",
      "Konaklama yönetimi",
      "Katılımcı karşılanması"
    ]
  },
  {
    id: "guvenlik",
    name: "Güvenlik Komisyonu",
    slug: "guvenlik",
    description: "Etkinlik güvenliği ve acil durum yönetiminden sorumlu komisyon.",
    president: "Caner Öztürk",
    topics: [
      "Güvenlik planlaması",
      "Acil durum senaryoları",
      "Güvenlik ekibi koordinasyonu",
      "Risk değerlendirmesi",
      "Katılımcı güvenliği"
    ]
  },
  {
    id: "sosyal-medya",
    name: "Sosyal Medya Komisyonu",
    slug: "sosyal-medya",
    description: "Sosyal medya içerikleri ve dijital pazarlamadan sorumlu komisyon.",
    president: "Elif Şahin",
    topics: [
      "Sosyal medya stratejisi",
      "İçerik üretimi",
      "Dijital pazarlama",
      "Topluluk yönetimi",
      "Hashtag kampanyaları"
    ]
  }
];

export default function KomisyonlarPage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>KOMİSYONLAR</span>
            <span>ETKİNLİK YÖNETİMİ</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">KOMİSYONLARIMIZ</p>
              <h1>
                Her komisyon
                <br />
                <span>kendi alanında.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              ELİS ÇALIŞTAY'ın her yönünü yöneten profesyonel komisyonlarımız
              ile tanışın.
            </p>
          </div>
          <div className="commission-grid">
            {commissions.map((commission) => (
              <Link
                key={commission.id}
                className="commission-card"
                href={`/komisyonlar/${commission.slug}`}
              >
                <span className="card-index">{String(commissions.indexOf(commission) + 1).padStart(2, "0")}</span>
                <h3>{commission.name}</h3>
                <p>{commission.description}</p>
                <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
