"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem 
} from "@/components/ui/sidebar";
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
  Clock,
  User
} from "lucide-react";
import { SignOutButton } from "@/components/signout-button";

interface AdminNavProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname();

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

  const firstLetter = user?.name ? user.name[0] : "A";

  return (
    <Sidebar className="border-r border-slate-200/50 bg-slate-950 text-slate-300">
      {/* Sidebar Header */}
      <SidebarHeader className="border-b border-slate-900 p-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/30 shrink-0">
            <Heart className="h-5 w-5 text-white fill-white animate-pulse" />
          </div>
          <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
            <span className="font-bold text-white tracking-wide block text-sm">Vows Admin</span>
            <span className="text-[10px] text-slate-500 block leading-tight">Digital Wedding Panel</span>
          </div>
        </div>
      </SidebarHeader>

      {/* Sidebar User Profile */}
      <div className="p-4 border-b border-slate-900 flex items-center gap-3 bg-slate-950/20 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:justify-center">
        <div className="h-9 w-9 rounded-full bg-slate-800 border border-slate-700/50 flex items-center justify-center text-violet-400 font-bold uppercase text-sm shrink-0">
          {firstLetter}
        </div>
        <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
          <span className="font-semibold text-white block text-xs truncate leading-tight">{user?.name || "Admin"}</span>
          <span className="text-[10px] text-slate-500 block truncate">{user?.email}</span>
        </div>
      </div>

      {/* Sidebar Content (Menu) */}
      <SidebarContent className="p-2 bg-slate-950/10">
        <SidebarMenu>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton 
                  asChild 
                  isActive={isActive} 
                  tooltip={item.label}
                  className={`rounded-xl transition-all duration-200 h-10 ${
                    isActive 
                      ? "bg-violet-600/10 text-violet-400 hover:bg-violet-600/10 hover:text-violet-400 font-semibold" 
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
                  }`}
                >
                  <Link href={item.href}>
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-violet-400" : "group-hover:scale-105"}`} />
                    <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      {/* Sidebar Footer */}
      <SidebarFooter className="border-t border-slate-900 p-4">
        <div className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
          <SignOutButton />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
