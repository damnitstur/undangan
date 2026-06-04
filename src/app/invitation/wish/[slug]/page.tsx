import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getApprovedWishesPaginated } from "@/lib/actions/wishes";
import { WishStandalonePage } from "@/components/invitation/WishStandalonePage";
import { unstable_cache } from "next/cache";
import type { Metadata } from "next";
import weddingData from "@/data/wedding-data.json";
import mockWeddingData from "@/data/mock-wedding-data.json";

// force-dynamic agar searchParams bisa dipakai untuk isVerified di server.
// Wishes di-cache via unstable_cache (30 detik) agar tetap ringan.
export const dynamic = "force-dynamic";

const staticSettings = weddingData;

// ─── Cache: Guest per slug (24 jam) ──────────────────────────────────────────
const getCachedGuest = unstable_cache(
  async (slug: string) => {
    if (process.env.BYPASS_DB === "true") {
      return mockWeddingData.guests.find((g) => g.slug === slug) ?? null;
    }
    return prisma.guest.findUnique({ where: { slug } });
  },
  ["wish-page-guest"],
  { tags: ["guests"], revalidate: 86400 }
);

// ─── Cache: RSVP per guestId (60 detik) ──────────────────────────────────────
const getCachedRSVP = unstable_cache(
  async (guestId: string) => {
    if (guestId.startsWith("mock-")) return null;
    return prisma.rSVP.findUnique({
      where: { guestId },
      select: { id: true, status: true, guestsCount: true, notes: true },
    });
  },
  ["wish-page-rsvp"],
  { tags: ["rsvp"], revalidate: 60 }
);

// ─── Cache: Wishes awal (30 detik — halaman notif harus fresh) ───────────────
const getCachedWishes = unstable_cache(
  async () => {
    const res = await getApprovedWishesPaginated(0, 10);
    return {
      wishes: res.success ? res.data : [],
      hasMore: res.success ? res.hasMore : false,
    };
  },
  ["wish-page-initial-wishes"],
  { tags: ["wishes"], revalidate: 30 }
);

// ─── Metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { groom, bride } = staticSettings as any;

  try {
    const guest = await getCachedGuest(slug);
    const title = guest?.name
      ? `Do'a Restu untuk ${guest.name} | ${groom.nickname} & ${bride.nickname}`
      : `Do'a Restu | ${groom.nickname} & ${bride.nickname}`;

    return {
      title,
      description: "Lihat dan balas ucapan do'a restu pernikahan.",
      robots: { index: false },
    };
  } catch {
    return { title: "Do'a Restu — Undangan Pernikahan" };
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function WishPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { slug } = await params;
  const { t } = await searchParams;

  // 1. Guest (cached 24h)
  let guest: any = null;
  try {
    guest = await getCachedGuest(slug);
  } catch { /* fallback below */ }

  if (!guest) return notFound();

  // 2. isVerified dihitung di server — aman karena force-dynamic
  const isVerified = Boolean(guest && t && guest.id === t);

  // 3. RSVP + Wishes — paralel
  const [initialRSVP, { wishes, hasMore }] = await Promise.all([
    getCachedRSVP(guest.id).catch(() => null),
    getCachedWishes(),
  ]);

  return (
    <WishStandalonePage
      guest={guest}
      settings={staticSettings}
      initialWishes={wishes}
      initialHasMore={hasMore}
      initialRSVP={initialRSVP}
      isVerified={isVerified}
    />
  );
}
