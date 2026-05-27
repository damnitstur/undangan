"use server";

import { prisma } from "@/lib/prisma";
import { WishSchema } from "@/lib/validations/schemas";
import { getDefaultInvitation } from "./settings";
import { revalidateTag, revalidatePath } from "next/cache";

export async function getWishes() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockWishes();
    }

    return await prisma.wish.findMany({
      where: { invitationId: invitation.id },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch wishes:", error);
    return getMockWishes();
  }
}

export async function getApprovedWishes() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockWishes().filter((w) => w.status === "APPROVED");
    }

    return await prisma.wish.findMany({
      where: {
        invitationId: invitation.id,
        status: "APPROVED",
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch approved wishes:", error);
    return getMockWishes().filter((w) => w.status === "APPROVED");
  }
}

export async function submitWish(data: any) {
  const parsed = WishSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode: Ucapan berhasil dikirim" };
    }

    const wish = await prisma.wish.create({
      data: {
        ...parsed.data,
        status: "PENDING", // Moderation default
        invitationId: invitation.id,
      },
    });

    // We do not revalidateTag("wishes") yet since status is pending, but let's notify admin pages
    revalidatePath("/admin/wishes");
    return { success: true, data: wish };
  } catch (error) {
    console.error("Failed to submit wish:", error);
    return { success: false, error: "Gagal mengirimkan ucapan" };
  }
}

export async function moderateWish(id: string, status: "APPROVED" | "REJECTED" | "PENDING") {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.wish.update({
      where: { id },
      data: { status },
    });

    revalidateTag("wishes", {});
    revalidatePath("/admin/wishes");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to moderate wish:", error);
    return { success: false, error: "Gagal memperbarui status ucapan" };
  }
}

export async function deleteWish(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.wish.delete({
      where: { id },
    });

    revalidateTag("wishes", {});
    revalidatePath("/admin/wishes");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete wish:", error);
    return { success: false, error: "Gagal menghapus ucapan" };
  }
}

function getMockWishes() {
  return [
    {
      id: "mock-wish-1",
      name: "Budi Santoso",
      message: "Selamat ya Rian & Siti! Semoga samawa selalu, dilimpahi berkah dan cepat dapet momongan.",
      status: "APPROVED",
      createdAt: new Date(),
    },
    {
      id: "mock-wish-2",
      name: "Ahmad Subarjo",
      message: "Happy wedding day! Wishing you a lifetime of love and happiness together.",
      status: "APPROVED",
      createdAt: new Date(Date.now() - 1800000),
    },
    {
      id: "mock-wish-3",
      name: "Rini Safitri",
      message: "Keren undangannya digital gini! Selamat ya guys, sorry belum bisa mampir nih.",
      status: "PENDING",
      createdAt: new Date(Date.now() - 3600000),
    },
  ];
}
