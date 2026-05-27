"use server";

import { prisma } from "@/lib/prisma";
import { getDefaultInvitation } from "./settings";
import { revalidatePath } from "next/cache";

export async function getStories() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockStories();
    }

    return await prisma.story.findMany({
      where: { invitationId: invitation.id },
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch stories:", error);
    return getMockStories();
  }
}

export async function saveStory(id: string | null, data: { title: string; description: string; date: string; imageUrl?: string; order?: number }) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    const storyDate = new Date(data.date);

    if (id) {
      await prisma.story.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          date: storyDate,
          imageUrl: data.imageUrl || null,
          order: data.order ?? 0,
        },
      });
    } else {
      await prisma.story.create({
        data: {
          title: data.title,
          description: data.description,
          date: storyDate,
          imageUrl: data.imageUrl || null,
          order: data.order ?? 0,
          invitationId: invitation.id,
        },
      });
    }

    revalidatePath("/admin/timeline");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to save story:", error);
    return { success: false, error: "Gagal menyimpan cerita cinta" };
  }
}

export async function deleteStory(id: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return { success: true };
    }

    await prisma.story.delete({
      where: { id },
    });

    revalidatePath("/admin/timeline");
    revalidatePath("/invitation/[slug]");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete story:", error);
    return { success: false, error: "Gagal menghapus cerita cinta" };
  }
}

function getMockStories() {
  return [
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
  ];
}
