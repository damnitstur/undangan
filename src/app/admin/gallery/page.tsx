"use client";

import { useEffect, useState, useTransition } from "react";
import { getGalleryItems, saveGalleryItem, deleteGalleryItem } from "@/lib/actions/gallery";
import { convertToWebP } from "@/lib/image-utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Image as ImageIcon, Plus, Trash, Loader2, Save, Star } from "lucide-react";

export default function GalleryPage() {
  const [isPending, startTransition] = useTransition();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // Form states
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    order: 0,
    isCover: false,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Konversi gambar ke format WebP di browser sebelum diunggah
      const webpBlob = await convertToWebP(file);
      const webpFile = new File(
        [webpBlob],
        `${file.name.substring(0, file.name.lastIndexOf(".")) || file.name}.webp`,
        { type: "image/webp" }
      );

      const formData = new FormData();
      formData.append("file", webpFile);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setForm((prev) => ({ ...prev, imageUrl: result.url }));
        toast.success("Foto berhasil dikonversi ke WebP & diunggah ke R2!");
      } else {
        toast.error(result.error || "Gagal mengunggah foto");
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal melakukan pemrosesan gambar atau mengunggah");
    } finally {
      setIsUploading(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    const res = await getGalleryItems();
    setItems(res);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveGalleryItem(selectedId, form);
      if (res.success) {
        toast.success("Foto galeri berhasil disimpan!");
        setForm({ title: "", description: "", imageUrl: "", order: 0, isCover: false });
        setSelectedId(null);
        await loadData();
      } else {
        toast.error("Gagal menyimpan foto");
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus foto ini dari galeri?")) return;
    startTransition(async () => {
      const res = await deleteGalleryItem(id);
      if (res.success) {
        toast.success("Foto berhasil dihapus!");
        await loadData();
      } else {
        toast.error("Gagal menghapus foto");
      }
    });
  };

  if (loading && items.length === 0) {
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
          <ImageIcon className="h-5 w-5 text-indigo-600" />
          <span>Galeri Foto Pernikahan</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Unggah dan kelola portofolio foto pra-nikah (prewedding) yang akan tampil di halaman utama undangan</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Card */}
        <Card className="lg:col-span-1 border-slate-200/80 shadow-sm h-fit">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-slate-800 text-sm">
              {selectedId ? "Edit Foto" : "Unggah Foto Baru"}
            </CardTitle>
            <CardDescription>Masukkan info foto prewedding Anda</CardDescription>
          </CardHeader>
          <form onSubmit={handleSave}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Judul Foto (Opsional)</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Sesi Outdoor Pantai"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Unggah Gambar (R2)</label>
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploading}
                    className="cursor-pointer file:text-indigo-900 file:font-semibold"
                  />
                  {isUploading && (
                    <div className="flex items-center justify-center shrink-0 w-10">
                      <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">URL Gambar / Foto</label>
                <Input
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Deskripsi Pendek (Opsional)</label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. Diambil pada pagi hari saat sunrise"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Urutan Tampilan</label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                  required
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-slate-700 block">Jadikan Cover Utama</span>
                  <span className="text-[10px] text-slate-400">Tampil sebagai background landing undangan</span>
                </div>
                <Switch
                  checked={form.isCover}
                  onCheckedChange={(checked) => setForm({ ...form, isCover: checked })}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending} className="flex-1 bg-indigo-900 text-white">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  <span>{selectedId ? "Update" : "Simpan"} Foto</span>
                </Button>
                {selectedId && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setSelectedId(null);
                      setForm({ title: "", description: "", imageUrl: "", order: 0, isCover: false });
                    }}
                  >
                    Batal
                  </Button>
                )}
              </div>
            </CardContent>
          </form>
        </Card>

        {/* Gallery Grid List */}
        <Card className="lg:col-span-2 border-slate-200/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-slate-800 text-base">Koleksi Galeri ({items.length} Foto)</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map((item) => (
                  <div key={item.id} className="relative rounded-2xl overflow-hidden border border-slate-100 group shadow-sm">
                    <img
                      src={item.imageUrl}
                      alt={item.title || "Wedding Photo"}
                      className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    
                    {/* Badge Cover */}
                    {item.isCover && (
                      <div className="absolute top-3 left-3 bg-amber-500 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                        <Star className="h-3 w-3 fill-white" />
                        <span>Cover</span>
                      </div>
                    )}

                    {/* Actions Overlay */}
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5">
                      <div className="text-white">
                        <span className="font-semibold block text-xs truncate max-w-[150px]">{item.title || "Tanpa Judul"}</span>
                        <span className="text-[10px] text-slate-200">Urutan: {item.order}</span>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="h-8 py-1 px-2.5 text-xs font-semibold rounded-lg"
                          onClick={() => {
                            setSelectedId(item.id);
                            setForm({
                              title: item.title || "",
                              description: item.description || "",
                              imageUrl: item.imageUrl,
                              order: item.order,
                              isCover: item.isCover,
                            });
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-lg"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">Belum ada foto galeri terdaftar.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
