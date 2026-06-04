"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { getWeddingSettings, updateMusic } from "@/lib/actions/settings";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Music, Loader2, Save, Play, Pause } from "lucide-react";

export default function MusicPage() {
  const [form, setForm] = useState({ fileUrl: "", autoplay: true, loop: true });
  const [isUploading, setIsUploading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: getWeddingSettings,
  });

  // Sync form from fetched settings
  useEffect(() => {
    if (data?.music && data.music.length > 0) {
      setForm({ fileUrl: data.music[0].fileUrl, autoplay: data.music[0].autoplay, loop: data.music[0].loop });
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: updateMusic,
    onSuccess: (res) => {
      if (res.success) toast.success("Pengaturan musik latar berhasil diperbarui!");
      else toast.error("Gagal menyimpan musik latar");
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const result = await res.json();
      if (result.success) {
        setForm((prev) => ({ ...prev, fileUrl: result.url }));
        toast.success("Audio berhasil diunggah ke R2!");
      } else {
        toast.error(result.error || "Gagal mengunggah audio");
      }
    } catch (err: any) {
      toast.error("Gagal menghubungi server untuk mengunggah");
    } finally {
      setIsUploading(false);
    }
  };

  const togglePlay = () => {
    if (!form.fileUrl) { toast.error("Masukkan tautan musik terlebih dahulu!"); return; }
    if (isPlaying) {
      audio?.pause();
      setIsPlaying(false);
    } else {
      const newAudio = audio || new Audio(form.fileUrl);
      if (audio) newAudio.src = form.fileUrl;
      newAudio.loop = form.loop;
      newAudio.play().then(() => { setAudio(newAudio); setIsPlaying(true); }).catch(() => toast.error("Format audio tidak didukung atau URL bermasalah."));
    }
  };

  useEffect(() => { return () => { audio?.pause(); }; }, [audio]);

  const isPending = saveMutation.isPending;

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
          <Music className="h-5 w-5 text-primary" />
          <span>Musik Latar Undangan</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Atur lagu romantis sebagai background sound otomatis saat undangan dibuka oleh tamu</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="h-fit">
          <CardHeader className="border-b">
            <CardTitle className="text-base">Pengaturan Audio</CardTitle>
            <CardDescription>Unggah atau masukkan tautan berkas MP3 musik pilihan Anda</CardDescription>
          </CardHeader>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }}>
            <CardContent className="p-6 space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Unggah Musik ke R2</label>
                <div className="flex gap-2">
                  <Input type="file" accept="audio/*" onChange={handleAudioUpload} disabled={isUploading} className="cursor-pointer" />
                  {isUploading && <div className="flex items-center justify-center shrink-0 w-10"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Tautan Berkas Audio (Direct Link MP3 / URL)</label>
                <Input value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} placeholder="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" required />
                <span className="text-[10px] text-muted-foreground block">Pastikan menggunakan direct link audio berakhiran .mp3 demi kompatibilitas browser.</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-foreground block">Putar Otomatis (Autoplay)</span>
                  <span className="text-[10px] text-muted-foreground">Musik langsung berbunyi setelah tombol dibuka ditekan</span>
                </div>
                <Switch checked={form.autoplay} onCheckedChange={(checked) => setForm({ ...form, autoplay: checked })} />
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-foreground block">Ulangi Terus (Loop)</span>
                  <span className="text-[10px] text-muted-foreground">Musik diulang kembali saat telah berakhir</span>
                </div>
                <Switch checked={form.loop} onCheckedChange={(checked) => setForm({ ...form, loop: checked })} />
              </div>
            </CardContent>
            <CardFooter className="border-t p-4 justify-end">
              <Button type="submit" disabled={isPending}>
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                <span>Simpan Pengaturan Musik</span>
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Audio Player Preview */}
        <Card className="flex flex-col justify-center items-center p-8 bg-foreground text-background min-h-[300px] relative overflow-hidden">
          <div className="absolute top-0 right-0 h-[200px] w-[200px] rounded-full bg-primary/10 blur-[80px]" />
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className={`h-16 w-16 rounded-full bg-primary flex items-center justify-center shadow-lg ${isPlaying ? "animate-bounce" : ""}`} style={{ animationDuration: "3s" }}>
              <Music className="h-8 w-8 text-foreground" />
            </div>
            <div>
              <span className="text-xs font-semibold text-primary uppercase tracking-widest block">Pratinjau Musik</span>
              <span className="font-semibold text-sm max-w-xs block truncate mt-1 text-background/80">
                {form.fileUrl ? form.fileUrl.split("/").pop() : "Belum ada audio diatur"}
              </span>
            </div>
            <Button type="button" onClick={togglePlay} variant={isPlaying ? "default" : "secondary"} className="h-12 px-6 rounded-full font-bold">
              {isPlaying ? (
                <><Pause className="mr-2 h-5 w-5" /><span>Pause Musik</span></>
              ) : (
                <><Play className="mr-2 h-5 w-5" /><span>Coba Putar Musik</span></>
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
