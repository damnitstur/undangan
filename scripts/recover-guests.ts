/**
 * RECOVERY SCRIPT — Pulihkan tamu dari link WhatsApp yang sudah dikirim.
 *
 * Cara pakai:
 * 1. Kumpulkan link dari history WhatsApp yang sudah dikirim.
 *    Contoh link: https://domain.com/invitation/budi-santoso?t=clxyz123abc
 *    → slug = "budi-santoso"  (bagian path setelah /invitation/)
 *    → id   = "clxyz123abc"   (nilai ?t=)
 *
 * 2. Isi array GUESTS_TO_RECOVER di bawah ini.
 *
 * 3. Jalankan:
 *    npx dotenv -e .env -- bunx tsx scripts/recover-guests.ts
 *    atau:
 *    bun run scripts/recover-guests.ts
 *
 * Script aman dijalankan berulang kali — pakai upsert (skip kalau sudah ada).
 */

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as dotenv from "dotenv";

dotenv.config();

const pool = new Pool({ connectionString: process.env.DIRECT_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ─────────────────────────────────────────────────────────────────────────────
// ISI DATA RECOVERY DI SINI
// Format: ambil dari link WhatsApp yang dikirim
//   link:  https://undangan.com/invitation/budi-santoso?t=clxyz123
//   name:  dari teks pesan WhatsApp (baris *Nama Tamu*)
//   wa:    nomor tujuan WhatsApp yang dikirim pesannya
// ─────────────────────────────────────────────────────────────────────────────
const GUESTS_TO_RECOVER: Array<{
  id: string;          // nilai ?t= dari link
  slug: string;        // bagian path /invitation/[slug]
  name: string;        // nama tamu dari teks pesan
  whatsappNumber?: string; // nomor WA tujuan (opsional)
  category?: "TEMAN" | "KELUARGA" | "REKAN_KERJA" | "VIP";
}> = [
  // Contoh — ganti dengan data asli:
  // {
  //   id: "clxyz123abc",
  //   slug: "budi-santoso",
  //   name: "Budi Santoso",
  //   whatsappNumber: "628123456789",
  //   category: "TEMAN",
  // },
];
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  if (GUESTS_TO_RECOVER.length === 0) {
    console.log("⚠️  GUESTS_TO_RECOVER kosong. Isi dulu data tamu di dalam script.");
    return;
  }

  // Cari invitationId yang aktif
  const invitation = await prisma.invitation.findFirst();
  if (!invitation) {
    console.error("❌ Tidak ada invitation di database!");
    return;
  }
  console.log(`✅ Invitation ditemukan: "${invitation.title}" (id: ${invitation.id})\n`);

  let recovered = 0;
  let skipped = 0;
  let failed = 0;

  for (const guest of GUESTS_TO_RECOVER) {
    try {
      const result = await prisma.guest.upsert({
        where: { slug: guest.slug },
        // Jika slug sudah ada — jangan ubah apapun (data sudah benar)
        update: {},
        // Jika belum ada — buat baru dengan ID yang sama persis dari link
        create: {
          id: guest.id,
          invitationId: invitation.id,
          name: guest.name,
          slug: guest.slug,
          whatsappNumber: guest.whatsappNumber ?? null,
          category: guest.category ?? "TEMAN",
        },
      });

      if (result.id === guest.id) {
        console.log(`  ✅ RECOVERED  ${guest.name.padEnd(30)} slug: ${guest.slug}`);
        recovered++;
      } else {
        console.log(`  ⏭️  SKIP (sudah ada, id berbeda) ${guest.name.padEnd(20)} slug: ${guest.slug}`);
        skipped++;
      }
    } catch (err: any) {
      console.error(`  ❌ GAGAL     ${guest.name.padEnd(30)} error: ${err.message}`);
      failed++;
    }
  }

  console.log(`\n────────────────────────────────────`);
  console.log(`  Total diproses : ${GUESTS_TO_RECOVER.length}`);
  console.log(`  ✅ Dipulihkan  : ${recovered}`);
  console.log(`  ⏭️  Dilewati   : ${skipped}`);
  console.log(`  ❌ Gagal       : ${failed}`);
  console.log(`────────────────────────────────────`);

  if (recovered > 0) {
    console.log(`\n🎉 Selesai! Tamu yang dipulihkan bisa langsung akses undangan via link lama.`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
