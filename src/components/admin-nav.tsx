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
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarSeparator,
  useSidebar,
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
  User,
  Settings2,
  Layers,
} from "lucide-react";
import { SignOutButton } from "@/components/signout-button";

interface AdminNavProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

const dataMenuItems = [
  { href: "/admin/settings", label: "Mempelai (Groom & Bride)", icon: Heart },
  { href: "/admin/schedule", label: "Informasi Acara & Lokasi", icon: Calendar },
  { href: "/admin/timeline", label: "Cerita Kita (Story)", icon: Clock },
  { href: "/admin/gallery", label: "Galeri Foto", icon: ImageIcon },
  { href: "/admin/backgrounds", label: "Background Section", icon: Layers },
  { href: "/admin/music", label: "Musik Latar", icon: Music },
  { href: "/admin/gift", label: "Kado Pernikahan", icon: Gift },
];

const toolMenuItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/guests", label: "Daftar Tamu Undangan", icon: Users },
  { href: "/admin/rsvp", label: "Konfirmasi RSVP", icon: User },
  { href: "/admin/wishes", label: "Moderasi Ucapan", icon: BookOpen },
  { href: "/admin/analytics", label: "Analisis Kunjungan", icon: BarChart3 },
  { href: "/admin/logs", label: "Log Audit Keamanan", icon: History },
];

export function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const firstLetter = user?.name ? user.name[0] : "A";

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const handleLinkClick = () => setOpenMobile(false);

  const MenuGroup = ({
    items,
    label,
  }: {
    items: typeof dataMenuItems;
    label: string;
  }) => (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[10px] uppercase tracking-widest  px-3 mb-1">
        {label}
      </SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={active}
                tooltip={item.label}
                className={`rounded-xl transition-all duration-200 h-10 ${active
                  ? "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary font-semibold"
                  : "text-slate-400 hover:/40 hover:"
                  }`}
              >
                <Link href={item.href} onClick={handleLinkClick}>
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : ""}`} />
                  <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );

  return (
    <Sidebar className="border-r">
      <SidebarHeader className="border-b">
        <div className="p-4 flex items-center gap-3 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:justify-center">
          <div className="h-9 w-9 rounded-full border flex items-center justify-center text-primary font-bold uppercase text-sm shrink-0">
            {firstLetter}
          </div>
          <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
            <span className="font-semibold  block text-xs truncate leading-tight">{user?.name || "Admin"}</span>
            <span className="text-[10px]  block truncate">{user?.email}</span>
          </div>
        </div>
      </SidebarHeader>


      {/* Menu Content */}
      <SidebarContent className="py-3 px-2 space-y-1">
        <MenuGroup items={dataMenuItems} label="Isi Data Undangan" />
        <SidebarSeparator className="/60 mx-2" />
        <MenuGroup items={toolMenuItems} label="Manajemen & Tools" />
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t  p-4">
        <div className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
          <SignOutButton />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
