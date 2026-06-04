"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { getWeddingSettings, updateGroom, updateBride } from "@/lib/actions/settings";
import { convertToWebP } from "@/lib/image-utils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Heart, Loader2, Save, User, Upload, X } from "lucide-react";

type PersonState = { name: string; nickname: string; fatherName: string; motherName: string; photoUrl: string };

function usePhotoUpload(onUploaded: (url: string) => void) {
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const webpBlob = await convertToWebP(file);
      const webpFile = new File(
        [webpBlob],
        `${file.name.substring(0, file.name.lastIndexOf(".")) || file.name}.webp`,
        { type: "image/webp" }
      );
      const formData = new FormData();
      formData.append("file", webpFile);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const result = await res.json();
      if (result.success) {
        onUploaded(result.url);
        toast.success("Foto berhasil diunggah!");
      } else {
        toast.error(result.error || "Gagal mengunggah foto");
      }
    } catch {
      toast.error("Gagal memproses foto");
    } finally {
      setIsUploading(false);
    }
  };

  return { handleUpload, isUploading };
}

function PhotoUploader({
  photoUrl,
  onUploaded,
  onClear,
  gender,
}: {
  photoUrl: string;
  onUploaded: (url: string) => void;
  onClear: () => void;
  gender: "pria" | "wanita";
}) {
  const { handleUpload, isUploading } = usePhotoUpload(onUploaded);

  return (
    <div className="flex flex-col items-center gap-3 mb-2">
      {/* Preview */}
      <div className="relative">
        {photoUrl ? (
          <>
            <img
              src={photoUrl}
              alt={`Foto Mempelai ${gender}`}
              className="h-28 w-28 rounded-full object-cover border-4 border-border shadow-md"
            />
            <button
              type="button"
              onClick={onClear}
              className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity"
              aria-label="Hapus foto"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <div className="h-28 w-28 rounded-full bg-muted flex items-center justify-center text-muted-foreground border-2 border-dashed border-border">
            {isUploading ? (
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            ) : (
              <User className="h-10 w-10" />
            )}
          </div>
        )}
      </div>

      {/* Upload Button */}
      <label
        className={`inline-flex items-center gap-2 cursor-pointer text-xs font-semibold px-4 py-2 rounded-lg border border-border bg-muted hover:bg-muted/80 transition-colors ${
          isUploading ? "opacity-50 pointer-events-none" : ""
        }`}
      >
        <Upload className="h-3.5 w-3.5" />
        <span>{isUploading ? "Mengunggah…" : photoUrl ? "Ganti Foto" : "Unggah Foto"}</span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleUpload}
          disabled={isUploading}
        />
      </label>
      <span className="text-[10px] text-muted-foreground">JPG, PNG, WEBP — otomatis dikonversi ke WebP</span>
    </div>
  );
}

function PersonForm({
  state,
  setState,
  gender,
  mutation,
  title,
  description,
  submitLabel,
}: {
  state: PersonState;
  setState: React.Dispatch<React.SetStateAction<PersonState>>;
  gender: "pria" | "wanita";
  mutation: any;
  title: string;
  description: string;
  submitLabel: string;
}) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(state); }}>
        <CardContent className="p-6 space-y-4">
          {/* Photo Upload */}
          <PhotoUploader
            photoUrl={state.photoUrl}
            onUploaded={(url) => setState((prev) => ({ ...prev, photoUrl: url }))}
            onClear={() => setState((prev) => ({ ...prev, photoUrl: "" }))}
            gender={gender}
          />

          {/* Text Fields */}
          {[
            { label: "Nama Lengkap", key: "name", placeholder: `Nama Lengkap Mempelai ${gender}`, required: true },
            { label: "Nama Panggilan", key: "nickname", placeholder: "Nama Panggilan", required: true },
            { label: "Nama Ayah", key: "fatherName", placeholder: "Nama Ayah Kandung", required: true },
            { label: "Nama Ibu", key: "motherName", placeholder: "Nama Ibu Kandung", required: true },
          ].map(({ label, key, placeholder, required }) => (
            <div key={key} className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">{label}</label>
              <Input
                value={state[key as keyof PersonState]}
                onChange={(e) => setState((prev) => ({ ...prev, [key]: e.target.value }))}
                placeholder={placeholder}
                required={required}
              />
            </div>
          ))}
        </CardContent>
        <CardFooter className="border-t p-4 justify-end">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            <span>{submitLabel}</span>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function MempelaiSettings() {
  const blank: PersonState = { name: "", nickname: "", fatherName: "", motherName: "", photoUrl: "" };
  const [groom, setGroom] = useState<PersonState>({ ...blank });
  const [bride, setBride] = useState<PersonState>({ ...blank });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: getWeddingSettings,
  });

  useEffect(() => {
    if (data?.groom) {
      setGroom({ name: data.groom.name, nickname: data.groom.nickname, fatherName: data.groom.fatherName, motherName: data.groom.motherName, photoUrl: data.groom.photoUrl || "" });
    }
    if (data?.bride) {
      setBride({ name: data.bride.name, nickname: data.bride.nickname, fatherName: data.bride.fatherName, motherName: data.bride.motherName, photoUrl: data.bride.photoUrl || "" });
    }
  }, [data]);

  const groomMutation = useMutation({
    mutationFn: updateGroom,
    onSuccess: (res) => {
      if (res.success) toast.success(res.message || "Data mempelai pria berhasil diperbarui!");
      else toast.error("Gagal memperbarui data mempelai pria");
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const brideMutation = useMutation({
    mutationFn: updateBride,
    onSuccess: (res) => {
      if (res.success) toast.success(res.message || "Data mempelai wanita berhasil diperbarui!");
      else toast.error("Gagal memperbarui data mempelai wanita");
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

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
          <Heart className="h-5 w-5 text-primary fill-primary" />
          <span>Pengaturan Mempelai (Groom &amp; Bride)</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Kelola data profil lengkap mempelai pria dan mempelai wanita</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <PersonForm
          state={groom}
          setState={setGroom}
          gender="pria"
          mutation={groomMutation}
          title="Mempelai Pria (Groom)"
          description="Informasi lengkap profil mempelai pria"
          submitLabel="Simpan Mempelai Pria"
        />
        <PersonForm
          state={bride}
          setState={setBride}
          gender="wanita"
          mutation={brideMutation}
          title="Mempelai Wanita (Bride)"
          description="Informasi lengkap profil mempelai wanita"
          submitLabel="Simpan Mempelai Wanita"
        />
      </div>
    </div>
  );
}
