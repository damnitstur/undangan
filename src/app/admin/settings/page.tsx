"use client";

import { useEffect, useState, useTransition } from "react";
import { getWeddingSettings, updateGroom, updateBride } from "@/lib/actions/settings";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Heart, Loader2, Save, User } from "lucide-react";

export default function MempelaiSettings() {
  const [isPending, startTransition] = useTransition();
  const [data, setData] = useState<any>(null);
  
  const [groom, setGroom] = useState({
    name: "",
    nickname: "",
    fatherName: "",
    motherName: "",
    photoUrl: ""
  });

  const [bride, setBride] = useState({
    name: "",
    nickname: "",
    fatherName: "",
    motherName: "",
    photoUrl: ""
  });

  useEffect(() => {
    async function loadData() {
      const res = await getWeddingSettings();
      setData(res);
      if (res.groom) {
        setGroom({
          name: res.groom.name,
          nickname: res.groom.nickname,
          fatherName: res.groom.fatherName,
          motherName: res.groom.motherName,
          photoUrl: res.groom.photoUrl || "",
        });
      }
      if (res.bride) {
        setBride({
          name: res.bride.name,
          nickname: res.bride.nickname,
          fatherName: res.bride.fatherName,
          motherName: res.bride.motherName,
          photoUrl: res.bride.photoUrl || "",
        });
      }
    }
    loadData();
  }, []);

  const handleSaveGroom = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateGroom(groom);
      if (res.success) {
        toast.success(res.message || "Data mempelai pria berhasil diperbarui!");
      } else {
        toast.error("Gagal memperbarui data mempelai pria");
      }
    });
  };

  const handleSaveBride = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateBride(bride);
      if (res.success) {
        toast.success(res.message || "Data mempelai wanita berhasil diperbarui!");
      } else {
        toast.error("Gagal memperbarui data mempelai wanita");
      }
    });
  };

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
          <Heart className="h-5 w-5 text-pink-500 fill-pink-500" />
          <span>Pengaturan Mempelai (Groom & Bride)</span>
        </h2>
        <p className="text-xs text-slate-505 mt-1">Kelola data profil lengkap mempelai pria dan mempelai wanita</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Groom Form */}
        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-slate-800 text-base">Mempelai Pria (Groom)</CardTitle>
            <CardDescription>Informasi lengkap profil mempelai pria</CardDescription>
          </CardHeader>
          <form onSubmit={handleSaveGroom}>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-center mb-4">
                {groom.photoUrl ? (
                  <img
                    src={groom.photoUrl}
                    alt="Foto Mempelai Pria"
                    className="h-28 w-28 rounded-full object-cover border-4 border-slate-100 shadow-md"
                  />
                ) : (
                  <div className="h-28 w-28 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-dashed border-slate-300">
                    <User className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Lengkap</label>
                <Input
                  value={groom.name}
                  onChange={(e) => setGroom({ ...groom, name: e.target.value })}
                  placeholder="Nama Lengkap Mempelai Pria"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Panggilan</label>
                <Input
                  value={groom.nickname}
                  onChange={(e) => setGroom({ ...groom, nickname: e.target.value })}
                  placeholder="Nama Panggilan"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Ayah</label>
                <Input
                  value={groom.fatherName}
                  onChange={(e) => setGroom({ ...groom, fatherName: e.target.value })}
                  placeholder="Nama Ayah Kandung"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Ibu</label>
                <Input
                  value={groom.motherName}
                  onChange={(e) => setGroom({ ...groom, motherName: e.target.value })}
                  placeholder="Nama Ibu Kandung"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">URL Foto Profil</label>
                <Input
                  value={groom.photoUrl}
                  onChange={(e) => setGroom({ ...groom, photoUrl: e.target.value })}
                  placeholder="https://example.com/foto-pria.jpg"
                />
              </div>
            </CardContent>
            <CardFooter className="bg-slate-50/50 border-t border-slate-100 p-4 justify-end">
              <Button type="submit" disabled={isPending} className="bg-indigo-900 hover:bg-indigo-850 text-white">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                <span>Simpan Mempelai Pria</span>
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Bride Form */}
        <Card className="border-slate-200/80 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-slate-800 text-base">Mempelai Wanita (Bride)</CardTitle>
            <CardDescription>Informasi lengkap profil mempelai wanita</CardDescription>
          </CardHeader>
          <form onSubmit={handleSaveBride}>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-center mb-4">
                {bride.photoUrl ? (
                  <img
                    src={bride.photoUrl}
                    alt="Foto Mempelai Wanita"
                    className="h-28 w-28 rounded-full object-cover border-4 border-slate-100 shadow-md"
                  />
                ) : (
                  <div className="h-28 w-28 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-dashed border-slate-300">
                    <User className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Lengkap</label>
                <Input
                  value={bride.name}
                  onChange={(e) => setBride({ ...bride, name: e.target.value })}
                  placeholder="Nama Lengkap Mempelai Wanita"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Panggilan</label>
                <Input
                  value={bride.nickname}
                  onChange={(e) => setBride({ ...bride, nickname: e.target.value })}
                  placeholder="Nama Panggilan"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Ayah</label>
                <Input
                  value={bride.fatherName}
                  onChange={(e) => setBride({ ...bride, fatherName: e.target.value })}
                  placeholder="Nama Ayah Kandung"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Nama Ibu</label>
                <Input
                  value={bride.motherName}
                  onChange={(e) => setBride({ ...bride, motherName: e.target.value })}
                  placeholder="Nama Ibu Kandung"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">URL Foto Profil</label>
                <Input
                  value={bride.photoUrl}
                  onChange={(e) => setBride({ ...bride, photoUrl: e.target.value })}
                  placeholder="https://example.com/foto-wanita.jpg"
                />
              </div>
            </CardContent>
            <CardFooter className="bg-slate-50/50 border-t border-slate-100 p-4 justify-end">
              <Button type="submit" disabled={isPending} className="bg-indigo-900 hover:bg-indigo-850 text-white">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                <span>Simpan Mempelai Wanita</span>
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
