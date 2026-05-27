export interface MempelaiInfo {
  name: string;
  instagram: string;
  parents: string;
}

export interface EventInfo {
  date: string;
  time: string;
  locationName: string;
  address: string;
  mapsUrl: string;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface WeddingConfig {
  coupleTitle: string;
  bannerTitle: string;
  weddingDateISO: string;
  weddingDateFormatted: string;
  quoteText: string;
  quoteAuthor: string;
  groom: MempelaiInfo;
  bride: MempelaiInfo;
  akad: EventInfo;
  resepsi: EventInfo;
  bankBca: BankAccount;
  bankMandiri: BankAccount;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export const defaultConfig: WeddingConfig = {
  coupleTitle: "Romeo & Juliet",
  bannerTitle: "Walimatul 'Ursy",
  weddingDateISO: "2026-12-12T09:00:00+07:00",
  weddingDateFormatted: "SABTU, 12 DESEMBER 2026",
  quoteText: "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.",
  quoteAuthor: "Ar-Rum: 21",
  groom: {
    name: "Romeo Montague",
    instagram: "@romeomontague",
    parents: "Putra pertama dari Bapak Lord Montague & Ibu Lady Montague"
  },
  bride: {
    name: "Juliet Capulet",
    instagram: "@julietcapulet",
    parents: "Putri pertama dari Bapak Lord Capulet & Ibu Lady Capulet"
  },
  akad: {
    date: "Sabtu, 12 Desember 2026",
    time: "09.00 WIB - Selesai",
    locationName: "Masjid Agung Al-Barokah",
    address: "Jl. Sudirman No. 12, Senayan, Jakarta Selatan",
    mapsUrl: "https://maps.google.com"
  },
  resepsi: {
    date: "Sabtu, 12 Desember 2026",
    time: "12.00 - 15.00 WIB",
    locationName: "Grand Ballroom Shangri-La",
    address: "Kav. 1, Jl. Jend. Sudirman, Karet Tengsin, Jakarta Pusat",
    mapsUrl: "https://maps.google.com"
  },
  bankBca: {
    bankName: "BANK BCA",
    accountNumber: "1234567890",
    accountHolder: "a/n Romeo Montague"
  },
  bankMandiri: {
    bankName: "BANK MANDIRI",
    accountNumber: "0987654321",
    accountHolder: "a/n Juliet Capulet"
  },
  supabaseUrl: "",
  supabaseAnonKey: ""
};

const STORAGE_KEY = "wedding_invitation_config";

export function getInvitationConfig(): WeddingConfig {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return { ...defaultConfig, ...JSON.parse(data) };
    }
  } catch (e) {
    console.error("Failed to load config from localStorage", e);
  }
  return defaultConfig;
}

export function saveInvitationConfig(config: WeddingConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error("Failed to save config to localStorage", e);
  }
}

export function resetInvitationConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Failed to reset config in localStorage", e);
  }
}
