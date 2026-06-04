"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { getGalleryItems, saveGalleryItem, deleteGalleryItem } from "@/lib/actions/gallery";
import { convertToWebP } from "@/lib/image-utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Image as ImageIcon, Trash, Loader2, Save, Star } from "lucide-react";

export default function GalleryPage() {
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    orderStr: "",   // stored as string to allow clearing
    isCover: false,
  });

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: getGalleryItems,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) => saveGalleryItem(selectedId, data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Foto galeri berhasil disimpan!");
        setForm({ title: "", description: "", imageUrl: "", orderStr: "", isCover: false });
        setSelectedId(null);
        queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
      } else {
        toast.error("Gagal menyimpan foto");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteGalleryItem,
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Foto berhasil dihapus!");
        queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
      } else {
        toast.error("Gagal menghapus foto");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const webpBlob = await convertToWebP(file);
      const webpFile = new File([webpBlob], `${file.name.substring(0, file.name.lastIndexOf(".")) || file.name}.webp`, { type: "image/webp" });
      const formData = new FormData();
      formData.append("file", webpFile);
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const result = await response.json();
      if (result.success) {
        setForm((prev) => ({ ...prev, imageUrl: result.url }));
        toast.success("Foto berhasil dikonversi ke WebP & diunggah ke R2!");
      } else {
        toast.error(result.error || "Gagal mengunggah foto");
      }
    } catch (err: any) {
      toast.error("Gagal melakukan pemrosesan gambar atau mengunggah");
    } finally {
      setIsUploading(false);
    }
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
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-primary" />
          <span>Galeri Foto Pernikahan</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Unggah dan kelola portofolio foto pra-nikah (prewedding) yang akan tampil di halaman utama undangan</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Card */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="border-b">
            <CardTitle className="text-sm">{selectedId ? "Edit Foto" : "Unggah Foto Baru"}</CardTitle>
            <CardDescription>Masukkan info foto prewedding Anda</CardDescription>
          </CardHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate({
              ...form,
              order: form.orderStr === "" ? 0 : parseInt(form.orderStr) || 0,
            });
          }}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Judul Foto (Opsional)</label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Sesi Outdoor Pantai" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Unggah Gambar ke R2 (WebP otomatis)</label>
                <div className="flex gap-2">
                  <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploading} className="cursor-pointer" />
                  {isUploading && <div className="flex items-center justify-center shrink-0 w-10"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">URL Gambar / Foto</label>
                <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://images.unsplash.com/photo-..." required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Deskripsi Pendek (Opsional)</label>
                <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Diambil pada pagi hari saat sunrise" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Urutan Tampilan</label>
                <Input
                  type="number"
                  value={form.orderStr}
                  onChange={(e) => setForm({ ...form, orderStr: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-foreground block">Jadikan Cover Utama</span>
                  <span className="text-[10px] text-muted-foreground">Tampil sebagai background landing undangan</span>
                </div>
                <Switch checked={form.isCover} onCheckedChange={(checked) => setForm({ ...form, isCover: checked })} />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending || isUploading} className="flex-1">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  <span>{selectedId ? "Update" : "Simpan"} Foto</span>
                </Button>
                {selectedId && (
                  <Button type="button" variant="ghost" onClick={() => {
                    setSelectedId(null);
                    setForm({ title: "", description: "", imageUrl: "", orderStr: "", isCover: false });
                  }}>Batal</Button>
                )}
              </div>
            </CardContent>
          </form>
        </Card>

        {/* Gallery Grid */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Koleksi Galeri ({items.length} Foto)</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map((item: any) => (
                  <div key={item.id} className="rounded-xl overflow-hidden border border-border shadow-sm bg-card">
                    {/* Image */}
                    <div className="relative h-44 w-full overflow-hidden group">
                      <img
                        src={item.imageUrl}
                        alt={item.title || "Wedding Photo"}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {item.isCover && (
                        <Badge className="absolute top-3 left-3 text-[10px]">
                          <Star className="h-3 w-3 mr-1 fill-current" />Cover
                        </Badge>
                      )}
                      {/* Hover actions overlay */}
                      <div className="absolute inset-0 bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="h-8 px-3 text-xs font-semibold"
                          onClick={() => {
                            setSelectedId(item.id);
                            setForm({
                              title: item.title || "",
                              description: item.description || "",
                              imageUrl: item.imageUrl,
                              orderStr: String(item.order ?? ""),
                              isCover: item.isCover,
                            });
                          }}
                        >Edit</Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="h-8 px-3 text-xs font-semibold"
                          onClick={() => { if (confirm("Hapus foto ini dari galeri?")) deleteMutation.mutate(item.id); }}
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    {/* Info */}
                    <div className="px-3 py-2 flex items-center justify-between">
                      <span className="text-xs font-semibold truncate max-w-[160px]">
                        {item.title || "Tanpa Judul"}
                      </span>
                      <span className="text-[10px] text-muted-foreground shrink-0">#{item.order}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada foto galeri terdaftar.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
