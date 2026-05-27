"use client";

import { useEffect, useState, useTransition } from "react";
import { getGuests, createGuest, updateGuest, deleteGuest } from "@/lib/actions/guests";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Users, Plus, Trash, Loader2, Save, Link2, Copy, Send, Search, CheckCircle, XCircle, HelpCircle } from "lucide-react";

export default function GuestsPage() {
  const [isPending, startTransition] = useTransition();
  const [guests, setGuests] = useState<any[]>([]);
  const [filteredGuests, setFilteredGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("ALL");

  // Form states
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    whatsappNumber: "",
    category: "TEMAN" as any,
  });

  const loadData = async () => {
    setLoading(true);
    const res = await getGuests();
    setGuests(res);
    setFilteredGuests(res);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync Search and Filters
  useEffect(() => {
    let result = [...guests];

    if (searchTerm) {
      result = result.filter(
        (g) =>
          g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          g.slug.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterCategory !== "ALL") {
      result = result.filter((g) => g.category === filterCategory);
    }

    setFilteredGuests(result);
  }, [searchTerm, filterCategory, guests]);

  // Autogenerate slug on name change
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    setForm({ ...form, name, slug });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      let res;
      if (selectedId) {
        res = await updateGuest(selectedId, form);
      } else {
        res = await createGuest(form);
      }

      if (res.success) {
        toast.success(selectedId ? "Data tamu berhasil diperbarui!" : "Tamu berhasil didaftarkan!");
        setForm({ name: "", slug: "", whatsappNumber: "", category: "TEMAN" });
        setSelectedId(null);
        await loadData();
      } else {
        // Handle slug error or validation error
        const err = res.error as any;
        if (err?.slug?._errors) {
          toast.error(err.slug._errors[0]);
        } else {
          toast.error("Gagal menyimpan data tamu");
        }
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus tamu ini dari daftar? RSVP terkait juga akan dihapus.")) return;
    startTransition(async () => {
      const res = await deleteGuest(id);
      if (res.success) {
        toast.success("Tamu berhasil dihapus!");
        await loadData();
      } else {
        toast.error("Gagal menghapus tamu");
      }
    });
  };

  const getInvitationLink = (slug: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    return `${origin}/invitation/${slug}`;
  };

  const handleCopyLink = (slug: string) => {
    const link = getInvitationLink(slug);
    navigator.clipboard.writeText(link);
    toast.success("Tautan undangan disalin ke clipboard!");
  };

  const handleShareWhatsApp = (guest: any) => {
    if (!guest.whatsappNumber) {
      toast.error("Nomor Whatsapp tamu belum diisi!");
      return;
    }

    const groomBrideText = "Rian & Siti"; // Fallback name
    const link = getInvitationLink(guest.slug);
    const message = `Halo ${guest.name},

Kami mengundang Anda untuk menghadiri pernikahan kami, ${groomBrideText}.

Silakan kunjungi tautan undangan digital kami di bawah ini untuk melihat detail acara, lokasi gedung, serta melakukan konfirmasi kehadiran RSVP:

${link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir. Terima kasih!`;

    const encodedText = encodeURIComponent(message);
    const formattedPhone = guest.whatsappNumber.replace(/[^0-9]/g, "");
    window.open(`https://wa.me/${formattedPhone}?text=${encodedText}`, "_blank");
  };

  if (loading && guests.length === 0) {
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
          <Users className="h-5 w-5 text-indigo-600" />
          <span>Kelola Kategori Tamu & Tamu Undangan</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Daftarkan nama tamu, kelompokkan kategori, serta bagikan tautan unik undangan digital via WhatsApp</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Card */}
        <Card className="lg:col-span-1 border-slate-200/80 shadow-sm h-fit">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-slate-800 text-sm">
              {selectedId ? "Edit Tamu" : "Daftarkan Tamu Baru"}
            </CardTitle>
            <CardDescription>Buat tautan personalisasi unik per tamu</CardDescription>
          </CardHeader>
          <form onSubmit={handleSave}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Tamu</label>
                <Input
                  value={form.name}
                  onChange={handleNameChange}
                  placeholder="e.g. Budi Santoso"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Slug Tautan Unik</label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                  placeholder="e.g. budi-santoso"
                  required
                />
                <span className="text-[10px] text-slate-400 block">Digunakan pada URL: /invitation/[slug]</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Kategori Tamu</label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm({ ...form, category: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TEMAN">Teman</SelectItem>
                    <SelectItem value="KELUARGA">Keluarga</SelectItem>
                    <SelectItem value="REKAN_KERJA">Rekan Kerja</SelectItem>
                    <SelectItem value="VIP">VIP</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nomor WhatsApp (Kode Negara)</label>
                <Input
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  placeholder="e.g. 628123456789"
                />
                <span className="text-[10px] text-slate-400 block">Format diawali kode negara tanpa tanda tambah, e.g. 628...</span>
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending} className="flex-1 bg-indigo-900 text-white">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  <span>{selectedId ? "Update" : "Simpan"} Tamu</span>
                </Button>
                {selectedId && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setSelectedId(null);
                      setForm({ name: "", slug: "", whatsappNumber: "", category: "TEMAN" });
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
          <CardHeader className="space-y-4">
            <CardTitle className="text-slate-800 text-base">Daftar Tamu Undangan ({filteredGuests.length})</CardTitle>
            
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari nama atau slug tamu..."
                  className="pl-9"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Semua Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Semua Kategori</SelectItem>
                  <SelectItem value="TEMAN">Teman</SelectItem>
                  <SelectItem value="KELUARGA">Keluarga</SelectItem>
                  <SelectItem value="REKAN_KERJA">Rekan Kerja</SelectItem>
                  <SelectItem value="VIP">VIP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredGuests.length > 0 ? (
              filteredGuests.map((guest) => (
                <div
                  key={guest.id}
                  className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex flex-col md:flex-row md:justify-between md:items-center gap-4 hover:border-slate-200 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 text-sm">{guest.name}</span>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        guest.category === "VIP" 
                          ? "bg-amber-100 text-amber-700" 
                          : guest.category === "KELUARGA"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-200 text-slate-700"
                      }`}>
                        {guest.category}
                      </span>
                      {/* RSVP Badge */}
                      {guest.rsvp ? (
                        guest.rsvp.status === "HADIR" ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                            <CheckCircle className="h-3 w-3" />
                            <span>Hadir ({guest.rsvp.guestsCount})</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-rose-650 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                            <XCircle className="h-3 w-3" />
                            <span>Tidak Hadir</span>
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                          <HelpCircle className="h-3 w-3" />
                          <span>Belum Respon</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-slate-400 select-all truncate max-w-sm">
                      {getInvitationLink(guest.slug)}
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0 self-end md:self-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 px-3 text-xs"
                      onClick={() => handleCopyLink(guest.slug)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    {guest.whatsappNumber && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 px-3 text-xs text-emerald-650 hover:text-emerald-700 hover:bg-emerald-50 border border-emerald-100/50"
                        onClick={() => handleShareWhatsApp(guest)}
                      >
                        <Send className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 px-3 text-xs"
                      onClick={() => {
                        setSelectedId(guest.id);
                        setForm({
                          name: guest.name,
                          slug: guest.slug,
                          whatsappNumber: guest.whatsappNumber || "",
                          category: guest.category,
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 px-3 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                      onClick={() => handleDelete(guest.id)}
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">Belum ada tamu terdaftar dengan pencarian Anda.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
