"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";
import { WishesSection } from "@/components/invitation/WishesSection";
import staticText from "@/data/static-content.json";

interface WishStandalonePageProps {
  guest: any;
  settings: any;
  initialWishes: any[];
  initialHasMore: boolean;
  initialRSVP: any | null;
  guestId: string;
}

function WishStandaloneInner({
  guest,
  settings,
  initialWishes,
  initialHasMore,
  initialRSVP,
  guestId,
}: WishStandalonePageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = searchParams.get("t");
  const isVerified = Boolean(guestId && t && guestId === t);

  const { invitation } = staticText;

  // URL balik ke undangan utama (dengan token)
  const backUrl = t
    ? `/invitation/${guest?.slug}?t=${t}`
    : `/invitation/${guest?.slug}`;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">

      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-white/8 px-4 py-3.5 flex items-center justify-between shrink-0">
        <button
          onClick={() => router.push(backUrl)}
          className="flex items-center gap-2 text-white/60 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-xs font-semibold font-sans">Kembali ke Undangan</span>
        </button>

        <div className="flex items-center gap-1.5 text-white/40">
          <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
          <span className="text-[10px] font-bold font-sans uppercase tracking-wide">Do'a Restu</span>
        </div>
      </header>

      {/* ── Nama tamu (jika ada) ── */}
      {guest?.name && (
        <div className="px-5 pt-5 pb-2 border-b border-white/5">
          <p className="text-[10px] text-white/35 font-sans uppercase tracking-widest mb-0.5">
            Halo,
          </p>
          <p className="text-sm font-bold text-white font-sans leading-snug">
            {guest.name.toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase())} 🎊
          </p>
          {isVerified && (
            <p className="text-[10px] text-white/40 font-sans mt-0.5">
              Kamu bisa menyukai dan membalas ucapan di sini
            </p>
          )}
        </div>
      )}

      {/* ── WishesSection — reuse komponen yang sama dari invitation ── */}
      <div className="flex-1">
        <WishesSection
          guest={guest}
          settings={settings}
          invitation={invitation}
          initialWishes={initialWishes}
          initialHasMore={initialHasMore}
          hasRSVP={!!initialRSVP}
          isVerified={isVerified}
          isAutoScrolling={false}
        />
      </div>

    </div>
  );
}

export function WishStandalonePage(props: WishStandalonePageProps) {
  return (
    <Suspense>
      <WishStandaloneInner {...props} />
    </Suspense>
  );
}
