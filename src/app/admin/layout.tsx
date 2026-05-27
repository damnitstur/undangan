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
        <div className="flex min-h-screen w-full bg-muted/40">
          <AdminNav user={session.user || {}} />

          <SidebarInset className="flex-1 flex flex-col min-w-0 min-h-screen">
            {/* Header */}
            <header className="flex h-16 border-b border-border bg-background items-center justify-between px-4 sm:px-6 md:px-8 shadow-sm shrink-0">
              <div className="flex items-center gap-3">
                <SidebarTrigger className="text-muted-foreground hover:bg-muted rounded-lg" />
                <h2 className="text-sm font-semibold text-foreground">Wedding Invitation Panel</h2>
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="hidden sm:inline">Status:</span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 text-green-700 font-medium border border-green-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-ping" />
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
