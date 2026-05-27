"use server";

import { prisma } from "@/lib/prisma";
import { getDefaultInvitation } from "./settings";

export async function trackVisit(guestSlug: string, userAgent?: string, ipAddress?: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id" || guestSlug.startsWith("mock-")) {
      return { success: true };
    }

    const guest = await prisma.guest.findFirst({
      where: {
        invitationId: invitation.id,
        slug: guestSlug,
      },
    });

    if (!guest) return { success: false, error: "Guest not found" };

    await prisma.visitLog.create({
      data: {
        invitationId: invitation.id,
        guestId: guest.id,
        userAgent,
        ipAddress,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to track visit:", error);
    return { success: false, error: "Failed to log visit" };
  }
}

export async function getAnalytics() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockAnalytics();
    }

    const totalGuests = await prisma.guest.count({ where: { invitationId: invitation.id } });
    const totalWishes = await prisma.wish.count({ where: { invitationId: invitation.id } });
    const totalGallery = await prisma.gallery.count({ where: { invitationId: invitation.id } });
    const totalVisits = await prisma.visitLog.count({ where: { invitationId: invitation.id } });

    const rsvps = await prisma.rSVP.findMany({
      where: { invitationId: invitation.id },
      select: { status: true, guestsCount: true },
    });

    let rsvpHadir = 0;
    let rsvpTidakHadir = 0;
    let rsvpPending = 0;

    rsvps.forEach((r: { status: string; guestsCount: number }) => {
      if (r.status === "HADIR") rsvpHadir += r.guestsCount;
      else if (r.status === "TIDAK_HADIR") rsvpTidakHadir += 1;
      else rsvpPending += 1;
    });

    const recentLogs = await prisma.visitLog.findMany({
      where: { invitationId: invitation.id },
      take: 10,
      orderBy: { visitedAt: "desc" },
      include: { guest: true },
    });

    const auditLogs = await prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: true },
    });

    return {
      totalGuests,
      totalWishes,
      totalGallery,
      totalVisits,
      rsvpHadir,
      rsvpTidakHadir,
      rsvpPending,
      recentLogs: recentLogs.map((log: any) => ({
        id: log.id,
        guestName: log.guest.name,
        guestCategory: log.guest.category,
        userAgent: log.userAgent || "Unknown",
        ipAddress: log.ipAddress || "Unknown",
        visitedAt: log.visitedAt,
      })),
      auditLogs: auditLogs.map((log: any) => ({
        id: log.id,
        action: log.action,
        description: log.description,
        userName: log.user.name || log.user.email,
        createdAt: log.createdAt,
      })),
    };
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return getMockAnalytics();
  }
}

export async function getAuditLogs() {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") {
      return getMockAnalytics().auditLogs;
    }

    const auditLogs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: true },
    });

    return auditLogs.map((log: any) => ({
      id: log.id,
      action: log.action,
      description: log.description,
      userName: log.user.name || log.user.email,
      createdAt: log.createdAt,
    }));
  } catch (error) {
    console.error("Failed to fetch audit logs:", error);
    return getMockAnalytics().auditLogs;
  }
}

export async function writeAuditLog(action: string, description: string, userId: string) {
  try {
    const invitation = await getDefaultInvitation();
    if (invitation.id === "mock-invitation-id") return { success: true };

    await prisma.auditLog.create({
      data: {
        action,
        description,
        userId,
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to write audit log:", error);
    return { success: false };
  }
}

function getMockAnalytics() {
  return {
    totalGuests: 124,
    totalWishes: 85,
    totalGallery: 12,
    totalVisits: 312,
    rsvpHadir: 98,
    rsvpTidakHadir: 15,
    rsvpPending: 11,
    recentLogs: [
      {
        id: "log-1",
        guestName: "Budi Santoso",
        guestCategory: "KELUARGA",
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X)",
        ipAddress: "182.253.140.23",
        visitedAt: new Date(),
      },
      {
        id: "log-2",
        guestName: "Siti Rahma",
        guestCategory: "TEMAN",
        userAgent: "Mozilla/5.0 (Linux; Android 10; SM-A505F)",
        ipAddress: "114.79.12.87",
        visitedAt: new Date(Date.now() - 600000),
      },
      {
        id: "log-3",
        guestName: "John Doe",
        guestCategory: "REKAN_KERJA",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        ipAddress: "36.85.5.210",
        visitedAt: new Date(Date.now() - 1200000),
      },
    ],
    auditLogs: [
      {
        id: "audit-1",
        action: "UPDATE_MEMPELAI",
        description: "Mengubah data foto mempelai pria",
        userName: "Admin Utama",
        createdAt: new Date(),
      },
      {
        id: "audit-2",
        action: "CREATE_GUEST",
        description: "Menambahkan tamu: John Doe",
        userName: "Admin Utama",
        createdAt: new Date(Date.now() - 3600000),
      },
    ],
  };
}
