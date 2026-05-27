"use server";

import { prisma } from "@/lib/prisma";
import { GiftSchema } from "@/lib/validations/schemas";
import { getDefaultInvitation } from "./settings";
import { revalidatePath } from "next/cache";

export async function getGifts() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockGifts();
    }

    return await prisma.gift.findMany({
      where: { invitationId: invitation.id },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch gifts:", error);
    return getMockGifts();
  }
}

export async function saveGift(id: string | null, data: any) {
  const parsed = GiftSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    if (id) {
      await prisma.gift.update({
        where: { id },
        data: parsed.data,
      });
    } else {
      await prisma.gift.create({
        data: {
          ...parsed.data,
          invitationId: invitation.id,
        },
      });
    }

    revalidatePath("/admin/gift");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to save gift account:", error);
    return { success: false, error: "Gagal menyimpan rekening hadiah" };
  }
}

export async function deleteGift(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.gift.delete({
      where: { id },
    });

    revalidatePath("/admin/gift");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete gift account:", error);
    return { success: false, error: "Gagal menghapus rekening hadiah" };
  }
}

function getMockGifts() {
  return [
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
  ];
}
