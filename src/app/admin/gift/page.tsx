"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { getGifts, saveGift, deleteGift } from "@/lib/actions/gifts";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Gift, Trash, Loader2, Save, QrCode } from "lucide-react";

export default function GiftAdminPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    bankName: "",
    accountNumber: "",
    accountHolder: "",
    qrCodeUrl: "",
    type: "BANK" as any,
  });

  const { data: gifts = [], isLoading } = useQuery({
    queryKey: ["admin-gifts"],
    queryFn: getGifts,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) => saveGift(selectedId, data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Rekening kado berhasil disimpan!");
        setForm({ bankName: "", accountNumber: "", accountHolder: "", qrCodeUrl: "", type: "BANK" });
        setSelectedId(null);
        queryClient.invalidateQueries({ queryKey: ["admin-gifts"] });
      } else {
        toast.error("Gagal menyimpan rekening");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteGift,
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Rekening berhasil dihapus!");
        queryClient.invalidateQueries({ queryKey: ["admin-gifts"] });
      } else {
        toast.error("Gagal menghapus rekening");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const isPending = saveMutation.isPending || deleteMutation.isPending;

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
          <Gift className="h-5 w-5 text-primary" />
          <span>Kado Pernikahan (Wedding Gift)</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Kelola nomor rekening bank, e-wallet, atau QRIS untuk penerimaan kado amplop digital</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Card */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="border-b">
            <CardTitle className="text-sm">{selectedId ? "Edit Rekening" : "Tambah Rekening Baru"}</CardTitle>
            <CardDescription>Masukkan detail rekening/e-wallet untuk amplop digital</CardDescription>
          </CardHeader>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Tipe Rekening</label>
                <Select value={form.type} onValueChange={(val) => setForm({ ...form, type: val })}>
                  <SelectTrigger className='w-full'><SelectValue placeholder="Pilih tipe" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BANK">Bank Transfer</SelectItem>
                    <SelectItem value="EWALLET">E-Wallet (OVO/DANA/Gopay)</SelectItem>
                    <SelectItem value="QRIS">QRIS / Barcode</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Nama Bank / E-Wallet</label>
                <Input value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} placeholder="e.g. BCA / Bank Mandiri" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Nomor Rekening / HP</label>
                <Input value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} placeholder="e.g. 1234567890" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Nama Pemilik Rekening</label>
                <Input value={form.accountHolder} onChange={(e) => setForm({ ...form, accountHolder: e.target.value })} placeholder="e.g. Rian Hidayat" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">URL Gambar QRIS / Barcode (Opsional)</label>
                <Input value={form.qrCodeUrl} onChange={(e) => setForm({ ...form, qrCodeUrl: e.target.value })} placeholder="https://example.com/qris.jpg" />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending} className="flex-1">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  <span>{selectedId ? "Update" : "Simpan"} Rekening</span>
                </Button>
                {selectedId && (
                  <Button type="button" variant="ghost" onClick={() => { setSelectedId(null); setForm({ bankName: "", accountNumber: "", accountHolder: "", qrCodeUrl: "", type: "BANK" }); }}>Batal</Button>
                )}
              </div>
            </CardContent>
          </form>
        </Card>

        {/* List Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Rekening Kado Terdaftar ({gifts.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {gifts.length > 0 ? (
              gifts.map((gift: any) => (
                <div key={gift.id} className="p-4 border border-border rounded-xl bg-muted/30 flex justify-between items-start gap-4 hover:bg-muted/50 transition-colors">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{gift.bankName}</span>
                      <Badge variant="secondary" className="text-[9px]">{gift.type}</Badge>
                    </div>
                    <p className="text-sm font-semibold font-mono text-primary select-all">{gift.accountNumber}</p>
                    <p className="text-xs text-muted-foreground font-medium">a.n. {gift.accountHolder}</p>
                    {gift.qrCodeUrl && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium mt-2">
                        <QrCode className="h-4 w-4 shrink-0" />
                        <span>Barcode Gambar QRIS tersemat</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => { setSelectedId(gift.id); setForm({ bankName: gift.bankName, accountNumber: gift.accountNumber, accountHolder: gift.accountHolder, qrCodeUrl: gift.qrCodeUrl || "", type: gift.type }); }}>Edit</Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { if (confirm("Hapus rekening kado ini?")) deleteMutation.mutate(gift.id); }}>
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada rekening kado terdaftar.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
