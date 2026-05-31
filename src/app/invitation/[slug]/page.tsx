import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getApprovedWishesWithReplies, getApprovedWishesPaginated } from "@/lib/actions/wishes";
import { InvitationClient } from "@/components/invitation/invitation-client";
import { unstable_cache } from "next/cache";
import type { Metadata, ResolvingMetadata } from "next";
import mockWeddingData from "@/data/mock-wedding-data.json";
import weddingData from "@/data/wedding-data.json";

export const revalidate = 3600;
export const dynamicParams = true;

// Static settings — selalu dari JSON, tidak query DB
const staticSettings = weddingData;

// Cache hanya 5 wishes pertama untuk pemuatan awal yang ringan
const getCachedInitialWishes = unstable_cache(
  async () => {
    const res = await getApprovedWishesPaginated(0, 5);
    return {
      wishes: res.success ? res.data : [],
      hasMore: res.success ? res.hasMore : false,
    };
  },
  ["approved-initial-wishes-key"],
  {
    tags: ["wishes"],
    revalidate: 300, // 5 menit, lebih sering karena wishes lebih dinamis
  }
);

// Dynamic Metadata — hanya butuh guest name + static settings
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const { groom, bride, galleries } = staticSettings as any;

  try {
    let guestName: string | null = null;

    if (process.env.BYPASS_DB !== "true") {
      const guest = await prisma.guest.findUnique({
        where: { slug },
        select: { name: true },
      });
      guestName = guest?.name ?? null;
    } else {
      const mockGuest = mockWeddingData.guests.find((g) => g.slug === slug);
      guestName = mockGuest?.name ?? null;
    }

    const title = guestName
      ? `Undangan Pernikahan Untuk ${guestName} | ${groom.nickname} & ${bride.nickname}`
      : `Undangan Pernikahan | ${groom.nickname} & ${bride.nickname}`;

    return {
      title,
      description: `Undangan Digital Pernikahan ${groom.name} & ${bride.name}`,
      openGraph: {
        title,
        description: `Undangan Digital Pernikahan ${groom.name} & ${bride.name}`,
        images: galleries?.[0]?.imageUrl ? [galleries[0].imageUrl] : [],
      },
    };
  } catch (error) {
    console.error("Failed to generate metadata:", error);
    return {
      title: "Undangan Pernikahan Digital",
      description: "Undangan Pernikahan Digital Elegan",
    };
  }
}

// SSG Static Paths — tetap dari DB
export async function generateStaticParams() {
  try {
    if (process.env.BYPASS_DB === "true") {
      return mockWeddingData.guests.map((g) => ({ slug: g.slug }));
    }

    const guests = await prisma.guest.findMany({
      select: { slug: true },
    });

    return guests.map((g: { slug: string }) => ({
      slug: g.slug,
    }));
  } catch (error) {
    console.error("generateStaticParams DB error, falling back:", error);
    return [
      { slug: "budi-santoso" },
      { slug: "siti-rahma" },
      { slug: "john-doe" },
    ];
  }
}

export default async function InvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { slug } = await params;
  const { t } = await searchParams;

  // BYPASS_DB mode — pakai mock guest, static settings, mock wishes
  if (process.env.BYPASS_DB === "true") {
    const guest =
      mockWeddingData.guests.find((g) => g.slug === slug) ||
      mockWeddingData.guests[0];
    const isVerified = Boolean(guest && t && guest.id === t);

    return (
      <InvitationClient
        guest={guest}
        settings={staticSettings}
        initialWishes={mockWeddingData.wishes as any[]}
        initialHasMore={false}
        initialRSVP={null}
        isVerified={isVerified}
      />
    );
  }

  // 1. Cari guest berdasarkan slug (satu-satunya query untuk identifikasi tamu)
  let guest: any = null;
  try {
    guest = await prisma.guest.findUnique({
      where: { slug },
    });
  } catch (error) {
    console.error("Failed to fetch guest:", error);
  }

  // Fallback guest jika DB error saat build
  if (!guest) {
    const fallbackGuests = [
      { id: "mock-guest-1", name: "Budi Santoso", slug: "budi-santoso", category: "KELUARGA" },
      { id: "mock-guest-2", name: "Siti Rahma", slug: "siti-rahma", category: "TEMAN" },
      { id: "mock-guest-3", name: "John Doe", slug: "john-doe", category: "REKAN_KERJA" },
    ];
    guest = fallbackGuests.find((g) => g.slug === slug);
  }

  if (!guest) {
    return notFound();
  }

  // 2. Cek RSVP status tamu (ambil detail untuk prefill dan tampilan terkirim)
  let initialRSVP: any = null;
  try {
    if (!guest.id.startsWith("mock-")) {
      initialRSVP = await prisma.rSVP.findUnique({
        where: { guestId: guest.id },
        select: {
          id: true,
          status: true,
          guestsCount: true,
          notes: true,
        },
      });
    }
  } catch (error) {
    console.error("Failed to check RSVP status:", error);
    initialRSVP = null;
  }

  // 3. Fetch wishes awal dari DB (cached & limited)
  const { wishes, hasMore } = await getCachedInitialWishes();

  // Cek validitas guest id (unguessable token berbasis CUID)
  const isVerified = Boolean(guest && t && guest.id === t);

  // settings selalu dari JSON statis — tidak ada query DB untuk ini
  return (
    <InvitationClient
      guest={guest}
      settings={staticSettings}
      initialWishes={wishes}
      initialHasMore={hasMore}
      initialRSVP={initialRSVP}
      isVerified={isVerified}
    />
  );
}
