"use server";

import { prisma } from "@/lib/prisma";
import { WishSchema } from "@/lib/validations/schemas";
import { getDefaultInvitation } from "./settings";
import { revalidateTag as nextRevalidateTag, revalidatePath } from "next/cache";
const revalidateTag = nextRevalidateTag as any;
import { notifyGuestOfReply } from "./push";

// ─── READ ──────────────────────────────────────────────────────────────────

// Untuk admin panel (semua status, tanpa replies)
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

// Untuk halaman publik & admin wish view (hanya APPROVED + include replies dari DB)
export async function getApprovedWishesWithReplies() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockWishesWithReplies();
    }

    return await prisma.wish.findMany({
      where: {
        invitationId: invitation.id,
        status: "APPROVED",
      },
      include: {
        replies: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: [
        { isPinned: "desc" },
        { createdAt: "desc" },
      ],
    });
  } catch (error) {
    console.error("Failed to fetch approved wishes with replies:", error);
    return getMockWishesWithReplies();
  }
}

// Backward compat — dipakai di beberapa tempat lama
export async function getApprovedWishes() {
  return getApprovedWishesWithReplies();
}

// ─── WRITE ─────────────────────────────────────────────────────────────────

// Tamu kirim ucapan baru — langsung APPROVED, tidak perlu moderasi
export async function submitWish(data: any, guestId: string, slug: string) {
  const parsed = WishSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.format() };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode: Ucapan berhasil dikirim" };
    }

    if (!guestId || !slug) {
      return { success: false, error: "Akses ditolak: Identitas tidak lengkap" };
    }

    // Validasi server-side pasangan slug + guestId yang aman (CUID)
    const guest = await prisma.guest.findFirst({
      where: {
        id: guestId,
        slug,
      },
    });

    if (!guest) {
      return { success: false, error: "Akses ditolak: Identitas tamu tidak valid" };
    }

    const wish = await prisma.wish.upsert({
      where: {
        guestId: guest.id,
      },
      update: {
        message: parsed.data.message,
        name: guest.name, // Enforce nama asli dari database
      },
      create: {
        message: parsed.data.message,
        name: guest.name, // Enforce nama asli dari database
        status: "APPROVED",
        invitationId: invitation.id,
        guestId: guest.id,
      },
    });

    revalidateTag("wishes");
    revalidatePath("/admin/wishes");
    return { success: true, data: wish };
  } catch (error) {
    console.error("Failed to submit wish:", error);
    return { success: false, error: "Gagal mengirimkan ucapan" };
  }
}

// Admin atau tamu (yang sudah RSVP) membalas ucapan
export async function addWishReply(
  wishId: string,
  name: string,
  message: string,
  isAdmin: boolean = false,
  guestId?: string,
  slug?: string,
  parentId?: string
) {
  if (!wishId || !name.trim() || !message.trim()) {
    return { success: false, error: "Data tidak lengkap" };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode: Balasan berhasil dikirim" };
    }

    if (!isAdmin) {
      if (!guestId || !slug) {
        return { success: false, error: "Akses ditolak: Identitas tidak lengkap" };
      }

      // Validasi server-side pasangan slug + guestId yang aman (CUID)
      const guest = await prisma.guest.findFirst({
        where: {
          id: guestId,
          slug,
        },
      });

      if (!guest) {
        return { success: false, error: "Akses ditolak: Identitas tamu tidak valid" };
      }

      name = guest.name; // Enforce nama asli dari database
    }

    if (parentId) {
      const parentReply = await prisma.wishReply.findUnique({
        where: { id: parentId },
        select: { wishId: true },
      });
      if (!parentReply || parentReply.wishId !== wishId) {
        return { success: false, error: "Akses ditolak: Komentar induk tidak valid" };
      }
    }

    const reply = await prisma.wishReply.create({
      data: {
        wishId,
        parentId: parentId || null,
        name,
        message,
        isAdmin,
      },
    });

    // Revalidate wishes cache agar tampil di publik
    revalidateTag("wishes");
    revalidatePath("/invitation/[slug]");
    if (isAdmin) {
      revalidatePath("/invitation/admin");
    }

    // Cari pembuat ucapan asli untuk dikirimi notifikasi push
    const originalWish = await prisma.wish.findUnique({
      where: { id: wishId },
      select: { guestId: true },
    });

    console.log(`[Push Notification] Mencari pembuat ucapan asli untuk wishId: ${wishId}. Hasil:`, originalWish);

    if (originalWish?.guestId) {
      // Pemicuan notifikasi push ke perangkat Tamu secara asinkronus
      notifyGuestOfReply(originalWish.guestId, name, message).catch((err) => {
        console.error("Gagal mengirim notifikasi push ke Tamu:", err);
      });
    } else {
      console.log(`[Push Notification] Batal memicu notifikasi balasan karena originalWish.guestId bernilai null atau undefined`);
    }

    return { success: true, data: reply };
  } catch (error) {
    console.error("Failed to add wish reply:", error);
    return { success: false, error: "Gagal mengirimkan balasan" };
  }
}

// ─── MODERATION (Admin Panel) ──────────────────────────────────────────────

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

    revalidateTag("wishes");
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

    revalidateTag("wishes");
    revalidatePath("/admin/wishes");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete wish:", error);
    return { success: false, error: "Gagal menghapus ucapan" };
  }
}

export async function updateWish(message: string, guestId: string, slug: string) {
  if (!message.trim()) {
    return { success: false, error: "Ucapan tidak boleh kosong" };
  }

  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true, message: "Demo Mode: Ucapan berhasil diperbarui" };
    }

    if (!guestId || !slug) {
      return { success: false, error: "Akses ditolak: Identitas tidak lengkap" };
    }

    // Validasi server-side pasangan slug + guestId yang aman (CUID)
    const guest = await prisma.guest.findFirst({
      where: {
        id: guestId,
        slug,
      },
    });

    if (!guest) {
      return { success: false, error: "Akses ditolak: Identitas tamu tidak valid" };
    }

    // 1. Update Wish (Prisma otomatis memperbarui updatedAt)
    const wish = await prisma.wish.update({
      where: {
        guestId: guest.id,
      },
      data: {
        message: message.trim(),
      },
    });

    // 2. Sinkronkan ke rsvp.notes jika ada, agar form RSVP ikut terupdate
    await prisma.rSVP.update({
      where: {
        guestId: guest.id,
      },
      data: {
        notes: message.trim(),
      },
    }).catch(() => {
      // Hiraukan error jika tamu belum memiliki data RSVP
      console.log("No RSVP record to sync notes for guest:", guest.id);
    });

    revalidateTag("wishes");
    revalidatePath("/admin/wishes");
    revalidatePath("/invitation/[slug]");
    return { success: true, data: wish };
  } catch (error) {
    console.error("Failed to update wish:", error);
    return { success: false, error: "Gagal memperbarui ucapan" };
  }
}

export async function getApprovedWishesPaginated(page: number, limit: number = 5) {
  try {
    const invitation = await getDefaultInvitation();
    
    // Penanganan Mock Mode
    if (invitation.id === "mock-invitation-id") {
      const allWishes = getMockWishesWithReplies();
      const start = page * limit;
      const sliced = allWishes.slice(start, start + limit);
      return {
        success: true,
        data: sliced,
        hasMore: start + limit < allWishes.length,
      };
    }

    // Ambil data dengan offset pagination & pengurutan pin terlebih dahulu
    const wishes = await prisma.wish.findMany({
      where: {
        invitationId: invitation.id,
        status: "APPROVED",
      },
      include: {
        replies: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: [
        { isPinned: "desc" },
        { createdAt: "desc" },
      ],
      skip: page * limit,
      take: limit,
    });

    // Hitung total ucapan untuk mengetahui hasMore
    const totalCount = await prisma.wish.count({
      where: {
        invitationId: invitation.id,
        status: "APPROVED",
      },
    });

    return {
      success: true,
      data: wishes,
      hasMore: (page + 1) * limit < totalCount,
    };
  } catch (error) {
    console.error("Failed to fetch paginated wishes:", error);
    return { success: false, error: "Gagal memuat ucapan", data: [], hasMore: false };
  }
}

export async function togglePinWish(id: string, isPinned: boolean) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id" || id.startsWith("mock-")) {
      return { success: true, isPinned };
    }

    const wish = await prisma.wish.update({
      where: { id },
      data: { isPinned },
    });

    revalidateTag("wishes");
    revalidatePath("/admin/wishes");
    revalidatePath("/invitation/[slug]");
    revalidatePath("/invitation/admin");
    return { success: true, isPinned: wish.isPinned };
  } catch (error) {
    console.error("Failed to toggle pin wish:", error);
    return { success: false, error: "Gagal menyematkan ucapan" };
  }
}

// ─── MOCK DATA ─────────────────────────────────────────────────────────────

function getMockWishes() {
  return [
    {
      id: "mock-wish-1",
      name: "Budi Santoso",
      message: "Selamat ya! Semoga samawa selalu, dilimpahi berkah dan cepat dapet momongan.",
      status: "APPROVED",
      createdAt: new Date(),
      updatedAt: new Date(),
      invitationId: "mock-invitation-id",
    },
    {
      id: "mock-wish-2",
      name: "Ahmad Subarjo",
      message: "Happy wedding day! Wishing you a lifetime of love and happiness together.",
      status: "APPROVED",
      createdAt: new Date(Date.now() - 1800000),
      updatedAt: new Date(Date.now() - 1800000),
      invitationId: "mock-invitation-id",
    },
    {
      id: "mock-wish-3",
      name: "Rini Safitri",
      message: "Keren undangannya digital gini! Selamat ya guys, sorry belum bisa mampir nih.",
      status: "PENDING",
      createdAt: new Date(Date.now() - 3600000),
      updatedAt: new Date(Date.now() - 3600000),
      invitationId: "mock-invitation-id",
    },
  ];
}

function getMockWishesWithReplies() {
  return getMockWishes()
    .filter((w) => w.status === "APPROVED")
    .map((w) => ({
      ...w,
      replies: [
        {
          id: `mock-reply-${w.id}`,
          wishId: w.id,
          parentId: null as string | null,
          name: "Admin",
          message: "Aamiin YRA, terima kasih banyak atas doa restu dan kehadirannya ya!",
          isAdmin: true,
          createdAt: new Date(w.createdAt.getTime() + 1800000),
        },
      ],
    }));
}

export async function toggleLikeWish(wishId: string, isLiked: boolean) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id" || wishId.startsWith("mock-")) {
      return { success: true, likesCount: 0 };
    }

    const wish = await prisma.wish.update({
      where: { id: wishId },
      data: {
        likesCount: {
          [isLiked ? "increment" : "decrement"]: 1,
        },
      },
      select: {
        likesCount: true,
      },
    });

    return { success: true, likesCount: wish.likesCount };
  } catch (error) {
    console.error("Failed to toggle wish like:", error);
    return { success: false, error: "Gagal memproses like" };
  }
}
