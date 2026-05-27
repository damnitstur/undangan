"use client";

import { useEffect, useState, useTransition } from "react";
import { getGifts, saveGift, deleteGift } from "@/lib/actions/gifts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Gift, Plus, Trash, Loader2, Save, QrCode } from "lucide-react";

export default function GiftAdminPage() {
  const [isPending, startTransition] = useTransition();
  const [gifts, setGifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    bankName: "",
    accountNumber: "",
    accountHolder: "",
    qrCodeUrl: "",
    type: "BANK" as any,
  });

  const loadData = async () => {
    setLoading(true);
    const res = await getGifts();
    setGifts(res);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveGift(selectedId, form);
      if (res.success) {
        toast.success("Rekening kado berhasil disimpan!");
        setForm({ bankName: "", accountNumber: "", accountHolder: "", qrCodeUrl: "", type: "BANK" });
        setSelectedId(null);
        await loadData();
      } else {
        toast.error("Gagal menyimpan rekening");
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus rekening kado ini?")) return;
    startTransition(async () => {
      const res = await deleteGift(id);
      if (res.success) {
        toast.success("Rekening berhasil dihapus!");
        await loadData();
      } else {
        toast.error("Gagal menghapus rekening");
      }
    });
  };

  if (loading && gifts.length === 0) {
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
          <Gift className="h-5 w-5 text-indigo-600" />
          <span>Kado Pernikahan (Wedding Gift)</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Kelola nomor rekening bank, e-wallet, atau tautan gambar QRIS untuk penerimaan kado amplop digital</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Card */}
        <Card className="lg:col-span-1 border-slate-200/80 shadow-sm h-fit">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-slate-800 text-sm">
              {selectedId ? "Edit Rekening" : "Tambah Rekening Baru"}
            </CardTitle>
            <CardDescription>Masukkan detail rekening/e-wallet untuk amplop digital</CardDescription>
          </CardHeader>
          <form onSubmit={handleSave}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Tipe Rekening</label>
                <Select
                  value={form.type}
                  onValueChange={(val) => setForm({ ...form, type: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tipe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BANK">Bank Transfer</SelectItem>
                    <SelectItem value="EWALLET">E-Wallet (OVO/DANA/Gopay)</SelectItem>
                    <SelectItem value="QRIS">QRIS / Barcode</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Bank / E-Wallet</label>
                <Input
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                  placeholder="e.g. BCA / Bank Mandiri"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nomor Rekening / HP</label>
                <Input
                  value={form.accountNumber}
                  onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                  placeholder="e.g. 1234567890"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Pemilik Rekening</label>
                <Input
                  value={form.accountHolder}
                  onChange={(e) => setForm({ ...form, accountHolder: e.target.value })}
                  placeholder="e.g. Rian Hidayat"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">URL Gambar QRIS / Barcode (Opsional)</label>
                <Input
                  value={form.qrCodeUrl}
                  onChange={(e) => setForm({ ...form, qrCodeUrl: e.target.value })}
                  placeholder="https://example.com/qris.jpg"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending} className="flex-1 bg-indigo-900 text-white">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  <span>{selectedId ? "Update" : "Simpan"} Rekening</span>
                </Button>
                {selectedId && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setSelectedId(null);
                      setForm({ bankName: "", accountNumber: "", accountHolder: "", qrCodeUrl: "", type: "BANK" });
                    }}
                  >
                    Batal
                  </Button>
                )}
              </div>
            </CardContent>
          </form>
        </Card>

        {/* List Card */}
        <Card className="lg:col-span-2 border-slate-200/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-slate-800 text-base">Rekening Kado Terdaftar ({gifts.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {gifts.length > 0 ? (
              gifts.map((gift) => (
                <div
                  key={gift.id}
                  className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex justify-between items-start gap-4 hover:border-slate-200 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-850 block">{gift.bankName}</span>
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full">
                        {gift.type}
                      </span>
                    </div>
                    <p className="text-sm font-semibold font-mono text-indigo-700 select-all">{gift.accountNumber}</p>
                    <p className="text-xs text-slate-500 font-medium">a.n. {gift.accountHolder}</p>
                    {gift.qrCodeUrl && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mt-2">
                        <QrCode className="h-4 w-4 shrink-0 text-slate-500" />
                        <span>Barcode Gambar QRIS tersemat</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedId(gift.id);
                        setForm({
                          bankName: gift.bankName,
                          accountNumber: gift.accountNumber,
                          accountHolder: gift.accountHolder,
                          qrCodeUrl: gift.qrCodeUrl || "",
                          type: gift.type,
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                      onClick={() => handleDelete(gift.id)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">Belum ada rekening kado terdaftar.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
