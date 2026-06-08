/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { getGuests, createGuest, updateGuest, deleteGuest, markWhatsappSent } from "@/lib/actions/guests";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Trash, Loader2, Save, Copy, Send, Search, CheckCircle, XCircle, HelpCircle, Info, ShieldAlert, Clock } from "lucide-react";
import { copyToClipboard } from "@/lib/utils";

export default function GuestsPage() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [filterWaSent, setFilterWaSent] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    whatsappNumber: "",
    category: "TEMAN" as any,
  });

  const { data: guests = [], isLoading } = useQuery({
    queryKey: ["admin-guests"],
    queryFn: getGuests,
  });

  const filteredGuests = guests.filter((g: any) => {
    const matchSearch =
      !searchTerm ||
      g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.slug.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = filterCategory === "ALL" || g.category === filterCategory;
    const matchWaSent =
      filterWaSent === "ALL" ||
      (filterWaSent === "SENT" && !!g.whatsappSentAt) ||
      (filterWaSent === "NOT_SENT" && !g.whatsappSentAt);
    return matchSearch && matchCategory && matchWaSent;
  });

  const totalSent = (guests as any[]).filter((g) => !!g.whatsappSentAt).length;
  const totalNotSent = (guests as any[]).filter((g) => !g.whatsappSentAt).length;

  const saveMutation = useMutation({
    mutationFn: (data: any) =>
      selectedId ? updateGuest(selectedId, data) : createGuest(data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success(selectedId ? "Data tamu berhasil diperbarui!" : "Tamu berhasil didaftarkan!");
        setForm({ name: "", slug: "", whatsappNumber: "", category: "TEMAN" });
        setSelectedId(null);
        queryClient.invalidateQueries({ queryKey: ["admin-guests"] });
      } else {
        const err = res.error as any;
        toast.error(err?.slug?._errors?.[0] || "Gagal menyimpan data tamu");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteGuest,
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Tamu berhasil dihapus!");
        queryClient.invalidateQueries({ queryKey: ["admin-guests"] });
      } else {
        toast.error("Gagal menghapus tamu");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slug = name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
    setForm({ ...form, name, slug });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(form);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const getInvitationLink = (slug: string, guestId: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    return `${origin}/invitation/${slug}?t=${guestId}`;
  };

  const handleCopyLink = (slug: string, guestId: string) => {
    const success = copyToClipboard(getInvitationLink(slug, guestId));
    if (success) {
      toast.success("Tautan undangan disalin ke clipboard!");
    } else {
      toast.error("Gagal menyalin tautan");
    }
  };

  const handleShareWhatsApp = async (guest: any) => {
    if (!guest.whatsappNumber) { toast.error("Nomor Whatsapp tamu belum diisi!"); return; }
    const link = getInvitationLink(guest.slug, guest.id);
    const message = `Yth. Bapak/Ibu/Saudara/i\n` +
      `*${guest.name}*\n` +
      `Di Tempat\n\n` +
      `_"Assalamualaikum warahmatullahi wabarakatuh"_.\n\n` +
      `Tanpa mengurangi rasa hormat, dengan segala kerendahan hati dan dengan ungkapan syukur atas karunia Tuhan Yang Maha Esa, izinkan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara Resepsi Pernikahan Kami.\n\n` +
      `*The Wedding of Rizki & Ara*\n\n` +
      `Silahkan kunjungi tautan undangan digital kami : *${link}*\n\n\n` +
      `Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan untuk hadir dan memberikan doa restu.\n\n` +
      `Wassalamualaikum Wr. Wb,\n\n` +
      `Hormat Kami,\n` +
      `*Rizki Tarwiansyah & Nur Zahro*`;
    window.open(`https://wa.me/${guest.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`, "_blank");
    // Mark as sent in DB
    await markWhatsappSent(guest.id);
    queryClient.invalidateQueries({ queryKey: ["admin-guests"] });
  };

  // A guest is "protected" if they have visited the link OR have submitted RSVP.
  // Deleting them would break their personalized link and erase RSVP data.
  const isGuestProtected = (guest: any): boolean => {
    return (guest._count?.visitLogs ?? 0) > 0 || !!guest.rsvp;
  };

  const isPending = saveMutation.isPending || deleteMutation.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">

        {/* ── Info banner ─────────────────────────────────────────────────── */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30 px-4 py-3.5 text-sm text-amber-800 dark:text-amber-300">
          <Info className="h-4 w-4 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold">Jangan hapus tamu setelah undangan dikirim</p>
            <p className="text-xs opacity-80">
              Data tamu <strong>harus tetap ada</strong> agar tautan undangan personalisasi tetap berfungsi dan RSVP dapat tercatat.
              Gunakan tombol <strong>kirim WhatsApp</strong> untuk mengirim ulang, bukan hapus tamu.
              Tamu yang sudah mengunjungi tautan atau mengisi RSVP tidak dapat dihapus.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Card */}
          <Card className="lg:col-span-1 h-fit">
            <CardHeader className="border-b">
              <CardTitle className="text-sm">{selectedId ? "Edit Tamu" : "Daftarkan Tamu Baru"}</CardTitle>
              <CardDescription>Buat tautan personalisasi unik per tamu</CardDescription>
            </CardHeader>
            <form onSubmit={handleSave}>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Nama Tamu</label>
                  <Input value={form.name} onChange={handleNameChange} placeholder="e.g. Budi Santoso" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Slug Tautan Unik</label>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                    placeholder="e.g. budi-santoso"
                    required
                  />
                  <span className="text-[10px] text-muted-foreground block">Digunakan pada URL: /invitation/[slug]</span>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Kategori Tamu</label>
                  <Select value={form.category} onValueChange={(val) => setForm({ ...form, category: val })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Pilih Kategori" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TEMAN">Teman</SelectItem>
                      <SelectItem value="KELUARGA">Keluarga</SelectItem>
                      <SelectItem value="REKAN_KERJA">Rekan Kerja</SelectItem>
                      <SelectItem value="VIP">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Nomor WhatsApp (Kode Negara)</label>
                  <Input
                    value={form.whatsappNumber}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                    placeholder="e.g. 628123456789"
                  />
                  <span className="text-[10px] text-muted-foreground block">Format diawali kode negara tanpa tanda tambah, e.g. 628...</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="submit" disabled={isPending} className="flex-1">
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    <span>{selectedId ? "Update" : "Simpan"} Tamu</span>
                  </Button>
                  {selectedId && (
                    <Button type="button" variant="ghost" onClick={() => { setSelectedId(null); setForm({ name: "", slug: "", whatsappNumber: "", category: "TEMAN" }); }}>
                      Batal
                    </Button>
                  )}
                </div>
              </CardContent>
            </form>
          </Card>

          {/* List Card */}
          <Card className="lg:col-span-2">
            <CardHeader className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="text-base">Daftar Tamu ({filteredGuests.length})</CardTitle>
                <div className="flex gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-50 text-green-700 border border-green-200 font-medium">
                    <Send className="h-3 w-3" /> {totalSent} terkirim
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                    <Clock className="h-3 w-3" /> {totalNotSent} belum
                  </span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <InputGroup className="relative flex-1">
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Cari nama atau slug tamu..." />
                </InputGroup>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-[140px]"><SelectValue placeholder="Semua Kategori" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Kategori</SelectItem>
                    <SelectItem value="TEMAN">Teman</SelectItem>
                    <SelectItem value="KELUARGA">Keluarga</SelectItem>
                    <SelectItem value="REKAN_KERJA">Rekan Kerja</SelectItem>
                    <SelectItem value="VIP">VIP</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterWaSent} onValueChange={setFilterWaSent}>
                  <SelectTrigger className="w-[145px]"><SelectValue placeholder="Status WA" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Status</SelectItem>
                    <SelectItem value="NOT_SENT">Belum Dikirim</SelectItem>
                    <SelectItem value="SENT">Sudah Dikirim</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {filteredGuests.length > 0 ? (
                filteredGuests.map((guest: any) => {
                  const protected_ = isGuestProtected(guest);
                  const visits = guest._count?.visitLogs ?? 0;
                  return (
                    <div key={guest.id} className="p-4 border border-border rounded-xl bg-muted/30 flex flex-col md:flex-row md:justify-between md:items-center gap-4 hover:bg-muted/50 transition-colors">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-foreground text-sm">{guest.name}</span>
                          <Badge variant="secondary" className="text-[10px]">{guest.category}</Badge>
                          {guest.rsvp ? (
                            guest.rsvp.status === "HADIR" ? (
                              <Badge variant="outline" className="text-[10px] text-green-700 border-green-200 bg-green-50">
                                <CheckCircle className="h-3 w-3 mr-1" />Hadir ({guest.rsvp.guestsCount})
                              </Badge>
                            ) : guest.rsvp.status === "TIDAK_HADIR" ? (
                              <Badge variant="outline" className="text-[10px] text-destructive border-destructive/20 bg-destructive/5">
                                <XCircle className="h-3 w-3 mr-1" />Tidak Hadir
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px] text-amber-700 border-amber-200 bg-amber-50">
                                <HelpCircle className="h-3 w-3 mr-1" />Pending RSVP
                              </Badge>
                            )
                          ) : (
                            <Badge variant="outline" className="text-[10px] text-muted-foreground">
                              <HelpCircle className="h-3 w-3 mr-1" />Belum Respon
                            </Badge>
                          )}
                          {guest.whatsappSentAt ? (
                            <Badge variant="outline" className="text-[10px] text-green-700 border-green-200 bg-green-50">
                              <Send className="h-2.5 w-2.5 mr-1" />
                              WA {new Date(guest.whatsappSentAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                            </Badge>
                          ) : guest.whatsappNumber ? (
                            <Badge variant="outline" className="text-[10px] text-amber-700 border-amber-200 bg-amber-50">
                              <Clock className="h-2.5 w-2.5 mr-1" />Belum Dikirim
                            </Badge>
                          ) : null}
                          {visits > 0 && (
                            <Badge variant="outline" className="text-[10px] text-blue-700 border-blue-200 bg-blue-50">
                              {visits}× dibuka
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs font-mono text-muted-foreground select-all truncate max-w-sm">{getInvitationLink(guest.slug, guest.id)}</p>
                      </div>
                      <div className="flex gap-2 shrink-0 self-end md:self-center">
                        <Button variant="ghost" size="sm" onClick={() => handleCopyLink(guest.slug, guest.id)}><Copy className="h-3.5 w-3.5" /></Button>
                        {guest.whatsappNumber && (
                          <Button variant="ghost" size="sm" onClick={() => handleShareWhatsApp(guest)}><Send className="h-3.5 w-3.5" /></Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedId(guest.id); setForm({ name: guest.name, slug: guest.slug, whatsappNumber: guest.whatsappNumber || "", category: guest.category }); }}>Edit</Button>

                        {/* Delete button — disabled if guest is protected */}
                        {protected_ ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="inline-flex">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-muted-foreground/40 cursor-not-allowed pointer-events-none"
                                  disabled
                                >
                                  <ShieldAlert className="h-3.5 w-3.5" />
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="left" className="max-w-[200px] text-xs text-center">
                              {visits > 0 && guest.rsvp
                                ? "Tidak dapat dihapus: tamu sudah membuka undangan dan mengisi RSVP"
                                : visits > 0
                                  ? "Tidak dapat dihapus: tamu sudah membuka undangan"
                                  : "Tidak dapat dihapus: tamu sudah mengisi RSVP"}
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => setDeleteTarget({ id: guest.id, name: guest.name })}
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">Belum ada tamu terdaftar dengan pencarian Anda.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Delete confirmation dialog ──────────────────────────────────── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <Trash className="h-4 w-4" />
              Hapus Tamu?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2 pt-1">
              <span className="block">
                Anda akan menghapus <strong className="text-foreground">{deleteTarget?.name}</strong> dari daftar tamu.
              </span>
              <span className="block text-xs bg-destructive/8 border border-destructive/20 rounded-lg px-3 py-2.5 text-destructive">
                ⚠️ Tautan undangan personalisasi tamu ini akan <strong>tidak bisa diakses lagi</strong>.
                Aksi ini tidak dapat dibatalkan.
              </span>
              <span className="block text-xs text-muted-foreground">
                Hanya hapus jika tamu belum menerima tautan undangan. Jika sudah dikirim ke WhatsApp, biarkan data ini tetap ada.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              onClick={handleDeleteConfirm}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Ya, Hapus Tamu
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
}
