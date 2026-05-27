import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminNav } from "@/components/admin-nav";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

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

  return (
    <TooltipProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-muted">
          {/* Responsive Navigation Side/Header */}
          <AdminNav user={session.user || {}} />

          {/* Main Content Area */}
          <SidebarInset className="flex-1 flex flex-col min-w-0 min-h-screen">
            {/* Header */}
            <header className="flex h-16 border-b border-slate-200/50 bg-white items-center justify-between px-4 sm:px-6 md:px-8 shadow-sm shrink-0">
              <div className="flex items-center gap-3">
                <SidebarTrigger className="text-slate-500 hover:bg-slate-100 rounded-xl" />
                <h2 className="text-sm font-semibold text-slate-800">Wedding Invitation Panel</h2>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="hidden sm:inline">Status:</span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-medium border border-emerald-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Sistem Aktif
                </span>
              </div>
            </header>

            {/* Content Body */}
            <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
              {children}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}
