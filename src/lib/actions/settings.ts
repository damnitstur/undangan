"use server";

import { prisma } from "@/lib/prisma";
import { GroomSchema, BrideSchema, EventSchema, VenueSchema } from "@/lib/validations/schemas";
import { revalidatePath } from "next/cache";
import mockWeddingData from "@/data/mock-wedding-data.json";

// Helper to get or create default invitation
export async function getDefaultInvitation() {
  // Dev mode atau Build time: skip DB calls untuk mencegah kegagalan build statis/offline
  if (
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.IS_BUILD_TIME === "true"
  ) {
    return {
      id: "mock-invitation-id",
      title: "The Wedding of Groom & Bride (Dev)",
      slug: "groom-bride",
    };
  }

  try {
    let invitation = await prisma.invitation.findFirst();
    if (!invitation) {
      invitation = await prisma.invitation.create({
        data: {
          title: "The Wedding of Groom & Bride",
          slug: "groom-bride",
        },
      });
    }
    return invitation;
  } catch (error) {
    console.error("Database connection error in getDefaultInvitation:", error);
    // Return mock fallback for build or run time if db is offline
    return {
      id: "mock-invitation-id",
      title: "The Wedding of Groom & Bride (Demo)",
      slug: "groom-bride",
    };
  }
}

export async function getWeddingSettings() {
  if (process.env.BYPASS_DB === "true") {
    return mockWeddingData.settings;
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockSettings();
    }

    const dbData = await prisma.invitation.findUnique({
      where: { id: invitation.id },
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

    if (!dbData) return getMockSettings();
    return dbData;
  } catch (error) {
    console.error("Failed to fetch wedding settings:", error);
    return getMockSettings();
  }
}

export async function updateGroom(data: any) {
  const parsed = GroomSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode: Groom updated successfully" };
    }

    await prisma.groom.upsert({
      where: { invitationId: invitation.id },
      update: parsed.data,
      create: {
        ...parsed.data,
        invitationId: invitation.id,
      },
    });

    revalidatePath("/admin/settings");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to update groom:", error);
    return { success: false, error: "Gagal memperbarui data mempelai pria" };
  }
}

export async function updateBride(data: any) {
  const parsed = BrideSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode: Bride updated successfully" };
    }

    await prisma.bride.upsert({
      where: { invitationId: invitation.id },
      update: parsed.data,
      create: {
        ...parsed.data,
        invitationId: invitation.id,
      },
    });

    revalidatePath("/admin/settings");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to update bride:", error);
    return { success: false, error: "Gagal memperbarui data mempelai wanita" };
  }
}

export async function saveVenue(id: string | null, data: any) {
  const parsed = VenueSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, data: { id: id || "mock-venue", ...parsed.data } };
    }

    let venue;
    if (id) {
      venue = await prisma.venue.update({
        where: { id },
        data: parsed.data,
      });
    } else {
      venue = await prisma.venue.create({
        data: {
          ...parsed.data,
          invitationId: invitation.id,
        },
      });
    }

    revalidatePath("/admin/schedule");
    revalidatePath("/invitation/[slug]");
    return { success: true, data: venue };
  } catch (error) {
    console.error("Failed to save venue:", error);
    return { success: false, error: "Gagal menyimpan lokasi acara" };
  }
}

export async function deleteVenue(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.venue.delete({
      where: { id },
    });

    revalidatePath("/admin/schedule");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete venue:", error);
    return { success: false, error: "Gagal menghapus lokasi acara" };
  }
}

export async function saveEvent(id: string | null, data: any) {
  const parsed = EventSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    const { date, ...rest } = parsed.data;
    const eventDate = new Date(date);

    if (id) {
      await prisma.event.update({
        where: { id },
        data: {
          ...rest,
          date: eventDate,
        },
      });
    } else {
      await prisma.event.create({
        data: {
          ...rest,
          date: eventDate,
          invitationId: invitation.id,
        },
      });
    }

    revalidatePath("/admin/schedule");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to save event:", error);
    return { success: false, error: "Gagal menyimpan acara" };
  }
}

export async function deleteEvent(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.event.delete({
      where: { id },
    });

    revalidatePath("/admin/schedule");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete event:", error);
    return { success: false, error: "Gagal menghapus acara" };
  }
}

export async function updateMusic(data: { fileUrl: string; autoplay: boolean; loop: boolean }) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    const existing = await prisma.music.findFirst({
      where: { invitationId: invitation.id },
    });

    if (existing) {
      await prisma.music.update({
        where: { id: existing.id },
        data: {
          fileUrl: data.fileUrl,
          autoplay: data.autoplay,
          loop: data.loop,
        },
      });
    } else {
      await prisma.music.create({
        data: {
          invitationId: invitation.id,
          fileUrl: data.fileUrl,
          autoplay: data.autoplay,
          loop: data.loop,
          sourceType: "URL",
        },
      });
    }

    revalidatePath("/admin/music");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to update music:", error);
    return { success: false, error: "Gagal memperbarui musik latar" };
  }
}

export async function updateSectionBackgrounds(data: Record<string, string>) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode" };
    }

    await prisma.invitation.update({
      where: { id: invitation.id },
      data: { sectionBackgrounds: data },
    });

    revalidatePath("/admin/backgrounds");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to update section backgrounds:", error);
    return { success: false, error: "Gagal menyimpan background section" };
  }
}

function getMockSettings() {
  return {
    id: "mock-invitation-id",
    title: "The Wedding of Groom & Bride",
    slug: "groom-bride",
    sectionBackgrounds: null,
    groom: {
      id: "mock-groom",
      name: "Rian Hidayat",
      nickname: "Rian",
      fatherName: "Bpk. Bambang Hidayat",
      motherName: "Ibu Siti Aminah",
      photoUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=500&auto=format&fit=crop&q=80",
    },
    bride: {
      id: "mock-bride",
      name: "Siti Rahmawati",
      nickname: "Siti",
      fatherName: "Bpk. Ahmad Fauzi",
      motherName: "Ibu Rahmawati",
      photoUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500&auto=format&fit=crop&q=80",
    },
    events: [
      {
        id: "mock-event-1",
        type: "AKAD",
        title: "Akad Nikah",
        date: new Date(),
        startTime: "09:00",
        endTime: "10:30",
        timezone: "Asia/Jakarta",
        description: "Prosesi ijab qobul pernikahan",
        venueId: "mock-venue-1",
        venue: {
          id: "mock-venue-1",
          name: "Masjid Agung Al-Azhar",
          address: "Kebayoran Baru, Jakarta Selatan",
          mapsUrl: "https://maps.app.goo.gl/xyz",
        },
      },
      {
        id: "mock-event-2",
        type: "RESEPSI",
        title: "Resepsi Pernikahan",
        date: new Date(),
        startTime: "11:00",
        endTime: "14:00",
        timezone: "Asia/Jakarta",
        description: "Syukuran pernikahan dan ramah tamah",
        venueId: "mock-venue-2",
        venue: {
          id: "mock-venue-2",
          name: "Gedung Serbaguna Jakarta",
          address: "Grogol, Jakarta Barat",
          mapsUrl: "https://maps.app.goo.gl/abc",
        },
      },
    ],
    venues: [
      {
        id: "mock-venue-1",
        name: "Masjid Agung Al-Azhar",
        address: "Kebayoran Baru, Jakarta Selatan",
        mapsUrl: "https://maps.app.goo.gl/xyz",
      },
      {
        id: "mock-venue-2",
        name: "Gedung Serbaguna Jakarta",
        address: "Grogol, Jakarta Barat",
        mapsUrl: "https://maps.app.goo.gl/abc",
      },
    ],
    music: [
      {
        id: "mock-music",
        fileUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        autoplay: true,
        loop: true,
      },
    ],
    galleries: [
      {
        id: "mock-gallery-1",
        imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
        title: "Gallery Photo 1",
        order: 0,
      }
    ],
    gifts: [
      {
        id: "mock-gift-1",
        bankName: "Bank Central Asia (BCA)",
        accountNumber: "1234567890",
        accountHolder: "Rian Hidayat",
        qrCodeUrl: null,
        type: "BANK",
      },
      {
        id: "mock-gift-2",
        bankName: "Mandiri",
        accountNumber: "0987654321",
        accountHolder: "Siti Rahmawati",
        qrCodeUrl: null,
        type: "BANK",
      },
      {
        id: "mock-gift-3",
        bankName: "GoPay / QRIS",
        accountNumber: "081234567890",
        accountHolder: "Rian Hidayat",
        qrCodeUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg",
        type: "QRIS",
      },
    ],
    stories: [
      {
        id: "mock-story-1",
        title: "Pertama Bertemu",
        description: "Kami pertama kali bertemu di sebuah cafe saat kuliah bersama teman-teman.",
        date: new Date("2021-05-15"),
        imageUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
        order: 0,
      },
      {
        id: "mock-story-2",
        title: "Menjalin Hubungan",
        description: "Setelah saling mengenal, kami memutuskan untuk berkomitmen menjalin hubungan serius.",
        date: new Date("2022-06-20"),
        imageUrl: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=400&auto=format&fit=crop&q=80",
        order: 1,
      },
      {
        id: "mock-story-3",
        title: "Lamaran",
        description: "Pertemuan keluarga besar dan lamaran resmi sebagai tanda keseriusan kami.",
        date: new Date("2025-10-10"),
        imageUrl: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=400&auto=format&fit=crop&q=80",
        order: 2,
      },
    ],
  };
}
