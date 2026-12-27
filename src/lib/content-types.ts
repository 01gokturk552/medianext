export type ApplicationControls = {
  delegateOpen: boolean;
  delegationOpen: boolean;
  feedbackOpen: boolean;
  closedDepartments: string[];
};

export const defaultApplicationControls: ApplicationControls = {
  delegateOpen: true,
  delegationOpen: true,
  feedbackOpen: true,
  closedDepartments: [],
};

export type SiteSettings = {
  eventDate: string;
  venue: string;
  instagramUrl: string;
  applicationDeadline: string;
  applicationOpen: boolean;
  applicationPolicyUrl: string;
  controls?: ApplicationControls;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  authorLabel: string;
  createdAt: string;
};

export type Activity = {
  id: string;
  action: string;
  description: string;
  actor: string;
  department: string | null;
  createdAt: string;
};

export type PublicPerson = {
  id: string;
  name: string;
  title: string;
  imageUrl: string;
};

export type PublicSponsor = {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
};

export const applicationDepartmentIds = [
  "PR",
  "SAHA",
  "PRESS",
  "IT",
  "FINANS",
  "IK",
  "DELEGE",
] as const;
export type ApplicationDepartmentId = (typeof applicationDepartmentIds)[number];
export type DepartmentAnswerField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "url";
  required: boolean;
  maxLength: number;
  minLength?: number;
  placeholder?: string;
  options?: readonly string[];
};
type ApplicationDepartmentDefinition = {
  name: string;
  description: string;
  taskNote?: string;
  fields: readonly DepartmentAnswerField[];
};

const gradeOptions = [
  "Hazırlık",
  "9. Sınıf",
  "10. Sınıf",
  "11. Sınıf",
  "12. Sınıf",
] as const;

const commonPhoneField: DepartmentAnswerField = {
  key: "phone",
  label: "Telefon numaranız nedir? (05xx xxx xx xx şeklinde yazınız)",
  type: "text",
  required: true,
  minLength: 10,
  maxLength: 20,
  placeholder: "05xx xxx xx xx",
};

const commonGradeField: DepartmentAnswerField = {
  key: "grade",
  label: "Kaçıncı sınıfsınız?",
  type: "select",
  required: true,
  maxLength: 30,
  options: gradeOptions,
};

const commonAdditionalNotesField: DepartmentAnswerField = {
  key: "additionalNotes",
  label: "Eklemek istedikleriniz",
  type: "textarea",
  required: false,
  maxLength: 1200,
  placeholder: "Varsa eklemek istediğin notları yazabilirsin.",
};

export const applicationDepartments: Record<ApplicationDepartmentId, ApplicationDepartmentDefinition> = {
  PR: {
    name: "Halkla İlişkiler (PR)",
    description: "İçerik, sosyal medya ve medya iletişimi ekibinde yer al.",
    fields: [
      commonPhoneField,
      commonGradeField,
      {
        key: "experience",
        label: "Deneyimleriniz nelerdir?",
        type: "textarea",
        required: true,
        minLength: 10,
        maxLength: 1200,
        placeholder: "Daha önce yer aldığın ekipleri, yaptığın işleri ve katkılarını paylaş.",
      },
      {
        key: "whyJoin",
        label: "PR ekibine neden katılmak istiyorsun?",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Seni bu ekibe başvurmaya iten motivasyonunu yaz.",
      },
      {
        key: "prRole",
        label: "Sence PR ekibi ne iş yapar?",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "PR ekibinin görev ve sorumluluklarına dair düşünceni paylaş.",
      },
      {
        key: "instagram",
        label: "Instagram hesabın",
        type: "text",
        required: true,
        minLength: 2,
        maxLength: 100,
        placeholder: "@kullaniciadi",
      },
      {
        key: "taskTurnaround",
        label:
          "Verilen görevleri kaç gün içerisinde yerine getirebilirsiniz? (Kabul edilirseniz ve görevlerinizi yerine getirmezseniz atılacaksınızdır.)",
        type: "textarea",
        required: true,
        minLength: 1,
        maxLength: 500,
        placeholder: "Örn. 2–3 gün içinde tamamlayabilirim.",
      },
      {
        key: "portfolioUrl",
        label: "Portfolyo veya örnek çalışma bağlantısı (isteğe bağlı)",
        type: "url",
        required: false,
        maxLength: 500,
        placeholder: "https://...",
      },
      commonAdditionalNotesField,
    ],
  },
  SAHA: {
    name: "Saha Operasyonları",
    description: "Katılımcı karşılama, yönlendirme ve etkinlik akışını üstlen.",
    fields: [
      commonPhoneField,
      commonGradeField,
      {
        key: "preferredRole",
        label: "Sahada hangi görevde yer almak istersin?",
        type: "select",
        required: true,
        maxLength: 100,
        options: [
          "Katılımcı karşılama ve kayıt",
          "Yönlendirme ve katılımcı desteği",
          "Sahne ve konuşmacı koordinasyonu",
          "Lojistik ve etkinlik akışı",
        ],
      },
      {
        key: "experience",
        label: "Deneyimleriniz nelerdir?",
        type: "textarea",
        required: true,
        minLength: 10,
        maxLength: 1200,
        placeholder: "Benzer etkinliklerdeki deneyiminden ve görev alabileceğin zamanlardan bahset.",
      },
      commonAdditionalNotesField,
    ],
  },
  PRESS: {
    name: "Press (Fotoğraf ve Video)",
    description: "Etkinlik günü fotoğraf, video çekimi ve görsel arşiv süreçlerini üstlen.",
    fields: [
      commonPhoneField,
      commonGradeField,
      {
        key: "experience",
        label: "Deneyimleriniz nelerdir?",
        type: "textarea",
        required: true,
        minLength: 10,
        maxLength: 1200,
        placeholder: "Fotoğraf, video veya medya alanındaki deneyimlerini paylaş.",
      },
      {
        key: "cameraModel",
        label: "Kameranızın markası ve modeli nedir?",
        type: "textarea",
        required: true,
        minLength: 2,
        maxLength: 300,
        placeholder: "Örn. Canon EOS R50, Sony A6400 vb.",
      },
      {
        key: "equipment",
        label: "Etkinlik günü getirebileceğiniz ekipmanlar neler? (Tripod, gimbal, bilgisayar vb.)",
        type: "textarea",
        required: false,
        maxLength: 600,
        placeholder: "Varsa yanında getirebileceğin ekipmanları yaz.",
      },
      {
        key: "samplePhotoUrl",
        label: "Kameranızı kullanarak çektiğiniz örnek fotoğraf bağlantısı (Google Drive vb.)",
        type: "url",
        required: true,
        maxLength: 500,
        placeholder: "https://drive.google.com/...",
      },
      commonAdditionalNotesField,
    ],
  },
  IT: {
    name: "Bilgi Teknolojileri",
    description: "Dijital altyapı, yazılım ve teknik destek süreçlerine katkı ver.",
    taskNote:
      "Tasarım Görevi: Instagram hesabımızdaki tasarım temasından ilham alarak birer tane 3’lü post ve Badge (yaka kartı) hazırlayın.\n• BADGE (Yaka kartı): 9×12 cm boyutlarında (veya bu oranda piksel) olmalı, MediaNext zirvesinin ruhunu yansıtmalı. İsim yazabilir veya boş isim kutucuğu bırakabilirsiniz.\n• 3’LÜ POST TASARIMI: “Ekip başvurularımız kapanmıştır!” temalı 3’lü post tasarımı hazırlanmalı (piksel boyutu güncellenecek).\n• Yazı fontları: League Gothic, Barlow SemiCondensed.\n• Teslim: Konu başlığına “İsim Soyisim - MediaNext’27 IT member Başvuru Tasarımı” yazarak tezcanhayrunnisanur@gmail.com adresine Canva linki (öncelikli tavsiyedir) veya PDF formatında gönderin. Aksi takdirde başvurunuz geçersiz sayılacaktır.",
    fields: [
      commonPhoneField,
      commonGradeField,
      {
        key: "specialty",
        label: "Uzmanlık alanını seç",
        type: "select",
        required: true,
        maxLength: 100,
        options: [
          "Web ve yazılım",
          "Görsel-işitsel ve sahne sistemleri",
          "Ağ ve teknik destek",
          "Tasarım",
          "Diğer",
        ],
      },
      {
        key: "tools",
        label: "Kullandığın teknolojileri ve ilgili deneyimini anlat",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Araçları, dilleri veya çözdüğün teknik işleri paylaş.",
      },
      {
        key: "designApps",
        label: "Tasarım için kullandığınız uygulamalar nelerdir? (Canva vb.)",
        type: "text",
        required: true,
        minLength: 2,
        maxLength: 300,
        placeholder: "Örn. Canva, Figma, Adobe Photoshop",
      },
      {
        key: "designDevices",
        label: "Hangi cihazlardan tasarım yapıyorsunuz? (Bilgisayar, tablet, telefon vb.)",
        type: "text",
        required: true,
        minLength: 2,
        maxLength: 300,
        placeholder: "Örn. Bilgisayar, tablet, telefon",
      },
      {
        key: "weeklyTime",
        label: "Haftada tasarım ekibi için ortalama ne kadar vakit ayırabilirsiniz?",
        type: "text",
        required: true,
        minLength: 2,
        maxLength: 200,
        placeholder: "Örn. Haftada 4–6 saat",
      },
      commonAdditionalNotesField,
    ],
  },
  FINANS: {
    name: "Finans",
    description: "Bütçe, kaynak planlama ve finansal takip süreçlerini destekle.",
    fields: [
      commonPhoneField,
      commonGradeField,
      {
        key: "experience",
        label: "Deneyimleriniz nelerdir?",
        type: "textarea",
        required: true,
        minLength: 10,
        maxLength: 1200,
        placeholder: "Finans, sponsorluk veya bütçe alanındaki çalışmalarını paylaş.",
      },
      {
        key: "sponsorship",
        label: "Net olarak ayarlayabileceğiniz bir sponsorluk var mı?",
        type: "textarea",
        required: true,
        minLength: 2,
        maxLength: 1000,
        placeholder: "Varsa firma veya detayları paylaş, yoksa 'Hayır' yazabilirsin.",
      },
      {
        key: "tools",
        label: "Kullandığın raporlama veya bütçe araçları (isteğe bağlı)",
        type: "text",
        required: false,
        maxLength: 300,
        placeholder: "Örn. Excel, Google Sheets",
      },
      commonAdditionalNotesField,
    ],
  },
  DELEGE: {
    name: "Delege",
    description: "Etkinlik delegatesi olarak katılmak için başvur.",
    fields: [],
  },
  IK: {
    name: "İnsan Kaynakları",
    description: "Ekip iletişimi, başvuru değerlendirme ve ekip gelişimine katkı ver.",
    fields: [
      {
        key: "experience",
        label: "İnsan kaynakları veya ekip yönetimi deneyimini anlat",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Ekiplerle çalışma ve iletişim deneyiminden bahset.",
      },
      {
        key: "scenario",
        label: "Ekip içinde bir anlaşmazlık olduğunda nasıl yaklaşırsın?",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Yaklaşımını kısa bir örnekle anlat.",
      },
    ],
  },
};

export type DepartmentAnswers = Record<string, string>;

export function isApplicationDepartment(value: unknown): value is ApplicationDepartmentId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(applicationDepartments, value);
}

export type PublicSiteData = {
  settings: SiteSettings;
  announcements: Announcement[];
  activities: Activity[];
  team: PublicPerson[];
  speakers: PublicPerson[];
  sponsors: PublicSponsor[];
};

export const defaultSiteSettings: SiteSettings = {
  eventDate: "17–18 Nisan 2027",
  venue: "Bağcılar Belediyesi Başkanlık Salonu (Yeni Hizmet Binası)",
  instagramUrl: "https://www.instagram.com/medianext.zirve/",
  applicationDeadline: "",
  applicationOpen: true,
  applicationPolicyUrl: "",
};

export const initialPublicSiteData: PublicSiteData = {
  settings: defaultSiteSettings,
  announcements: [],
  activities: [],
  team: [],
  speakers: [],
  sponsors: [],
};
