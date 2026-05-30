import Link from "next/link";
import { Heart, Shield, Sparkles, UserCheck } from "lucide-react";
import staticText from "@/data/static-content.json";

export default function HomePage() {
  const { home } = staticText;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05060a] text-white">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.08)_1px,transparent_1px)] bg-[size:42px_42px]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,255,255,0.18),transparent_34%),radial-gradient(circle_at_70%_20%,rgba(255,0,180,0.18),transparent_28%)]" />

      <section className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <h1 className="glitch font-mono text-5xl font-black uppercase tracking-[-0.08em] text-white sm:text-7xl md:text-8xl">
            damn it&apos;s tur project
          </h1>
          <div className="mx-auto mt-6 h-px w-64 bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
        </div>
      </section>
    </main>
  );
}
