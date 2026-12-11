import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { notFound } from "next/navigation";

const commissions: Record<string, {
  name: string;
  description: string;
  president: string;
  topics: string[];
}> = {
  "program": {
    name: "Program Komisyonu",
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
  "iletisim": {
    name: "İletişim Komisyonu",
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
  "teknik": {
    name: "Teknik Komisyonu",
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
  "konaklama": {
    name: "Konaklama Komisyonu",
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
  "guvenlik": {
    name: "Güvenlik Komisyonu",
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
  "sosyal-medya": {
    name: "Sosyal Medya Komisyonu",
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
};

export default function CommissionPage({ params }: { params: { slug: string } }) {
  const commission = commissions[params.slug];

  if (!commission) {
    notFound();
  }

  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>KOMİSYONLAR</span>
            <span>{commission.name.toUpperCase()}</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">KOMİSYON DETAYLARI</p>
              <h1>
                {commission.name}
              </h1>
            </div>
            <p className="page-heading-copy">
              {commission.description}
            </p>
          </div>
          <div className="about-grid">
            <div className="about-copy">
              <p className="eyebrow" style={{ color: "var(--accent)", marginBottom: "16px" }}>
                KOMİSYON BAŞKANI
              </p>
              <h3 style={{ fontSize: "24px", marginBottom: "12px" }}>
                {commission.president}
              </h3>
              <p>
                Komisyon başkanı olarak {commission.name}'ın tüm faaliyetlerini
                yönetiyor ve koordine ediyor.
              </p>
            </div>
          </div>
          <div className="section-label" style={{ marginTop: "40px", marginBottom: "20px" }}>
            <span>KONULAR</span>
            <span>GÖREVLENME ALANLAR</span>
          </div>
          <div className="about-grid">
            <div className="about-copy">
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {commission.topics.map((topic, index) => (
                  <li key={index} style={{ 
                    padding: "12px 0", 
                    borderBottom: "1px solid var(--line)",
                    color: "#b7b1b2",
                    fontSize: "14px"
                  }}>
                    <span style={{ color: "var(--accent)", marginRight: "10px" }}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="page-controls">
            <Link className="button button-dark" href="/komisyonlar">
              Tüm Komisyonlar <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
