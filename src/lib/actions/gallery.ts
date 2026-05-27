"use server";

import { prisma } from "@/lib/prisma";
import { getDefaultInvitation } from "./settings";
import { revalidatePath } from "next/cache";

export async function getGalleryItems() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockGallery();
    }

    return await prisma.gallery.findMany({
      where: { invitationId: invitation.id },
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch gallery:", error);
    return getMockGallery();
  }
}

export async function saveGalleryItem(id: string | null, data: { title?: string; description?: string; imageUrl: string; order?: number; isCover?: boolean }) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    if (id) {
      await prisma.gallery.update({
        where: { id },
        data: {
          title: data.title || null,
          description: data.description || null,
          imageUrl: data.imageUrl,
          order: data.order ?? 0,
          isCover: data.isCover ?? false,
        },
      });
    } else {
      await prisma.gallery.create({
        data: {
          title: data.title || null,
          description: data.description || null,
          imageUrl: data.imageUrl,
          order: data.order ?? 0,
          isCover: data.isCover ?? false,
          invitationId: invitation.id,
        },
      });
    }

    revalidatePath("/admin/gallery");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to save gallery item:", error);
    return { success: false, error: "Gagal menyimpan foto galeri" };
  }
}

export async function deleteGalleryItem(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.gallery.delete({
      where: { id },
    });

    revalidatePath("/admin/gallery");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete gallery item:", error);
    return { success: false, error: "Gagal menghapus foto galeri" };
  }
}

function getMockGallery() {
  return [
    {
      id: "mock-gal-1",
      title: "Prewedding 1",
      description: "Sesi foto prewedding outdoor di taman",
      imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80",
      order: 0,
      isCover: true,
      alt: "Wedding cover",
      width: 800,
      height: 600,
    },
    {
      id: "mock-gal-2",
      title: "Prewedding 2",
      description: "Sesi foto prewedding kasual studio",
      imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&auto=format&fit=crop&q=80",
      order: 1,
      isCover: false,
      alt: "Wedding photo 2",
      width: 800,
      height: 600,
    },
    {
      id: "mock-gal-3",
      title: "Prewedding 3",
      description: "Momen bahagia berdua",
      imageUrl: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&auto=format&fit=crop&q=80",
      order: 2,
      isCover: false,
      alt: "Wedding photo 3",
      width: 800,
      height: 600,
    },
  ];
}
