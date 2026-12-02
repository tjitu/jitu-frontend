"use client";

export interface QuotaPack {
  id: string;
  quota: number;
  totalPrice: number;
  perTryout: number;
  note: string;
  isBestValue?: boolean;
}

export const QUOTA_PACKS: QuotaPack[] = [
  {
    id: "pack-1",
    quota: 1,
    totalPrice: 15000,
    perTryout: 15000,
    note: "Cocok untuk coba 1 sesi tryout, cek rincian jawabanmu, dan akses skor IRT.",
  },
  {
    id: "pack-3",
    quota: 3,
    totalPrice: 39000,
    perTryout: 13000,
    note: "Mulai bangun ritme latihan mingguan dan evaluasi subtes yang butuh perbaikan.",
  },
  {
    id: "pack-5",
    quota: 5,
    totalPrice: 59000,
    perTryout: 11800,
    note: "Paling pas untuk persiapan sebulan penuh dan pantau kenaikan skor konsisten.",
  },
  {
    id: "pack-10",
    quota: 10,
    totalPrice: 89000,
    perTryout: 8900,
    note: "Paket lengkap persiapan intensif agar makin percaya diri.",
    isBestValue: true,
  },
];

export const PTN_CAMPUSES = [
  { name: "Universitas Indonesia", acronym: "UI", src: "/ui.png" },
  { name: "Institut Teknologi Bandung", acronym: "ITB", src: "/itb.png" },
  { name: "Universitas Gadjah Mada", acronym: "UGM", src: "/ugm.webp" },
  {
    name: "Institut Teknologi Sepuluh Nopember",
    acronym: "ITS",
    src: "/its.png",
  },
  { name: "Universitas Airlangga", acronym: "UNAIR", src: "/unair.png" },
  { name: "Universitas Padjadjaran", acronym: "UNPAD", src: "/unpad.webp" },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Apakah semua tryout di JITU beneran 100% gratis?",
    answer:
      "Iya, gratis sepenuhnya! Kamu bisa langsung mendaftar dan mengerjakan seluruh 7 subtes pada jadwal tryout mingguan tanpa dipungut biaya sepeser pun. Begitu selesai, jumlah jawaban benar, salah, dan kosong langsung keluar. Coin hanya kamu butuhkan jika ingin membuka pembahasan detail tiap soal, video pembahasan, dan analisis skor IRT.",
  },
  {
    question: "Materi dan subtes apa saja yang diujikan dalam tryout JITU?",
    answer:
      "Tryout JITU mencakup seluruh 7 subtes resmi SNBT: Penalaran Umum (PU), Pengetahuan & Pemahaman Umum (PPU), Pemahaman Bacaan & Menulis (PBM), Pengetahuan Kuantitatif (PK), Literasi Bahasa Indonesia (LBI), Literasi Bahasa Inggris (LBE), dan Penalaran Matematika (PM). Format, tipe soal, dan alokasi waktu dirancang presisi mengikuti standar terbaru BP3 Kemendikbud.",
  },
  {
    question: "Tryout-nya bisa dikerjakan di HP, atau harus pakai laptop?",
    answer:
      "Bisa dua-duanya! Tampilan JITU sudah didesain responsif dan ringan, jadi sangat nyaman digunakan lewat HP, tablet, maupun laptop. Namun untuk merasakan simulasi yang paling mendekati suasana UTBK sesungguhnya, kami menyarankan kamu mengerjakannya lewat laptop atau komputer.",
  },
  {
    question:
      "Seberapa akurat sistem penilaian skor di JITU dengan UTBK aslinya?",
    answer:
      "Sangat akurat karena JITU menerapkan sistem Item Response Theory (IRT) resmi seperti yang digunakan pada UTBK SNBT. Bobot setiap butir soal dinilai berdasarkan tingkat kesulitan nyata dari seluruh peserta yang menjawab, bukan sekadar persentase benar-salah biasa. Ini memberikan estimasi skor dan ranking nasional yang jauh lebih realistis.",
  },
];

export interface LandingShopPackage {
  name: string;
  tokenAmount: number;
  price: number;
  originalPrice?: number;
  savings?: number;
  badgeText?: string;
  badgeStyle?: string;
  campaignName?: string;
}
export interface LandingPromotion {
  campaignName?: string;
  badgeText?: string;
  badgeStyle?: string;
  packDiscounts?: Record<
    number,
    {
      finalPrice: number;
      originalPrice: number;
      savings: number;
      badge?: string;
      badgeStyle?: string;
      campaignName?: string;
    }
  >;
}
