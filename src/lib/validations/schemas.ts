import { z } from "zod";

export const GroomSchema = z.object({
  name: z.string().min(1, "Nama lengkap harus diisi"),
  nickname: z.string().min(1, "Nama panggilan harus diisi"),
  fatherName: z.string().min(1, "Nama ayah harus diisi"),
  motherName: z.string().min(1, "Nama ibu harus diisi"),
  photoUrl: z.string().url("Format foto tidak valid").optional().or(z.literal("")),
});

export const BrideSchema = z.object({
  name: z.string().min(1, "Nama lengkap harus diisi"),
  nickname: z.string().min(1, "Nama panggilan harus diisi"),
  fatherName: z.string().min(1, "Nama ayah harus diisi"),
  motherName: z.string().min(1, "Nama ibu harus diisi"),
  photoUrl: z.string().url("Format foto tidak valid").optional().or(z.literal("")),
});

export const EventSchema = z.object({
  type: z.enum(["AKAD", "RESEPSI", "NGUNDUH_MANTU", "OTHER"]),
  title: z.string().min(1, "Judul acara harus diisi"),
  date: z.string().min(1, "Tanggal harus diisi"), // ISO date string from date picker
  startTime: z.string().min(1, "Waktu mulai harus diisi"),
  endTime: z.string().optional().or(z.literal("")),
  timezone: z.string().default("Asia/Jakarta"),
  description: z.string().optional().or(z.literal("")),
  venueId: z.string().optional().or(z.literal("")),
  order: z.number().default(0),
});

export const VenueSchema = z.object({
  name: z.string().min(1, "Nama gedung/tempat harus diisi"),
  address: z.string().min(1, "Alamat lengkap harus diisi"),
  mapsUrl: z.string().url("Tautan Google Maps harus berupa URL valid"),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  embedUrl: z.string().optional().nullable().or(z.literal("")),
  navigationUrl: z.string().optional().nullable().or(z.literal("")),
});

export const GuestSchema = z.object({
  name: z.string().min(1, "Nama tamu harus diisi"),
  slug: z.string().min(1, "Slug harus diisi").regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan strip"),
  whatsappNumber: z.string().optional().nullable().or(z.literal("")),
  category: z.enum(["KELUARGA", "TEMAN", "REKAN_KERJA", "VIP"]),
});

export const RSVPSchema = z.object({
  name: z.string().min(1, "Nama harus diisi"),
  status: z.enum(["HADIR", "TIDAK_HADIR", "PENDING"]),
  guestsCount: z.number().min(1, "Minimal 1 tamu").default(1),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const WishSchema = z.object({
  name: z.string().min(1, "Nama harus diisi"),
  message: z.string().min(1, "Ucapan harus diisi"),
});

export const GiftSchema = z.object({
  bankName: z.string().min(1, "Nama bank/e-wallet harus diisi"),
  accountNumber: z.string().min(1, "Nomor rekening harus diisi"),
  accountHolder: z.string().min(1, "Nama pemilik harus diisi"),
  qrCodeUrl: z.string().optional().nullable().or(z.literal("")),
  type: z.enum(["BANK", "EWALLET", "QRIS"]),
});
