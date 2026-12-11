import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function HakkimizdaPage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>HAKKIMIZDA</span>
            <span>ELİS ÇALIŞTAY</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">KİMİZ?</p>
              <h1>
                Sınırlar
                <br />
                <span>kırılıyor.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              ELİS ÇALIŞTAY; yaratıcı düşüncelerin, ilhamın ve keşfetmenin
              birleştiği yeni nesil bir çalıştay.
            </p>
          </div>
          <div className="about-grid">
            <div className="about-copy">
              <p>
                ELİS ÇALIŞTAY; yaratıcı düşüncelerin, ilhamın ve keşfetmenin
                birleştiği yeni nesil bir çalıştay.
              </p>
              <p>
                Farklı disiplinlerden insanları aynı masada bir araya getiriyor;
                kısıtlamaları aşarak, birlikte yeni yollar açıyoruz.
              </p>
              <p>
                Medya, iletişim, tasarım, sanat ve teknoloji alanlarında çalışan
                profesyonellerle iş birliği yapıyor, bilgi paylaşımını teşvik ediyoruz.
              </p>
              <p>
                Katılımcılarımız için öğrenme fırsatları sunuyor, mentorluk programları
                ve atölye çalışmalarıyla pratik deneyim kazanmalarını sağlıyoruz.
              </p>
              <Link className="underlined-link" href="/basvuru">
                Bu buluşmanın parçası ol <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div className="about-stats" aria-label="Çalıştay başlıkları">
            <div>
              <span className="stat-number">01</span>
              <span className="stat-caption">Kırılan sınırlar</span>
            </div>
            <div>
              <span className="stat-number">02</span>
              <span className="stat-caption">Gerçek bağlantılar</span>
            </div>
            <div>
              <span className="stat-number">03</span>
              <span className="stat-caption">Ortak bir gelecek</span>
            </div>
            <span className="stat-aside">
              BİRLİKTE
              <br /> İLERİYE →
            </span>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
