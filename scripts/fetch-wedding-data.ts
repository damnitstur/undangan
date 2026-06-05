import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DIRECT_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
import { writeFileSync } from "fs";
import { join } from "path";

async function main() {
  console.log("Connecting to Supabase...");

  const invitation = await prisma.invitation.findFirst({
    include: {
      groom: true,
      bride: true,
      events: {
        orderBy: { order: "asc" },
        include: { venue: true },
      },
      venues: true,
      music: true,
      galleries: {
        orderBy: { order: "asc" },
      },
      gifts: true,
      stories: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!invitation) {
    console.error("Tidak ada invitation di database!");
    return;
  }

  console.log(`Found invitation: ${invitation.title}`);

  const weddingData = {
    sectionBackgrounds: invitation.sectionBackgrounds ?? null,
    groom: invitation.groom
      ? {
          id: invitation.groom.id,
          name: invitation.groom.name,
          nickname: invitation.groom.nickname,
          fatherName: invitation.groom.fatherName,
          motherName: invitation.groom.motherName,
          photoUrl: invitation.groom.photoUrl ?? null,
        }
      : null,
    bride: invitation.bride
      ? {
          id: invitation.bride.id,
          name: invitation.bride.name,
          nickname: invitation.bride.nickname,
          fatherName: invitation.bride.fatherName,
          motherName: invitation.bride.motherName,
          photoUrl: invitation.bride.photoUrl ?? null,
        }
      : null,
    events: invitation.events.map((e) => ({
      id: e.id,
      type: e.type,
      title: e.title,
      date: e.date.toISOString(),
      startTime: e.startTime,
      endTime: e.endTime ?? null,
      timezone: e.timezone,
      description: e.description ?? null,
      venue: e.venue
        ? {
            id: e.venue.id,
            name: e.venue.name,
            address: e.venue.address,
            mapsUrl: e.venue.mapsUrl,
            embedUrl: e.venue.embedUrl ?? null,
            navigationUrl: e.venue.navigationUrl ?? null,
          }
        : null,
    })),
    venues: invitation.venues.map((v) => ({
      id: v.id,
      name: v.name,
      address: v.address,
      mapsUrl: v.mapsUrl,
      embedUrl: v.embedUrl ?? null,
      navigationUrl: v.navigationUrl ?? null,
    })),
    galleries: invitation.galleries.map((g) => ({
      id: g.id,
      imageUrl: g.imageUrl,
      title: g.title ?? null,
      alt: g.alt,
      order: g.order,
      isCover: g.isCover,
    })),
    music: invitation.music.map((m) => ({
      id: m.id,
      fileUrl: m.fileUrl,
      autoplay: m.autoplay,
      loop: m.loop,
      sourceType: m.sourceType,
    })),
    gifts: invitation.gifts.map((g) => ({
      id: g.id,
      bankName: g.bankName,
      accountNumber: g.accountNumber,
      accountHolder: g.accountHolder,
      qrCodeUrl: g.qrCodeUrl ?? null,
      type: g.type,
    })),
    stories: invitation.stories.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      date: s.date.toISOString(),
      imageUrl: s.imageUrl ?? null,
      order: s.order,
    })),
  };

  const outputPath = join(process.cwd(), "src", "data", "wedding-data.json");
  writeFileSync(outputPath, JSON.stringify(weddingData, null, 2), "utf-8");

  console.log("\n✅ wedding-data.json berhasil diperbarui!");
  console.log(`   - Groom: ${weddingData.groom?.name}`);
  console.log(`   - Bride: ${weddingData.bride?.name}`);
  console.log(`   - Events: ${weddingData.events.length}`);
  console.log(`   - Galleries: ${weddingData.galleries.length}`);
  console.log(`   - Music: ${weddingData.music.length}`);
  console.log(`   - Gifts: ${weddingData.gifts.length}`);
  console.log(`   - Stories: ${weddingData.stories.length}`);
  console.log(`   - Venues: ${weddingData.venues.length}`);
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
