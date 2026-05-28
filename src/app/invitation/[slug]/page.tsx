import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getWeddingSettings } from "@/lib/actions/settings";
import { getApprovedWishes } from "@/lib/actions/wishes";
import { InvitationClient } from "@/components/invitation/invitation-client";
import { unstable_cache } from "next/cache";
import type { Metadata, ResolvingMetadata } from "next";
import mockWeddingData from "@/data/mock-wedding-data.json";

export const revalidate = 3600; // Cache for 1 hour
export const dynamicParams = true; // Support dynamic on-demand rendering of new guests

// Fetch wishes using Next.js unstable_cache with tag revalidation
const getCachedApprovedWishes = unstable_cache(
  async () => {
    return await getApprovedWishes();
  },
  ["approved-wishes-key"],
  {
    tags: ["wishes"],
    revalidate: 3600,
  }
);

// Dynamic Metadata
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  
  try {
    if (process.env.BYPASS_DB === "true") {
      const guest = mockWeddingData.guests.find((g) => g.slug === slug) || mockWeddingData.guests[0];
      const settings = mockWeddingData.settings;
      const title = `Undangan Pernikahan Untuk ${guest.name} | ${settings.groom?.nickname || "Groom"} & ${settings.bride?.nickname || "Bride"}`;
      return {
        title,
        description: `Undangan Digital Pernikahan ${settings.groom?.name} & ${settings.bride?.name}`,
      };
    }

    const guest = await prisma.guest.findUnique({
      where: { slug },
    });

    const settings = await getWeddingSettings();

    const title = guest 
      ? `Undangan Pernikahan Untuk ${guest.name} | ${settings.groom?.nickname || "Groom"} & ${settings.bride?.nickname || "Bride"}`
      : `Undangan Pernikahan | ${settings.groom?.nickname || "Groom"} & ${settings.bride?.nickname || "Bride"}`;

    return {
      title,
      description: `Undangan Digital Pernikahan ${settings.groom?.name} & ${settings.bride?.name}`,
      openGraph: {
        title,
        description: `Undangan Digital Pernikahan ${settings.groom?.name} & ${settings.bride?.name}`,
        images: (settings as any).galleries?.[0]?.imageUrl ? [(settings as any).galleries[0].imageUrl] : [],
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

// SSG Static Paths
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
    console.error("Database connection failed in generateStaticParams, falling back to mock slug.", error);
    return [
      { slug: "budi-santoso" },
      { slug: "siti-rahma" },
      { slug: "john-doe" },
    ];
  }
}

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (process.env.BYPASS_DB === "true") {
    const guest = mockWeddingData.guests.find((g) => g.slug === slug) || mockWeddingData.guests[0];
    const settings = mockWeddingData.settings;
    const wishes = mockWeddingData.wishes;

    return (
      <InvitationClient
        guest={guest}
        settings={settings}
        initialWishes={wishes}
      />
    );
  }

  let guest: any = null;
  try {
    guest = await prisma.guest.findUnique({
      where: { slug },
    });
  } catch (error) {
    console.error("Failed to fetch guest from DB, using fallback mock guest:", error);
  }

  // Fallback for demo/build if guest slug isn't found in a clean database or if db is offline
  if (!guest) {
    const mockGuests = [
      { id: "mock-guest-1", name: "Budi Santoso", slug: "budi-santoso", category: "KELUARGA" },
      { id: "mock-guest-2", name: "Siti Rahma", slug: "siti-rahma", category: "TEMAN" },
      { id: "mock-guest-3", name: "John Doe", slug: "john-doe", category: "REKAN_KERJA" },
    ];
    guest = mockGuests.find((g) => g.slug === slug);
  }

  if (!guest) {
    return notFound();
  }

  const settings = await getWeddingSettings();
  const wishes = await getCachedApprovedWishes();

  return (
    <InvitationClient
      guest={guest}
      settings={settings}
      initialWishes={wishes}
    />
  );
}
