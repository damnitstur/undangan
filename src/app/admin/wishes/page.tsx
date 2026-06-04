"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { getWishes, moderateWish, deleteWish } from "@/lib/actions/wishes";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, BookOpen, Check, X, Trash2, ShieldAlert } from "lucide-react";

export default function WishesPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("PENDING");

  const { data: wishes = [], isLoading } = useQuery({
    queryKey: ["admin-wishes"],
    queryFn: getWishes,
  });

  const moderateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "APPROVED" | "REJECTED" }) =>
      moderateWish(id, status),
    onSuccess: (res, { status }) => {
      if (res.success) {
        toast.success(`Ucapan berhasil ${status === "APPROVED" ? "disetujui" : "ditolak"}!`);
        queryClient.invalidateQueries({ queryKey: ["admin-wishes"] });
      } else {
        toast.error("Gagal memoderasi ucapan");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWish,
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Ucapan berhasil dihapus!");
        queryClient.invalidateQueries({ queryKey: ["admin-wishes"] });
      } else {
        toast.error("Gagal menghapus ucapan");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const pendingWishes = wishes.filter((w: any) => w.status === "PENDING");
  const approvedWishes = wishes.filter((w: any) => w.status === "APPROVED");
  const rejectedWishes = wishes.filter((w: any) => w.status === "REJECTED");

  const isPending = moderateMutation.isPending || deleteMutation.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <span>Moderasi Buku Ucapan & Doa Restu</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Saring ucapan pesan tamu undangan yang masuk demi menjaga kesopanan di halaman publik</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 max-w-lg">
          <TabsTrigger value="PENDING" className="relative">
            <span>Pending</span>
            {pendingWishes.length > 0 && (
              <Badge className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-[9px]">
                {pendingWishes.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="APPROVED">Disetujui ({approvedWishes.length})</TabsTrigger>
          <TabsTrigger value="REJECTED">Ditolak ({rejectedWishes.length})</TabsTrigger>
        </TabsList>

        {(["PENDING", "APPROVED", "REJECTED"] as const).map((tabStatus) => {
          const list = tabStatus === "PENDING" ? pendingWishes : tabStatus === "APPROVED" ? approvedWishes : rejectedWishes;
          return (
            <TabsContent key={tabStatus} value={tabStatus} className="mt-6 space-y-3">
              {list.length > 0 ? (
                list.map((wish: any) => (
                  <Card key={wish.id} className="hover:bg-muted/20 transition-colors">
                    <CardContent className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground text-sm">{wish.name}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(wish.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground italic leading-relaxed">"{wish.message}"</p>
                      </div>
                      <div className="flex gap-2 shrink-0 self-end sm:self-center">
                        {tabStatus !== "APPROVED" && (
                          <Button variant="outline" size="sm" className="text-green-700 border-green-200 hover:bg-green-50 hover:text-green-800 h-9 px-3 text-xs font-semibold" onClick={() => moderateMutation.mutate({ id: wish.id, status: "APPROVED" })} disabled={isPending}>
                            <Check className="mr-1 h-3.5 w-3.5" /><span>Setujui</span>
                          </Button>
                        )}
                        {tabStatus !== "REJECTED" && (
                          <Button variant="outline" size="sm" className="text-amber-600 border-amber-200 hover:bg-amber-50 hover:text-amber-700 h-9 px-3 text-xs font-semibold" onClick={() => moderateMutation.mutate({ id: wish.id, status: "REJECTED" })} disabled={isPending}>
                            <X className="mr-1 h-3.5 w-3.5" /><span>Tolak</span>
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 h-9 px-3 text-xs font-semibold" onClick={() => { if (confirm("Hapus ucapan ini secara permanen?")) deleteMutation.mutate(wish.id); }} disabled={isPending}>
                          <Trash2 className="mr-1 h-3.5 w-3.5" /><span>Hapus</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 bg-muted/30 border border-dashed border-border rounded-xl">
                  <ShieldAlert className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground font-medium">Tidak ada ucapan dalam folder status ini.</p>
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
