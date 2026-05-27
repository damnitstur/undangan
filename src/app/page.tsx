import Link from "next/link";
import { Heart, Shield, Sparkles, UserCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-100 via-slate-50 to-indigo-100">
      
      {/* Decorative Blur Orbs */}
      <div className="absolute top-0 right-0 -z-10 h-[400px] w-[400px] rounded-full bg-purple-300/20 blur-3xl" />
      <div className="absolute bottom-10 left-10 -z-10 h-[300px] w-[300px] rounded-full bg-blue-300/20 blur-3xl" />

      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-indigo-900 text-xl tracking-tight">
          <Heart className="h-6 w-6 text-pink-500 fill-pink-500 animate-pulse" />
          <span>Vows & Hearts</span>
        </div>
        <Link 
          href="/login" 
          className="inline-flex items-center gap-2 bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-lg shadow-indigo-900/10 hover:shadow-indigo-900/20 transition-all duration-300 scale-100 hover:scale-[1.03]"
        >
          <UserCheck className="h-4 w-4" />
          <span>Admin Login</span>
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-4xl mx-auto py-12">
        <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100/50 text-indigo-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          <Sparkles className="h-3 w-3 animate-spin" style={{ animationDuration: '4s' }} />
          <span>Platform Undangan Pernikahan Digital Premium</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-bold text-slate-900 tracking-tight leading-none mb-6">
          Bagikan Kebahagiaan Anda secara <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">Elegan & Modern</span>
        </h1>
        
        <p className="text-lg text-slate-600 max-w-2xl mb-10 leading-relaxed">
          Platform pembuatan undangan digital premium dengan manajemen tamu yang mudah, konfirmasi RSVP real-time, buku tamu interaktif, galeri foto, cerita cinta, dan panel kontrol admin terlindungi.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
          <Link
            href="/invitation/budi-santoso"
            className="flex-1 inline-flex items-center justify-center bg-white hover:bg-slate-50 text-indigo-950 border border-slate-200 text-base font-semibold px-6 py-3.5 rounded-2xl shadow-md transition-all duration-300 hover:border-indigo-200"
          >
            Lihat Contoh Undangan
          </Link>
          <Link
            href="/admin"
            className="flex-1 inline-flex items-center justify-center bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-base font-semibold px-6 py-3.5 rounded-2xl shadow-lg shadow-indigo-600/20 transition-all duration-300 hover:shadow-indigo-600/30"
          >
            Ke Admin Dashboard
          </Link>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-20">
          <div className="p-6 bg-white/70 backdrop-blur-md rounded-2xl border border-slate-100 text-left shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Incremental Static Generation</h3>
            <p className="text-sm text-slate-500">Undangan dimuat instan bagi tamu undangan menggunakan dynamic caching & SSG.</p>
          </div>
          
          <div className="p-6 bg-white/70 backdrop-blur-md rounded-2xl border border-slate-100 text-left shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Heart className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Konfirmasi RSVP & Wishes</h3>
            <p className="text-sm text-slate-500">Konfirmasi kehadiran real-time dan buku ucapan tamu terintegrasi langsung.</p>
          </div>

          <div className="p-6 bg-white/70 backdrop-blur-md rounded-2xl border border-slate-100 text-left shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Protected Admin Control</h3>
            <p className="text-sm text-slate-500">Kelola 14+ modul pengaturan pernikahan Anda secara aman dengan hak akses admin.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-6 text-center text-xs text-slate-400 border-t border-indigo-100/50">
        &copy; {new Date().getFullYear()} Vows & Hearts. All rights reserved. Created with Next.js, Prisma, & Tailwind v4.
      </footer>
    </div>
  );
}
