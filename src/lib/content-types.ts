export type SiteSettings = {
  eventDate: string;
  venue: string;
  instagramUrl: string;
  applicationDeadline: string;
  applicationOpen: boolean;
  applicationPolicyUrl: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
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

export type PublicSiteData = {
  settings: SiteSettings;
  announcements: Announcement[];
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
  team: [],
  speakers: [],
  sponsors: [],
};
