import Link from "next/link";
import { Heart } from "lucide-react";

export function InvitationFooter() {
  return (
    <footer className="w-full py-10 px-6 flex flex-col items-center gap-3 select-none">

      {/* Divider with heart */}
      <div className="flex items-center gap-3 w-full max-w-md">
        <div className="flex-1 h-px bg-foreground/8" />
        <Heart className="h-3 w-3 text-foreground/20 fill-foreground/20" />
        <div className="flex-1 h-px bg-foreground/8" />
      </div>

      {/* Credit block */}
      <div className="text-center space-y-1.5">
        <p className="text-xs text-foreground font-sans tracking-wide">
          A digital experience by{" "}
          <Link
            href="https://instagram.com/damnitstur"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-foreground hover:text-foreground/80 transition-colors"
          >
            it's Tur
          </Link>
        </p>
        <p className="text-xs text-foreground font-sans tracking-wide">
          Developer @{" "}
          <Link
            href="https://vilarian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-foreground/40 hover:text-foreground/70 transition-colors"
          >
            vilarian.com
          </Link>
        </p>
      </div>

      {/* Bottom padding for nav */}
      <div className="h-14" />

    </footer>
  );
}
