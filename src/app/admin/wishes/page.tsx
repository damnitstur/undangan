"use client";

import { useEffect, useState, useTransition } from "react";
import { getWishes, moderateWish, deleteWish } from "@/lib/actions/wishes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, BookOpen, Check, X, Trash2, ShieldAlert } from "lucide-react";

export default function WishesPage() {
  const [isPending, startTransition] = useTransition();
  const [wishes, setWishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("PENDING");

  const loadData = async () => {
    setLoading(true);
    const res = await getWishes();
    setWishes(res);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleModerate = async (id: string, status: "APPROVED" | "REJECTED") => {
    startTransition(async () => {
      const res = await moderateWish(id, status);
      if (res.success) {
        toast.success(`Ucapan berhasil ${status === "APPROVED" ? "disetujui" : "ditolak"}!`);
        await loadData();
      } else {
        toast.error("Gagal memoderasi ucapan");
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus ucapan ini secara permanen?")) return;
    startTransition(async () => {
      const res = await deleteWish(id);
      if (res.success) {
        toast.success("Ucapan berhasil dihapus!");
        await loadData();
      } else {
        toast.error("Gagal menghapus ucapan");
      }
    });
  };

  const pendingWishes = wishes.filter((w) => w.status === "PENDING");
  const approvedWishes = wishes.filter((w) => w.status === "APPROVED");
  const rejectedWishes = wishes.filter((w) => w.status === "REJECTED");

  if (loading && wishes.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-650" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-indigo-600" />
          <span>Moderasi Buku Ucapan & Doa Restu</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Saring ucapan pesan tamu undangan yang masuk demi menjaga kesopanan di halaman publik</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 max-w-lg bg-slate-200/50 p-1 rounded-xl">
          <TabsTrigger value="PENDING" className="rounded-lg py-2 relative">
            <span>Pending</span>
            {pendingWishes.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                {pendingWishes.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="APPROVED" className="rounded-lg py-2">
            Disetujui ({approvedWishes.length})
          </TabsTrigger>
          <TabsTrigger value="REJECTED" className="rounded-lg py-2">
            Ditolak ({rejectedWishes.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab contents wrapper */}
        {["PENDING", "APPROVED", "REJECTED"].map((tabStatus) => {
          const list = 
            tabStatus === "PENDING" 
              ? pendingWishes 
              : tabStatus === "APPROVED" 
              ? approvedWishes 
              : rejectedWishes;

          return (
            <TabsContent key={tabStatus} value={tabStatus} className="mt-6 space-y-4">
              {list.length > 0 ? (
                list.map((wish) => (
                  <Card key={wish.id} className="border-slate-200/80 shadow-sm hover:border-slate-350 transition-colors">
                    <CardContent className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800 text-sm">{wish.name}</span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(wish.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-slate-650 italic leading-relaxed">"{wish.message}"</p>
                      </div>

                      <div className="flex gap-2 shrink-0 self-end sm:self-center">
                        {tabStatus !== "APPROVED" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-emerald-650 hover:text-emerald-700 hover:bg-emerald-50 border border-emerald-100/50 rounded-lg h-9 px-3 text-xs font-semibold"
                            onClick={() => handleModerate(wish.id, "APPROVED")}
                            disabled={isPending}
                          >
                            <Check className="mr-1 h-3.5 w-3.5" />
                            <span>Setujui</span>
                          </Button>
                        )}
                        {tabStatus !== "REJECTED" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 border border-amber-100/50 rounded-lg h-9 px-3 text-xs font-semibold"
                            onClick={() => handleModerate(wish.id, "REJECTED")}
                            disabled={isPending}
                          >
                            <X className="mr-1 h-3.5 w-3.5" />
                            <span>Tolak</span>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg h-9 px-3 text-xs font-semibold"
                          onClick={() => handleDelete(wish.id)}
                          disabled={isPending}
                        >
                          <Trash2 className="mr-1 h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-3xl">
                  <ShieldAlert className="h-8 w-8 text-slate-400 mx-auto mb-3" />
                  <p className="text-sm text-slate-500 font-medium">Tidak ada ucapan dalam folder status ini.</p>
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
