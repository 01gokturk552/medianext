export type ProgramSessionKind = "highlight" | "session" | "break";

export type ProgramSession = {
  time: string;
  title: string;
  detail: string;
  kind: ProgramSessionKind;
};

export type ProgramDay = {
  id: string;
  dayNumber: string;
  dateLabel: string;
  label: string;
  subtitle: string;
  sessions: ProgramSession[];
};

export const programDays: ProgramDay[] = [
  {
    id: "gun-1",
    dayNumber: "1. GÜN",
    dateLabel: "17 NİSAN CUMARTESİ",
    label: "1. Gün · 17 Nisan 2027",
    subtitle: "Açılış, oturumlar ve fuaye buluşmaları",
    sessions: [
      {
        time: "09:00 – 09:45",
        title: "Kayıt ve Karşılama",
        detail: "Yaka kartı teslimi ve katılımcı giriş kontrolü.",
        kind: "break",
      },
      {
        time: "10:00 – 10:45",
        title: "Açılış Konuşması",
        detail: "MediaNext Zirvesi açılışı ve günün akışı bilgilendirmesi.",
        kind: "highlight",
      },
      {
        time: "11:00 – 12:30",
        title: "1. Oturum & Söyleşi",
        detail: "Konuşmacı ve oturum başlıkları yakında açıklanacak.",
        kind: "session",
      },
      {
        time: "12:30 – 13:45",
        title: "Öğle Arası ve Networking",
        detail: "Fuaye alanında katılımcı, marka ve ekipler arası tanışma.",
        kind: "break",
      },
      {
        time: "14:00 – 16:30",
        title: "Öğleden Sonra Oturumları & Atölyeler",
        detail: "Detaylı konuşmacı takvimi güncellenecek.",
        kind: "highlight",
      },
    ],
  },
  {
    id: "gun-2",
    dayNumber: "2. GÜN",
    dateLabel: "18 NİSAN PAZAR",
    label: "2. Gün · 18 Nisan 2027",
    subtitle: "Paneller, değerlendirme ve kapanış",
    sessions: [
      {
        time: "09:30 – 10:00",
        title: "2. Gün Giriş ve Hazırlık",
        detail: "Salon yerleşimi ve günün özet akışı.",
        kind: "break",
      },
      {
        time: "10:00 – 12:00",
        title: "Sabah Oturumu ve Panel",
        detail: "Konuşmacı kadrosu duyurularla paylaşılacak.",
        kind: "session",
      },
      {
        time: "12:00 – 13:15",
        title: "Öğle Arası & Stant Alanı",
        detail: "Dinlenme ve fuaye stant ziyaretleri.",
        kind: "break",
      },
      {
        time: "13:30 – 15:30",
        title: "Kapanış Oturumu",
        detail: "Değerlendirme, teşekkür ve hatıra fotoğrafı.",
        kind: "highlight",
      },
      {
        time: "15:30 – 16:15",
        title: "Kapanış ve Katılım Belgeleri",
        detail: "Sertifika bilgilendirmesi ve uğurlama.",
        kind: "session",
      },
    ],
  },
];
