"use client";

export const dynamic = "force-dynamic";

import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getWeddingSettings, updateSectionBackgrounds } from "@/lib/actions/settings";
import { getGalleryItems } from "@/lib/actions/gallery";
import { convertToWebP } from "@/lib/image-utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Layers, Save, Loader2, Upload, ImageIcon, RotateCcw } from "lucide-react";

type SectionKey = "hero" | "event" | "brideGroom" | "location" | "rsvp";

const SECTIONS: { key: SectionKey; label: string; description: string }[] = [
  {
    key: "hero",
    label: "Hero (Opening)",
    description: "Background foto halaman pembuka undangan saat pertama kali dibuka",
  },
  {
    key: "event",
    label: "Event (Waktu Acara)",
    description: "Background seksi jadwal Akad & Resepsi",
  },
  {
    key: "location",
    label: "Location (Lokasi Acara)",
    description: "Background seksi peta dan informasi lokasi gedung",
  },
  {
    key: "brideGroom",
    label: "Bride & Groom",
    description: "Background seksi profil mempelai pria dan wanita",
  },
  {
    key: "rsvp",
    label: "RSVP & Amplop Digital",
    description: "Background seksi formulir konfirmasi kehadiran dan kado digital",
  },
];

export default function BackgroundsPage() {
  const queryClient = useQueryClient();
  const [uploadingKey, setUploadingKey] = useState<SectionKey | null>(null);
  const fileInputRefs = useRef<Record<SectionKey, HTMLInputElement | null>>({
    hero: null,
    event: null,
    brideGroom: null,
    location: null,
    rsvp: null,
  });

  const { data: settings, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: getWeddingSettings,
  });

  const { data: galleryItems = [] } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: getGalleryItems,
  });

  const [urls, setUrls] = useState<Record<SectionKey, string>>({
    hero: "",
    event: "",
    brideGroom: "",
    location: "",
    rsvp: "",
  });

  // Populate local state from DB once loaded
  useEffect(() => {
    if (!settings) return;
    const bg = ((settings as any).sectionBackgrounds as Record<string, string>) || {};
    setUrls({
      hero: bg.hero || "",
      event: bg.event || "",
      brideGroom: bg.brideGroom || "",
      location: bg.location || "",
      rsvp: bg.rsvp || "",
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!settings]);

  const saveMutation = useMutation({
    mutationFn: (data: Record<string, string>) => updateSectionBackgrounds(data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Background berhasil disimpan!");
        queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
      } else {
        toast.error("Gagal menyimpan background");
      }
    },
    onError: () => toast.error("Kesalahan sistem"),
  });

  const handleSaveAll = () => {
    // Only save non-empty values
    const filtered: Record<string, string> = {};
    (Object.entries(urls) as [SectionKey, string][]).forEach(([k, v]) => {
      if (v.trim()) filtered[k] = v.trim();
    });
    saveMutation.mutate(filtered);
  };

  const handleUpload = async (key: SectionKey, file: File) => {
    setUploadingKey(key);
    try {
      const webpBlob = await convertToWebP(file);
      const webpFile = new File(
        [webpBlob],
        `${file.name.substring(0, file.name.lastIndexOf(".")) || file.name}.webp`,
        { type: "image/webp" }
      );
      const formData = new FormData();
      formData.append("file", webpFile);
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const result = await response.json();
      if (result.success) {
        setUrls((prev) => ({ ...prev, [key]: result.url }));
        toast.success("Foto berhasil diunggah!");
      } else {
        toast.error(result.error || "Gagal mengunggah foto");
      }
    } catch {
      toast.error("Gagal memproses foto");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleReset = (key: SectionKey) => {
    setUrls((prev) => ({ ...prev, [key]: "" }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <span>Background Per-Section</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Atur foto background untuk setiap section undangan secara terpisah. Kosongkan untuk menggunakan foto dari galeri secara otomatis.
          </p>
        </div>
        <Button
          onClick={handleSaveAll}
          disabled={saveMutation.isPending}
          className="shrink-0"
          size="sm"
        >
          {saveMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Simpan Semua
        </Button>
      </div>

      {/* Gallery Quick Pick */}
      {galleryItems.length > 0 && (
        <Card className="border-dashed">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-primary" />
              Foto dari Galeri
            </CardTitle>
            <CardDescription className="text-xs">
              Klik foto untuk menyalin URL-nya — kemudian tempel ke input section yang diinginkan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 flex-wrap">
              {galleryItems.map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => {
                    navigator.clipboard.writeText(item.imageUrl);
                    toast.success(`URL disalin: ${item.title || "Foto"}`);
                  }}
                  className="relative group rounded-xl overflow-hidden border border-border w-20 h-20 shrink-0 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title || "Gallery photo"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-card/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[9px] font-bold text-center px-1 leading-tight">
                    Salin URL
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Section Cards */}
      <div className="space-y-4">
        {SECTIONS.map((section) => {
          const currentUrl = urls[section.key];
          const isUploading = uploadingKey === section.key;

          return (
            <Card key={section.key}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-0 sm:gap-6">
                {/* Preview */}
                <div className="sm:w-40 sm:h-36 h-40 shrink-0 relative overflow-hidden rounded-t-xl sm:rounded-l-xl sm:rounded-tr-none bg-muted">
                  {currentUrl ? (
                    <img
                      src={currentUrl}
                      alt={section.label}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground/40">
                      <ImageIcon className="h-8 w-8" />
                      <span className="text-[10px] font-semibold uppercase tracking-wide">Auto</span>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <CardContent className="flex-1 p-4 sm:p-5 space-y-3">
                  <div>
                    <h3 className="text-sm font-bold">{section.label}</h3>
                    <p className="text-[11px] text-muted-foreground leading-relaxed mt-0.5">
                      {section.description}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Input
                      value={currentUrl}
                      onChange={(e) =>
                        setUrls((prev) => ({ ...prev, [section.key]: e.target.value }))
                      }
                      placeholder="https://... (kosong = gunakan galeri otomatis)"
                      className="text-xs h-8"
                    />
                    {currentUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={() => handleReset(section.key)}
                        title="Reset ke otomatis"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={(el) => { fileInputRefs.current[section.key] = el; }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(section.key, file);
                        e.target.value = "";
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs"
                      disabled={isUploading}
                      onClick={() => fileInputRefs.current[section.key]?.click()}
                    >
                      {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 mr-1.5" />
                      )}
                      {isUploading ? "Mengunggah..." : "Unggah Foto"}
                    </Button>
                    <span className="text-[10px] text-muted-foreground">
                      WebP otomatis · Disimpan ke R2
                    </span>
                  </div>
                </CardContent>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Save button bottom */}
      <div className="flex justify-end pb-8">
        <Button
          onClick={handleSaveAll}
          disabled={saveMutation.isPending}
          size="lg"
        >
          {saveMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Simpan Semua Background
        </Button>
      </div>
    </div>
  );
}
