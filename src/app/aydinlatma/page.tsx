import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni | MediaNext Zirvesi",
  description:
    "MediaNext Zirvesi başvuru ve iletişim süreçleri kapsamında kişisel verilerin işlenmesine ilişkin KVKK aydınlatma metni.",
};

export default function AydinlatmaPage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="aydinlatma-title"
        >
          <div className="section-label">
            <span>YASAL / KVKK</span>
            <span>AYDINLATMA METNİ</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">6698 SAYILI KVKK</p>
              <h1 id="aydinlatma-title">
                Aydınlatma
                <br />
                <span>Metni.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              MediaNext Zirvesi kapsamında paylaştığınız kişisel verilerin
              işlenmesi, saklanması ve korunması hakkındaki bilgilendirme.
            </p>
          </div>

          <div className="about-grid">
            <div className="about-copy">
              <h2>1. Veri Sorumlusu</h2>
              <p>
                6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca
                kişisel verileriniz, <strong>MediaNext Zirvesi</strong>{" "}
                organizasyon ekibi tarafından aşağıda açıklanan kapsamda
                işlenmektedir.
              </p>

              <h2>2. İşlenen Kişisel Veriler</h2>
              <p>
                Başvuru ve iletişim formları aracılığıyla aşağıdaki bilgiler
                toplanabilmektedir:
              </p>
              <ul>
                <li>
                  <strong>Kimlik ve iletişim bilgileri:</strong> Ad soyad,
                  e-posta adresi, telefon numarası, Instagram kullanıcı adı.
                </li>
                <li>
                  <strong>Eğitim ve deneyim bilgileri:</strong> Okul adı, sınıf
                  bilgisi, deneyim özeti, başvuru motivasyonu ve departmana özel
                  soru yanıtları.
                </li>
                <li>
                  <strong>Portfolyo ve ekipman bilgileri:</strong> İsteğe bağlı
                  veya departman gereği paylaşılan çalışma bağlantıları, kamera
                  ve ekipman bilgileri.
                </li>
                <li>
                  <strong>İşlem güvenliği bilgileri:</strong> Başvuru zamanı,
                  değerlendirme durumu ve yönetim paneli erişim kayıtları.
                </li>
              </ul>

              <h2>3. Kişisel Verilerin İşlenme Amaçları</h2>
              <ul>
                <li>Ekip ve delege başvurularının alınması ve değerlendirilmesi,</li>
                <li>Uygun adaylarla iletişime geçilmesi ve mülakat/görev süreçlerinin yürütülmesi,</li>
                <li>Etkinlik günü giriş, kayıt, güvenlik ve saha koordinasyonunun sağlanması,</li>
                <li>Etkinlik duyuruları ve bilgilendirmelerin iletilmesi,</li>
                <li>Organizasyon süreçlerinin güvenliği ve yasal yükümlülüklerin yerine getirilmesi.</li>
              </ul>

              <h2>4. Hukuki Sebep ve Toplama Yöntemi</h2>
              <p>
                Kişisel verileriniz, web sitemizdeki başvuru formları ve resmi
                iletişim kanallarımız aracılığıyla elektronik ortamda; KVKK’nın
                5. maddesi kapsamında açık rızanızın bulunması, organizasyon
                süreçlerinin kurulması/ifası için gerekli olması ve veri
                sorumlusunun meşru menfaatleri hukuki sebeplerine dayanılarak
                işlenmektedir.
              </p>

              <h2>5. Kişisel Verilerin Aktarılması</h2>
              <p>
                Kişisel verileriniz üçüncü kişilere ticari amaçla satılmaz veya
                paylaşılmaz. Yalnızca başvurunuzun değerlendirilmesi için yetkili
                MediaNext Zirvesi ekip sorumlularıyla, teknik altyapı sağlayıcıları
                (barındırma ve veritabanı hizmetleri) ile ve yasal zorunluluk
                hâlinde yetkili kamu kurumlarıyla sınırlı olarak paylaşılabilir.
              </p>

              <h2>6. Saklama Süresi</h2>
              <p>
                Kişisel verileriniz, MediaNext Zirvesi başvuru, etkinlik ve
                raporlama süreçlerinin tamamlanmasının ardından gerekli yasal
                süreler boyunca saklanır; süre sonunda güvenli biçimde silinir,
                yok edilir veya anonim hâle getirilir.
              </p>

              <h2>7. KVKK Kapsamındaki Haklarınız</h2>
              <p>KVKK’nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:</p>
              <ul>
                <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme,</li>
                <li>İşlenmişse buna ilişkin bilgi talep etme,</li>
                <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
                <li>Eksik veya yanlış işlenmişse düzeltilmesini isteme,</li>
                <li>KVKK şartları çerçevesinde silinmesini veya yok edilmesini talep etme,</li>
                <li>Kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme.</li>
              </ul>

              <h2>8. İletişim ve Başvuru</h2>
              <p>
                Kişisel verilerinizle ilgili her türlü soru ve talebiniz için{" "}
                <Link href="/iletisim">İletişim sayfamız</Link> üzerinden veya
                resmi Instagram hesabımız{" "}
                <a
                  href="https://www.instagram.com/medianext.zirve/"
                  target="_blank"
                  rel="noreferrer"
                >
                  @medianext.zirve
                </a>{" "}
                aracılığıyla bize ulaşabilirsiniz.
              </p>

              <p className="application-private-note">
                Son güncelleme: 25 Aralık 2026
              </p>

              <Link className="underlined-link" href="/basvuru">
                Başvuru sayfasına dön <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
