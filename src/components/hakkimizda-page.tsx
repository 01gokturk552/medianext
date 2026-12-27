"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export type HakkimizdaSection =
  | "overview"
  | "biz-kimiz"
  | "amacimiz"
  | "vizyon-misyon";

const tabs: Array<{ id: HakkimizdaSection; href: string; label: string }> = [
  { id: "overview", href: "/hakkimizda", label: "Genel Bakış" },
  { id: "biz-kimiz", href: "/hakkimizda/biz-kimiz", label: "Biz Kimiz?" },
  { id: "amacimiz", href: "/hakkimizda/amacimiz", label: "Ne Amaçlıyoruz?" },
  {
    id: "vizyon-misyon",
    href: "/hakkimizda/vizyon-misyon",
    label: "Vizyon ve Misyon",
  },
];

const missionItems = [
  "Medya ve teknoloji sektörünün önde gelen firmalarını ve profesyonellerini gençlerle buluşturmak,",
  "Marka stantları aracılığıyla katılımcıların sektörel yenilikleri ve teknolojileri yakından tanımalarını sağlamak,",
  "Paneller ve söyleşilerle sektör deneyimlerini gençlere aktarmak,",
  "Fuaye alanında sosyal etkileşimi ve katılımcılar arası iletişimi destekleyen bir ortam oluşturmak,",
  "Gençlerin ortak ilgi alanları üzerinden tanışmalarını, fikir alışverişinde bulunmalarını ve yeni projeler geliştirmelerini teşvik etmek,",
  "Katılımcıların hem sektör profesyonelleriyle hem de birbirleriyle güçlü bağlantılar kurmalarına olanak tanımak,",
];

export default function HakkimizdaPage({
  section = "overview",
}: {
  section?: HakkimizdaSection;
}) {
  const showWho = section === "overview" || section === "biz-kimiz";
  const showPurpose = section === "overview" || section === "amacimiz";
  const showVisionMission =
    section === "overview" || section === "vizyon-misyon";

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="about-title"
        >
          <div className="section-label">
            <span>HAKKIMIZDA</span>
            <span>MEDIANEXT ZİRVESİ</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                {section === "biz-kimiz"
                  ? "BİZ KİMİZ?"
                  : section === "amacimiz"
                    ? "NE AMAÇLIYORUZ?"
                    : section === "vizyon-misyon"
                      ? "VİZYON VE MİSYON"
                      : "GENEL BAKIŞ"}
              </p>
              <h1 id="about-title">
                Fikirlerin
                <br />
                <span>buluşma noktası.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Medya ve teknoloji dünyasına ilgi duyan gençleri sektörün önde
              gelen profesyonelleri, markaları ve birbirleriyle buluşturan
              kapsamlı bir medya zirvesiyiz.
            </p>
          </div>

          <nav className="subpage-tabs" aria-label="Hakkımızda bölümleri">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                className={section === tab.id ? "button button-dark" : "button"}
                aria-current={section === tab.id ? "page" : undefined}
                style={{ padding: "8px 14px", fontSize: "0.85rem" }}
              >
                {tab.label}
              </Link>
            ))}
          </nav>

          {showWho && (
            <div className="prose">
              <p>
                Medya alanında eğitim gören gençler tarafından hayata geçirilen
                bu organizasyon; söyleşiler, paneller, soru-cevap oturumları ve
                fuaye alanındaki marka stantlarıyla katılımcılara sektörü farklı
                yönleriyle keşfetme fırsatı sunar.
              </p>
              <p>
                MediaNext, yalnızca bilgi edinilen bir etkinlik olmanın
                ötesinde, gençlerin hem sektör profesyonelleriyle hem de kendi
                ilgi alanlarını ve hedeflerini paylaşan diğer katılımcılarla
                tanışabildiği bir buluşma noktasıdır. Fuaye alanında oluşturulan
                sosyal ortam sayesinde katılımcıların fikir alışverişinde
                bulunmaları, yeni bağlantılar kurmaları, ortak ilgi alanlarını
                keşfetmeleri ve gelecekte birlikte hayata geçirebilecekleri
                projelerin ilk adımlarını atmaları hedeflenir.
              </p>
            </div>
          )}

          {showPurpose && (
            <div className="prose-block">
              <p className="eyebrow">NE AMAÇLIYORUZ?</p>
              <h2>Gençleri sektörle buluşturmak ve üretimi teşvik etmek.</h2>
              <p>
                Kâr amacı gütmeyen bir organizasyon olarak MediaNext&apos;in
                temel amacı; gençlerin medya ve teknoloji dünyasına daha yakından
                dâhil olmalarını sağlamak, bilgi ve deneyim paylaşımını
                desteklemek ve yeni iş birliklerine zemin hazırlamaktır.
              </p>
              <p>
                Katılımcıların sahne dışındaki fuaye alanında markalarla,
                konuşmacılarla ve diğer gençlerle birebir iletişim kurarak kalıcı
                projeler ve dostluklar geliştirmesini hedefliyoruz.
              </p>
            </div>
          )}

          {showVisionMission && (
            <>
              <div className="prose-block">
                <p className="eyebrow">VİZYONUMUZ</p>
                <h2>Önde gelenlerin, gelecek neslin buluşma platformu.</h2>
                <p>
                  Medya ve teknoloji dünyasının önde gelen markalarını, deneyimli
                  profesyonellerini ve geleceğin yaratıcı gençlerini aynı
                  platformda buluşturan, prestijli ve sürdürülebilir bir
                  organizasyon hâline gelmek.
                </p>
                <p>
                  Gençlerin yalnızca sektörü tanıdığı değil; birbirlerinden ilham
                  aldığı, fikirlerini projelere dönüştürdüğü, güçlü bağlantılar
                  kurduğu ve geleceğin medya dünyasında aktif rol aldığı bir
                  ekosistem oluşturmak.
                </p>
              </div>

              <div className="prose-block">
                <p className="eyebrow">MİSYONUMUZ</p>
                <h2>Gençlerle sektör arasında güçlü bir köprü.</h2>
                <p>
                  MediaNext&apos;in misyonu, gençlerle medya ve teknoloji sektörü
                  arasında güçlü bir köprü kurarak bilgi, deneyim, fikir ve
                  fırsat paylaşımını desteklemektir.
                </p>
                <p>Bu doğrultuda;</p>
                <ul className="mission-list">
                  {missionItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                  <li>
                    Kâr amacı gütmeden, gençlerin gelişimini ve sektörel
                    etkileşimi merkeze alan bir organizasyon gerçekleştirmek
                    temel amaçlarımız arasındadır.
                  </li>
                </ul>
              </div>
            </>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
