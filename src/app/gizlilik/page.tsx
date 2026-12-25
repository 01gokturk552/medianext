import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Gizlilik Politikası | MediaNext Zirvesi",
  description:
    "MediaNext Zirvesi web sitesi çerez, veri güvenliği, görsel kayıt ve anonim paylaşım gizlilik politikası.",
};

export default function GizlilikPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="privacy-title"
        >
          <div className="section-label">
            <span>YASAL</span>
            <span>GİZLİLİK POLİTİKASI</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">VERİ GÜVENLİĞİ</p>
              <h1 id="privacy-title">
                Gizlilik <span>Politikası.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Web sitemizi ziyaret ederken, form doldururken ve topluluk
              araçlarını kullanırken gizliliğinizi nasıl koruduğumuzu açıklar.
            </p>
          </div>

          <div className="about-grid">
            <div className="about-copy">
              <h2>1. Toplanan Bilgiler</h2>
              <p>
                Başvuru, iletişim ve geri bildirim formlarında yalnızca ilgili
                sürecin yürütülmesi için gereken bilgiler (ad soyad, e-posta,
                telefon, okul/sınıf, deneyim ve mesaj içerikleri) işlenir.
              </p>

              <h2>2. Çerezler ve Oturum Bilgileri</h2>
              <p>
                Site genelinde yalnızca temel işlevselliği ve yönetim paneli
                oturum güvenliğini sağlayan zorunlu çerezler kullanılır.
                Üçüncü taraf reklam takip çerezi kullanılmaz.
              </p>

              <h2>3. Başvuru Takip Kodu ve QR Giriş</h2>
              <p>
                Başvuru sonrası oluşturulan takip kodu ile sorgulama ekranında
                e-posta veya telefon numaranız gibi hassas iletişim bilgileri
                gösterilmez; yalnızca başvuru durumu ve onay hâlinde giriş QR
                kodu sunulur.
              </p>

              <h2>4. Geri Bildirim ve Anonim Paylaşım Kutusu</h2>
              <p>
                Geri bildirimler yalnızca organizasyon ekibinin kalite
                iyileştirme çalışmaları için görüntülenir. Anonim paylaşım
                kutusuna gönderilen mesajlarda kimlik bilgisi saklanmaz; kişisel
                veri (e-posta, telefon) içeren içerikler engellenir ve tüm
                mesajlar moderasyon onayından sonra yayımlanır.
              </p>

              <h2>5. Fotoğraf ve Video Kayıtları</h2>
              <p>
                Etkinlik günü çekilen fotoğraf ve video kayıtları MediaNext
                Zirvesi tanıtım, arşiv ve sosyal medya içeriklerinde
                kullanılabilir.
              </p>

              <h2>6. Veri Güvenliği</h2>
              <p>
                Veriler HTTPS şifrelemesiyle iletilir ve yetkili ekip üyelerinin
                rol bazlı erişim kontrolüne sahip güvenli veritabanı altyapısında
                barındırılır.
              </p>

              <h2>7. Bağlantılı Sayfalar</h2>
              <p>
                Kişisel verilerin işlenmesine ilişkin yasal haklarınız için{" "}
                <Link href="/aydinlatma">KVKK Aydınlatma Metni</Link> sayfamızı
                inceleyebilirsiniz.
              </p>

              <h2>8. İletişim</h2>
              <p>
                Gizlilik politikamızla ilgili sorularınız için{" "}
                <Link href="/iletisim">İletişim sayfasından</Link> bize
                ulaşabilirsiniz.
              </p>

              <p className="application-private-note">
                Son güncelleme: 25 Aralık 2026
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
