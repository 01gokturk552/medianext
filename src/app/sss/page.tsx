"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

const faqs = [
  {
    q: "MediaNext Zirvesi nedir?",
    a: "MediaNext Zirvesi; medya, iletişim, tasarım, teknoloji ve yaratıcılık alanlarında gençleri ve profesyonelleri bir araya getiren yeni nesil bir zirve etkinliğidir.",
  },
  {
    q: "Etkinlik ne zaman ve nerede yapılacak?",
    a: "17–18 Nisan 2027 tarihlerinde Bağcılar Belediyesi Başkanlık Salonu (Yeni Hizmet Binası) bünyesinde gerçekleştirilecektir.",
  },
  {
    q: "Kimler başvurabilir?",
    a: "Medya, iletişim, yazılım, tasarım, organizasyon ve fotoğraf/video alanlarına ilgi duyan lise öğrencileri hem ekip hem de delege olarak başvurabilir.",
  },
  {
    q: "Hangi departmanlara ekip başvurusu yapılabiliyor?",
    a: "PR (Halkla İlişkiler), Saha Operasyonları, Press (Fotoğraf ve Video), IT (Bilgi Teknolojileri), Finans ve İnsan Kaynakları departmanlarına başvurabilirsiniz.",
  },
  {
    q: "Başvuru durumumu nasıl takip edebilirim?",
    a: "Başvuru formunu gönderdiğinizde ekranda verilen takip kodunu /basvuru/takip sayfasına girerek başvurunuzun güncel durumunu kontrol edebilirsiniz.",
  },
  {
    q: "Katılım ücreti var mı?",
    a: "Güncel ücret ve ödeme detayları duyurular sayfası ve resmi Instagram hesabımız (@medianext.zirve) üzerinden paylaşılacaktır.",
  },
  {
    q: "Kabul edildiğimde giriş nasıl yapılacak?",
    a: "Kabul edilen başvurulara ait QR kodlar takip ekranında görüntülenir ve etkinlik günü kapıdaki kayıt ekibi tarafından okutulur.",
  },
  {
    q: "Katılım belgesi / sertifika verilecek mi?",
    a: "Sertifika koşulları ve dağıtım detayları etkinlik öncesinde duyurular bölümünden paylaşılacaktır.",
  },
  {
    q: "Program akışını nereden takip edebilirim?",
    a: "Gün bazlı oturum takvimine /program sayfasından ulaşabilir, isterseniz PDF olarak kaydedip yazdırabilirsiniz.",
  },
  {
    q: "Kişisel verilerim nasıl korunuyor?",
    a: "Başvuru ve iletişim verileriniz 6698 sayılı KVKK kapsamında işlenir. Ayrıntılara /aydinlatma ve /gizlilik sayfalarından ulaşabilirsiniz.",
  },
];

export default function SssPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { site } = usePublicSiteData();

  return (
    <>
      <SiteHeader />
      <main>
        <section
          className="section-wrap page-hero"
          aria-labelledby="faq-title"
        >
          <div className="section-label">
            <span>YARDIM</span>
            <span>SIKÇA SORULAN SORULAR</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">SSS</p>
              <h1 id="faq-title">
                Merak <span>edilenler.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Başvurular, program, takip kodu ve etkinlik günü hakkında en sık
              sorulan soruların yanıtları.
            </p>
          </div>

          <div style={{ display: "grid", gap: "12px", maxWidth: "820px" }}>
            {faqs.map((item, index) => {
              const isOpen = openIndex === index;
              const answer =
                index === 1
                  ? `${site.settings.eventDate} tarihlerinde ${site.settings.venue} bünyesinde gerçekleştirilecektir.`
                  : item.a;
              return (
                <div
                  key={item.q}
                  className="contact-card"
                  style={{ cursor: "pointer" }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    style={{
                      background: "none",
                      border: 0,
                      padding: 0,
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                      textAlign: "left",
                      color: "inherit",
                      font: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    <strong>
                      {String(index + 1).padStart(2, "0")} · {item.q}
                    </strong>
                    <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <span
                      className="contact-card-note"
                      style={{ marginTop: "10px", display: "block" }}
                    >
                      {answer}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <p className="contact-footer-note">
            Aradığın cevabı bulamadın mı?{" "}
            <Link href="/iletisim">İletişim sayfasından bize yaz ↗</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
