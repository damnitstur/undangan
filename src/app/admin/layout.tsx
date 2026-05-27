import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Image as ImageIcon, 
  Music, 
  BookOpen, 
  Gift, 
  BarChart3, 
  History, 
  Heart,
  Settings,
  Clock,
  LogOut,
  User
} from "lucide-react";
import { SignOutButton } from "@/components/signout-button";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?callbackUrl=/admin");
  }

  const menuItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/settings", label: "Mempelai (Groom & Bride)", icon: Heart },
    { href: "/admin/schedule", label: "Informasi Acara & Lokasi", icon: Calendar },
    { href: "/admin/timeline", label: "Cerita Kita (Story)", icon: Clock },
    { href: "/admin/gallery", label: "Galeri Foto", icon: ImageIcon },
    { href: "/admin/music", label: "Musik Latar", icon: Music },
    { href: "/admin/guests", label: "Daftar Tamu Undangan", icon: Users },
    { href: "/admin/rsvp", label: "Konfirmasi RSVP", icon: User },
    { href: "/admin/wishes", label: "Moderasi Ucapan", icon: BookOpen },
    { href: "/admin/gift", label: "Kado Pernikahan", icon: Gift },
    { href: "/admin/analytics", label: "Analisis Kunjungan", icon: BarChart3 },
    { href: "/admin/logs", label: "Log Audit Keamanan", icon: History },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100/60">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-xl">
        <div className="flex flex-col">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-800 flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-violet-600 flex items-center justify-center">
              <Heart className="h-5 w-5 text-white fill-white animate-pulse" />
            </div>
            <div>
              <span className="font-bold text-white tracking-wide block text-sm">Vows Admin</span>
              <span className="text-xs text-slate-500">Digital Wedding Panel</span>
            </div>
          </div>

          {/* User Profile Info */}
          <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-violet-400 font-bold uppercase text-sm border border-slate-700/50">
              {session.user?.name ? session.user.name[0] : "A"}
            </div>
            <div className="overflow-hidden">
              <span className="font-medium text-white block text-sm truncate">{session.user?.name || "Admin"}</span>
              <span className="text-xs text-slate-500 block truncate">{session.user?.email}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-210px)]">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all duration-150 group"
                >
                  <Icon className="h-4 w-4 shrink-0 group-hover:scale-110 group-hover:text-violet-400 transition-transform" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer / Log out */}
        <div className="p-4 border-t border-slate-800 flex flex-col gap-2">
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-200/80 bg-white flex items-center justify-between px-8 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-800">Wedding Invitation Panel</h1>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>Status:</span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-medium border border-emerald-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              Sistem Aktif
            </span>
          </div>
        </header>
        
        <div className="flex-1 p-8 overflow-y-auto max-h-[calc(100vh-64px)]">
          {children}
        </div>
      </main>
    </div>
  );
}
