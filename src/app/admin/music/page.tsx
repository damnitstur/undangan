"use client";

import { useEffect, useState, useTransition } from "react";
import { getWeddingSettings, updateMusic } from "@/lib/actions/settings";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Music, Loader2, Save, Play, Pause } from "lucide-react";

export default function MusicPage() {
  const [isPending, startTransition] = useTransition();
  const [data, setData] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const [form, setForm] = useState({
    fileUrl: "",
    autoplay: true,
    loop: true,
  });

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setForm((prev) => ({ ...prev, fileUrl: result.url }));
        toast.success("Audio berhasil diunggah ke R2!");
      } else {
        toast.error(result.error || "Gagal mengunggah audio");
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal menghubungi server untuk mengunggah");
    } finally {
      setIsUploading(false);
    }
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    async function loadData() {
      const res = await getWeddingSettings();
      setData(res);
      if (res.music && res.music.length > 0) {
        setForm({
          fileUrl: res.music[0].fileUrl,
          autoplay: res.music[0].autoplay,
          loop: res.music[0].loop,
        });
      }
    }
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateMusic(form);
      if (res.success) {
        toast.success("Pengaturan musik latar berhasil diperbarui!");
      } else {
        toast.error("Gagal menyimpan musik latar");
      }
    });
  };

  const togglePlay = () => {
    if (!form.fileUrl) {
      toast.error("Masukkan tautan musik terlebih dahulu!");
      return;
    }

    if (isPlaying) {
      audio?.pause();
      setIsPlaying(false);
    } else {
      if (audio) {
        audio.src = form.fileUrl;
        audio.play().then(() => {
          setIsPlaying(true);
        }).catch((err) => {
          console.error(err);
          toast.error("Gagal memutar audio, periksa tautan Anda.");
        });
      } else {
        const newAudio = new Audio(form.fileUrl);
        newAudio.loop = form.loop;
        newAudio.play().then(() => {
          setAudio(newAudio);
          setIsPlaying(true);
        }).catch((err) => {
          console.error(err);
          toast.error("Format audio tidak didukung atau URL bermasalah.");
        });
      }
    }
  };

  // Cleanup audio when component unmounts
  useEffect(() => {
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, [audio]);

  if (!data) {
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
          <Music className="h-5 w-5 text-indigo-600" />
          <span>Musik Latar Undangan</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Atur lagu romantis sebagai background sound otomatis saat undangan dibuka oleh tamu</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-slate-200/80 shadow-sm h-fit">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-slate-800 text-base">Pengaturan Audio</CardTitle>
            <CardDescription>Masukkan tautan berkas MP3 musik pilihan Anda</CardDescription>
          </CardHeader>
          <form onSubmit={handleSave}>
            <CardContent className="p-6 space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Unggah Musik (R2)</label>
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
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

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">Tautan Berkas Audio (Direct Link MP3 / URL)</label>
                <Input
                  value={form.fileUrl}
                  onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                  placeholder="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
                  required
                />
                <span className="text-[10px] text-slate-400 block">Pastikan menggunakan direct link audio berakhiran .mp3 demi kompatibilitas browser.</span>
              </div>

              <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-slate-700 block">Putar Otomatis (Autoplay)</span>
                  <span className="text-[10px] text-slate-400">Musik langsung berbunyi setelah tombol dibuka ditekan</span>
                </div>
                <Switch
                  checked={form.autoplay}
                  onCheckedChange={(checked) => setForm({ ...form, autoplay: checked })}
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-slate-700 block">Ulangi Terus (Loop)</span>
                  <span className="text-[10px] text-slate-400">Musik diulang kembali saat telah berakhir</span>
                </div>
                <Switch
                  checked={form.loop}
                  onCheckedChange={(checked) => setForm({ ...form, loop: checked })}
                />
              </div>
            </CardContent>
            <CardFooter className="bg-slate-50/50 border-t border-slate-100 p-4 justify-end">
              <Button type="submit" disabled={isPending} className="bg-indigo-900 hover:bg-indigo-850 text-white">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                <span>Simpan Pengaturan Musik</span>
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Audio Player Preview */}
        <Card className="border-slate-200/80 shadow-sm flex flex-col justify-center items-center p-8 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-550 via-slate-900 to-slate-950 text-white min-h-[300px] relative overflow-hidden">
          <div className="absolute top-0 right-0 h-[200px] w-[200px] rounded-full bg-violet-500/10 blur-[80px]" />
          
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className={`h-16 w-16 rounded-full bg-violet-550 flex items-center justify-center shadow-lg shadow-violet-500/30 ${isPlaying ? 'animate-bounce' : ''}`} style={{ animationDuration: '3s' }}>
              <Music className="h-8 w-8 text-white" />
            </div>
            <div>
              <span className="text-xs font-semibold text-violet-400 uppercase tracking-widest block">Pratinjau Musik</span>
              <span className="font-semibold text-sm max-w-xs block truncate mt-1 text-slate-200">
                {form.fileUrl ? form.fileUrl.split("/").pop() : "Belum ada audio diatur"}
              </span>
            </div>
            <Button
              type="button"
              onClick={togglePlay}
              className={`h-12 px-6 rounded-full font-bold transition-all duration-300 shadow-md ${isPlaying ? 'bg-indigo-500 text-white' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
            >
              {isPlaying ? (
                <>
                  <Pause className="mr-2 h-5 w-5 fill-white text-white" />
                  <span>Pause Musik</span>
                </>
              ) : (
                <>
                  <Play className="mr-2 h-5 w-5 fill-slate-900 text-slate-900" />
                  <span>Coba Putar Musik</span>
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
