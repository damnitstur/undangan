"use server";

import { prisma } from "@/lib/prisma";
import { GuestSchema } from "@/lib/validations/schemas";
import { getDefaultInvitation } from "./settings";
import { revalidatePath } from "next/cache";

export async function getGuests() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockGuests();
    }

    return await prisma.guest.findMany({
      where: { invitationId: invitation.id },
      include: {
        rsvp: true,
        _count: { select: { visitLogs: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch guests:", error);
    return getMockGuests();
  }
}

export async function createGuest(data: any) {
  const parsed = GuestSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode: Tamu berhasil ditambahkan" };
    }

    // Check slug collision
    const existing = await prisma.guest.findFirst({
      where: {
        invitationId: invitation.id,
        slug: parsed.data.slug,
      },
    });

    if (existing) {
      return { success: false, error: { slug: { _errors: ["Slug sudah digunakan untuk tamu lain"] } } };
    }

    const guest = await prisma.guest.create({
      data: {
        ...parsed.data,
        invitationId: invitation.id,
      },
    });

    revalidatePath("/admin/guests");
    return { success: true, data: guest };
  } catch (error) {
    console.error("Failed to create guest:", error);
    return { success: false, error: "Gagal menambahkan tamu" };
  }
}

export async function updateGuest(id: string, data: any) {
  const parsed = GuestSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    // Check slug collision (excluding self)
    const existing = await prisma.guest.findFirst({
      where: {
        invitationId: invitation.id,
        slug: parsed.data.slug,
        NOT: { id },
      },
    });

    if (existing) {
      return { success: false, error: { slug: { _errors: ["Slug sudah digunakan untuk tamu lain"] } } };
    }

    await prisma.guest.update({
      where: { id },
      data: parsed.data,
    });

    revalidatePath("/admin/guests");
    return { success: true };
  } catch (error) {
    console.error("Failed to update guest:", error);
    return { success: false, error: "Gagal memperbarui data tamu" };
  }
}

export async function deleteGuest(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.guest.delete({
      where: { id },
    });

    revalidatePath("/admin/guests");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete guest:", error);
    return { success: false, error: "Gagal menghapus data tamu" };
  }
}

export async function markWhatsappSent(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.guest.update({
      where: { id },
      data: { whatsappSentAt: new Date() },
    });

    revalidatePath("/admin/guests");
    return { success: true };
  } catch (error) {
    console.error("Failed to mark whatsapp sent:", error);
    return { success: false, error: "Gagal mencatat status pengiriman" };
  }
}

function getMockGuests() {
  return [
    {
      id: "mock-guest-1",
      name: "Budi Santoso",
      slug: "budi-santoso",
      whatsappNumber: "6281234567890",
      category: "KELUARGA",
      createdAt: new Date(),
      rsvp: {
        id: "mock-rsvp-1",
        status: "HADIR",
        guestsCount: 2,
        notes: "Selamat menempuh hidup baru ya!",
      },
    },
    {
      id: "mock-guest-2",
      name: "Siti Rahma",
      slug: "siti-rahma",
      whatsappNumber: "6282345678901",
      category: "TEMAN",
      createdAt: new Date(Date.now() - 3600000),
      rsvp: {
        id: "mock-rsvp-2",
        status: "TIDAK_HADIR",
        guestsCount: 0,
        notes: "Maaf belum bisa hadir, sedang di luar kota. Selamat ya!",
      },
    },
    {
      id: "mock-guest-3",
      name: "John Doe",
      slug: "john-doe",
      whatsappNumber: null,
      category: "REKAN_KERJA",
      createdAt: new Date(Date.now() - 7200000),
      rsvp: null,
    },
  ];
}
