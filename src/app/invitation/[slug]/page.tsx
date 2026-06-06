import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getApprovedWishesPaginated } from "@/lib/actions/wishes";
import { InvitationClient } from "@/components/invitation/invitation-client";
import { unstable_cache } from "next/cache";
import type { Metadata, ResolvingMetadata } from "next";
import mockWeddingData from "@/data/mock-wedding-data.json";
import weddingData from "@/data/wedding-data.json";

// ISR: page di-cache 1 jam di CDN.
// isVerified TIDAK dihitung di sini — dipindah ke client (useSearchParams)
// sehingga tidak ada dynamic API di server render.
export const revalidate = 3600;
export const dynamicParams = true;

const staticSettings = weddingData;

// ─── Cache: Guest per slug (24 jam — data tamu jarang berubah) ───────────────
const getCachedGuest = unstable_cache(
  async (slug: string) => {
    if (process.env.BYPASS_DB === "true") {
      return mockWeddingData.guests.find((g) => g.slug === slug) ?? null;
    }
    return prisma.guest.findUnique({ where: { slug } });
  },
  ["guest"],
  { tags: ["guests"], revalidate: 86400 }
);

// ─── Cache: RSVP per guestId (60 detik — update setelah submit RSVP) ─────────
const getCachedRSVP = unstable_cache(
  async (guestId: string) => {
    if (guestId.startsWith("mock-")) return null;
    return prisma.rSVP.findUnique({
      where: { guestId },
      select: { id: true, status: true, guestsCount: true, notes: true },
    });
  },
  ["rsvp"],
  { tags: ["rsvp"], revalidate: 60 }
);

// ─── Cache: 5 wishes pertama (5 menit) ───────────────────────────────────────
const getCachedInitialWishes = unstable_cache(
  async () => {
    const res = await getApprovedWishesPaginated(0, 5);
    return {
      wishes: res.success ? res.data : [],
      hasMore: res.success ? res.hasMore : false,
    };
  },
  ["approved-initial-wishes-key"],
  { tags: ["wishes"], revalidate: 300 }
);

// ─── Metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const { groom, bride, ogImage } = staticSettings as any;

  try {
    const guest = await getCachedGuest(slug);
    const guestName = guest?.name ?? null;

    const title = guestName
      ? `Undangan Pernikahan Untuk ${guestName} | ${groom.nickname} & ${bride.nickname}`
      : `Undangan Pernikahan | ${groom.nickname} & ${bride.nickname}`;

    const description = `Undangan Digital Pernikahan ${groom.name} & ${bride.name}`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: ogImage
          ? [{ url: ogImage, width: 1200, height: 630, alt: `${groom.nickname} & ${bride.nickname}` }]
          : [],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ogImage ? [ogImage] : [],
      },
    };
  } catch {
    return {
      title: "Undangan Pernikahan Digital",
      description: "Undangan Pernikahan Digital Elegan",
    };
  }
}

// ─── Static Params ────────────────────────────────────────────────────────────
export async function generateStaticParams() {
  try {
    if (process.env.BYPASS_DB === "true") {
      return mockWeddingData.guests.map((g) => ({ slug: g.slug }));
    }
    const guests = await prisma.guest.findMany({ select: { slug: true } });
    return guests.map((g: { slug: string }) => ({ slug: g.slug }));
  } catch {
    return [
      { slug: "budi-santoso" },
      { slug: "siti-rahma" },
      { slug: "john-doe" },
    ];
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────
// Tidak menggunakan searchParams — isVerified dihitung di client via useSearchParams.
// Semua DB query di-cache → page bisa ISR tanpa DYNAMIC_SERVER_USAGE.
export default async function InvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 1. Guest — cached 24 jam per slug
  let guest: any = null;
  try {
    guest = await getCachedGuest(slug);
  } catch {
    /* fallback below */
  }

  // Fallback jika DB error saat build (hanya untuk known slugs)
  if (!guest) {
    const fallbacks = [
      { id: "mock-guest-1", name: "Budi Santoso", slug: "budi-santoso", category: "KELUARGA" },
      { id: "mock-guest-2", name: "Siti Rahma", slug: "siti-rahma", category: "TEMAN" },
      { id: "mock-guest-3", name: "John Doe", slug: "john-doe", category: "REKAN_KERJA" },
    ];
    guest = fallbacks.find((g) => g.slug === slug) ?? null;
  }

  if (!guest) return notFound();

  // 2. RSVP (60s) + Wishes (5 menit) — paralel
  const [initialRSVP, { wishes, hasMore }] = await Promise.all([
    getCachedRSVP(guest.id).catch(() => null),
    getCachedInitialWishes(),
  ]);

  // 3. Render — InvitationClient wrapped Suspense agar useSearchParams bekerja
  // guestId dikirim ke client untuk verifikasi token ?t= di URL
  return (
    <Suspense>
      <InvitationClient
        guest={guest}
        settings={staticSettings}
        initialWishes={wishes}
        initialHasMore={hasMore}
        initialRSVP={initialRSVP}
        guestId={guest.id}
      />
    </Suspense>
  );
}
