import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getApprovedWishesWithReplies } from "@/lib/actions/wishes";
import { AdminWishView } from "@/components/invitation/AdminWishView";
import weddingData from "@/data/wedding-data.json";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Do'a Restu | Wedding Invitation",
  description: "Halaman admin untuk membalas ucapan doa restu tamu undangan.",
};

export default async function InvitationAdminPage() {
  // Cek session — jika belum login, arahkan ke login
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/invitation/admin");
  }

  // Fetch semua wishes yang sudah approved beserta replies-nya
  const wishes = await getApprovedWishesWithReplies();

  // Nama tampil pakai nickname kedua mempelai — "Bicot & Ara"
  const adminName =
    weddingData.groom?.nickname && weddingData.bride?.nickname
      ? `${weddingData.groom.nickname} & ${weddingData.bride.nickname}`
      : session.user.name || "Mempelai";

  return (
    <AdminWishView
      wishes={wishes as any[]}
      adminName={adminName}
    />
  );
}
