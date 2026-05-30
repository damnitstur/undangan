"use server";

import { prisma } from "@/lib/prisma";
import { RSVPSchema } from "@/lib/validations/schemas";
import { getDefaultInvitation } from "./settings";
import { revalidatePath } from "next/cache";
import { notifyAdminsOfRSVP } from "./push";

export async function getRSVPs() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockRSVPs();
    }

    return await prisma.rSVP.findMany({
      where: { invitationId: invitation.id },
      include: { guest: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch RSVPs:", error);
    return getMockRSVPs();
  }
}

export async function submitRSVP(guestId: string, slug: string, data: any) {
  const parsed = RSVPSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id" || guestId.startsWith("mock-")) {
      return { success: true, message: "Demo Mode: RSVP berhasil dikirim" };
    }

    // Validasi server-side pasangan slug + guestId yang tidak dapat ditebak (CUID)
    const guest = await prisma.guest.findFirst({
      where: {
        id: guestId,
        slug,
      },
    });

    if (!guest) {
      return { success: false, error: "Akses ditolak: Identitas tamu tidak valid" };
    }

    const { status, guestsCount, notes } = parsed.data;
    const name = guest.name; // Enforce nama asli dari database

    const rsvp = await prisma.rSVP.upsert({
      where: { guestId },
      update: {
        name,
        status,
        guestsCount,
        notes,
      },
      create: {
        name,
        status,
        guestsCount,
        notes,
        guestId,
        invitationId: invitation.id,
      },
    });

    // Memicu notifikasi native ke HP/device Admin secara asinkronus (tidak memblokir flow utama tamu)
    if (status === "HADIR" || status === "TIDAK_HADIR") {
      notifyAdminsOfRSVP(name, status).catch((err) => {
        console.error("Gagal mengirim notifikasi push ke Admin:", err);
      });
    }

    // Also update guest state if needed (or keep it sync via relation)
    revalidatePath("/admin/rsvp");
    revalidatePath("/admin/guests");
    revalidatePath("/invitation/[slug]");
    return { success: true, data: rsvp };
  } catch (error) {
    console.error("Failed to submit RSVP:", error);
    return { success: false, error: "Gagal memproses RSVP" };
  }
}

function getMockRSVPs() {
  return [
    {
      id: "mock-rsvp-1",
      guestId: "mock-guest-1",
      name: "Budi Santoso",
      status: "HADIR",
      guestsCount: 2,
      notes: "Selamat menempuh hidup baru ya!",
      createdAt: new Date(),
      guest: {
        name: "Budi Santoso",
        category: "KELUARGA",
      },
    },
    {
      id: "mock-rsvp-2",
      guestId: "mock-guest-2",
      name: "Siti Rahma",
      status: "TIDAK_HADIR",
      guestsCount: 0,
      notes: "Maaf belum bisa hadir, sedang di luar kota. Selamat ya!",
      createdAt: new Date(Date.now() - 3600000),
      guest: {
        name: "Siti Rahma",
        category: "TEMAN",
      },
    },
  ];
}
