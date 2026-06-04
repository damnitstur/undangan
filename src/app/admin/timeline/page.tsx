"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { getStories, saveStory, deleteStory } from "@/lib/actions/stories";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Clock, Trash, Loader2, Save } from "lucide-react";

export default function StoryPage() {
  const queryClient = useQueryClient();
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", description: "", date: "", imageUrl: "", order: 0 });

  const { data: stories = [], isLoading } = useQuery({
    queryKey: ["admin-stories"],
    queryFn: getStories,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) => saveStory(selectedStoryId, data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Momen cerita cinta berhasil disimpan!");
        setForm({ title: "", description: "", date: "", imageUrl: "", order: 0 });
        setSelectedStoryId(null);
        queryClient.invalidateQueries({ queryKey: ["admin-stories"] });
      } else {
        toast.error("Gagal menyimpan cerita");
      }
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStory,
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Momen cerita berhasil dihapus!");
        queryClient.invalidateQueries({ queryKey: ["admin-stories"] });
      } else {
        toast.error("Gagal menghapus cerita");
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
          <Clock className="h-5 w-5 text-primary" />
          <span>Cerita Kita (Story Timeline)</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Susun momen-momen berharga perjalanan cinta mempelai untuk ditampilkan di halaman publik</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Card */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="border-b">
            <CardTitle className="text-sm">{selectedStoryId ? "Edit Momen Cerita" : "Tambah Momen Cerita Baru"}</CardTitle>
            <CardDescription>Ceritakan perjalanan dari pertemuan pertama hingga pernikahan</CardDescription>
          </CardHeader>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Judul Cerita / Momen</label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Hari Jadian / Lamaran" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Tanggal Kejadian</label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">URL Gambar/Foto Momen (Opsional)</label>
                <Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://example.com/foto-cerita.jpg" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Urutan Tampilan</label>
                <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })} placeholder="0" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Cerita Lengkap</label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tulis detail momen bahagia tersebut di sini..." rows={4} required />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={isPending} className="flex-1">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  <span>{selectedStoryId ? "Update" : "Simpan"} Momen</span>
                </Button>
                {selectedStoryId && (
                  <Button type="button" variant="ghost" onClick={() => { setSelectedStoryId(null); setForm({ title: "", description: "", date: "", imageUrl: "", order: 0 }); }}>Batal</Button>
                )}
              </div>
            </CardContent>
          </form>
        </Card>

        {/* Timeline List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Alur Perjalanan Cinta (Timeline)</CardTitle>
          </CardHeader>
          <CardContent className="p-6 relative">
            {stories.length > 0 ? (
              <div className="space-y-8 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                {stories.map((story: any) => (
                  <div key={story.id} className="flex gap-6 relative items-start hover:bg-muted/30 p-2.5 rounded-xl transition-colors">
                    <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 shadow-sm relative z-10 text-primary font-bold">
                      {story.order}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="font-semibold text-foreground text-sm">{story.title}</h4>
                          <span className="text-xs text-muted-foreground font-medium">
                            {new Date(story.date).toLocaleDateString("id-ID", { year: "numeric", month: "long", day: "numeric" })}
                          </span>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button variant="ghost" size="sm" onClick={() => { setSelectedStoryId(story.id); setForm({ title: story.title, description: story.description, date: new Date(story.date).toISOString().split("T")[0], imageUrl: story.imageUrl || "", order: story.order }); }}>Edit</Button>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { if (confirm("Hapus momen cerita ini?")) deleteMutation.mutate(story.id); }}>
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {story.imageUrl && (
                        <img src={story.imageUrl} alt={story.title} className="h-32 w-full max-w-sm rounded-xl object-cover border border-border shadow-sm" />
                      )}
                      <p className="text-xs text-muted-foreground leading-relaxed max-w-xl">{story.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada momen cerita cinta terdaftar.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
