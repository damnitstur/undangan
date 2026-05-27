"use client";

import { useEffect, useState, useTransition } from "react";
import { getWeddingSettings, saveVenue, deleteVenue, saveEvent, deleteEvent } from "@/lib/actions/settings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Calendar, MapPin, Plus, Trash, Loader2, Save, ExternalLink } from "lucide-react";

export default function SchedulePage() {
  const [isPending, startTransition] = useTransition();
  const [data, setData] = useState<any>(null);

  // Form states
  const [activeTab, setActiveTab] = useState("events");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({
    type: "AKAD" as any,
    title: "",
    date: "",
    startTime: "",
    endTime: "",
    timezone: "Asia/Jakarta",
    description: "",
    venueId: "",
  });

  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [venueForm, setVenueForm] = useState({
    name: "",
    address: "",
    mapsUrl: "",
  });

  const loadData = async () => {
    const res = await getWeddingSettings();
    setData(res);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveVenue(selectedVenueId, venueForm);
      if (res.success) {
        toast.success("Lokasi berhasil disimpan!");
        setVenueForm({ name: "", address: "", mapsUrl: "" });
        setSelectedVenueId(null);
        await loadData();
      } else {
        toast.error("Gagal menyimpan lokasi");
      }
    });
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveEvent(selectedEventId, eventForm);
      if (res.success) {
        toast.success("Acara berhasil disimpan!");
        setEventForm({
          type: "AKAD",
          title: "",
          date: "",
          startTime: "",
          endTime: "",
          timezone: "Asia/Jakarta",
          description: "",
          venueId: "",
        });
        setSelectedEventId(null);
        await loadData();
      } else {
        toast.error("Gagal menyimpan acara");
      }
    });
  };

  const handleDeleteVenue = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus lokasi ini? Semua acara dengan lokasi ini akan dikosongkan.")) return;
    startTransition(async () => {
      const res = await deleteVenue(id);
      if (res.success) {
        toast.success("Lokasi berhasil dihapus!");
        await loadData();
      } else {
        toast.error("Gagal menghapus lokasi");
      }
    });
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus acara ini?")) return;
    startTransition(async () => {
      const res = await deleteEvent(id);
      if (res.success) {
        toast.success("Acara berhasil dihapus!");
        await loadData();
      } else {
        toast.error("Gagal menghapus acara");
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
          <Calendar className="h-5 w-5 text-indigo-600" />
          <span>Informasi Acara & Lokasi</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Kelola jadwal prosesi pernikahan dan titik Google Maps lokasi acara</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 max-w-md bg-slate-200/50 p-1 rounded-xl">
          <TabsTrigger value="events" className="rounded-lg py-2">
            Jadwal Acara
          </TabsTrigger>
          <TabsTrigger value="venues" className="rounded-lg py-2">
            Lokasi Gedung / Tempat
          </TabsTrigger>
        </TabsList>

        {/* EVENTS TAB */}
        <TabsContent value="events" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <Card className="lg:col-span-1 border-slate-200/80 shadow-sm h-fit">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <CardTitle className="text-slate-800 text-sm">
                  {selectedEventId ? "Edit Acara" : "Tambah Acara Baru"}
                </CardTitle>
                <CardDescription>Masukkan jadwal detail acara pernikahan</CardDescription>
              </CardHeader>
              <form onSubmit={handleSaveEvent}>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Tipe Acara</label>
                    <Select
                      value={eventForm.type}
                      onValueChange={(val) => setEventForm({ ...eventForm, type: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih tipe acara" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AKAD">Akad Nikah</SelectItem>
                        <SelectItem value="RESEPSI">Resepsi Pernikahan</SelectItem>
                        <SelectItem value="NGUNDUH_MANTU">Ngunduh Mantu</SelectItem>
                        <SelectItem value="OTHER">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Nama/Judul Acara</label>
                    <Input
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      placeholder="e.g. Resepsi Pernikahan Jakarta"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Tanggal Acara</label>
                    <Input
                      type="date"
                      value={eventForm.date}
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Jam Mulai</label>
                      <Input
                        type="time"
                        value={eventForm.startTime}
                        onChange={(e) => setEventForm({ ...eventForm, startTime: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-500">Jam Selesai (Opsional)</label>
                      <Input
                        type="time"
                        value={eventForm.endTime}
                        onChange={(e) => setEventForm({ ...eventForm, endTime: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Zona Waktu</label>
                    <Select
                      value={eventForm.timezone}
                      onValueChange={(val) => setEventForm({ ...eventForm, timezone: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih zona waktu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Asia/Jakarta">WIB (Asia/Jakarta)</SelectItem>
                        <SelectItem value="Asia/Makassar">WITA (Asia/Makassar)</SelectItem>
                        <SelectItem value="Asia/Jayapura">WIT (Asia/Jayapura)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Lokasi / Gedung</label>
                    <Select
                      value={eventForm.venueId}
                      onValueChange={(val) => setEventForm({ ...eventForm, venueId: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Hubungkan dengan lokasi" />
                      </SelectTrigger>
                      <SelectContent>
                        {data.venues?.map((v: any) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Deskripsi / Catatan Tambahan</label>
                    <Textarea
                      value={eventForm.description}
                      onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                      placeholder="e.g. Diharapkan hadir menggunakan busana batik/nasional"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button type="submit" disabled={isPending} className="flex-1 bg-indigo-900 text-white">
                      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      <span>{selectedEventId ? "Update" : "Simpan"} Acara</span>
                    </Button>
                    {selectedEventId && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setSelectedEventId(null);
                          setEventForm({
                            type: "AKAD",
                            title: "",
                            date: "",
                            startTime: "",
                            endTime: "",
                            timezone: "Asia/Jakarta",
                            description: "",
                            venueId: "",
                          });
                        }}
                      >
                        Batal
                      </Button>
                    )}
                  </div>
                </CardContent>
              </form>
            </Card>

            {/* List */}
            <Card className="lg:col-span-2 border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-slate-800 text-base">Jadwal Terdaftar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.events?.length > 0 ? (
                  data.events.map((evt: any) => (
                    <div
                      key={evt.id}
                      className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex justify-between items-start gap-4 hover:border-slate-200 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">{evt.title}</span>
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-indigo-150 text-indigo-700 rounded-full">
                            {evt.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">
                          {new Date(evt.date).toLocaleDateString("id-ID", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                        <p className="text-xs text-slate-400">
                          Pukul {evt.startTime} - {evt.endTime || "Selesai"} {evt.timezone === "Asia/Jakarta" ? "WIB" : evt.timezone}
                        </p>
                        {evt.venue && (
                          <div className="flex items-center gap-1 text-xs text-indigo-650 mt-1 font-medium">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{evt.venue.name}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedEventId(evt.id);
                            setEventForm({
                              type: evt.type,
                              title: evt.title,
                              date: new Date(evt.date).toISOString().split("T")[0],
                              startTime: evt.startTime,
                              endTime: evt.endTime || "",
                              timezone: evt.timezone,
                              description: evt.description || "",
                              venueId: evt.venueId || "",
                            });
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          onClick={() => handleDeleteEvent(evt.id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 text-center py-8">Belum ada acara pernikahan terdaftar.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* VENUES TAB */}
        <TabsContent value="venues" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <Card className="lg:col-span-1 border-slate-200/80 shadow-sm h-fit">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <CardTitle className="text-slate-800 text-sm">
                  {selectedVenueId ? "Edit Gedung / Tempat" : "Tambah Gedung Baru"}
                </CardTitle>
                <CardDescription>Masukkan detail lokasi koordinat Maps</CardDescription>
              </CardHeader>
              <form onSubmit={handleSaveVenue}>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Nama Gedung / Tempat</label>
                    <Input
                      value={venueForm.name}
                      onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
                      placeholder="e.g. Ballroom Hotel Mulia"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Alamat Lengkap</label>
                    <Textarea
                      value={venueForm.address}
                      onChange={(e) => setVenueForm({ ...venueForm, address: e.target.value })}
                      placeholder="e.g. Jl. Asia Afrika, Senayan, Jakarta Selatan"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Google Maps URL</label>
                    <Input
                      value={venueForm.mapsUrl}
                      onChange={(e) => setVenueForm({ ...venueForm, mapsUrl: e.target.value })}
                      placeholder="e.g. https://maps.app.goo.gl/xyz"
                      required
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button type="submit" disabled={isPending} className="flex-1 bg-indigo-900 text-white">
                      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      <span>{selectedVenueId ? "Update" : "Simpan"} Lokasi</span>
                    </Button>
                    {selectedVenueId && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setSelectedVenueId(null);
                          setVenueForm({ name: "", address: "", mapsUrl: "" });
                        }}
                      >
                        Batal
                      </Button>
                    )}
                  </div>
                </CardContent>
              </form>
            </Card>

            {/* List */}
            <Card className="lg:col-span-2 border-slate-200/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-slate-800 text-base">Lokasi Terdaftar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.venues?.length > 0 ? (
                  data.venues.map((ven: any) => (
                    <div
                      key={ven.id}
                      className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex justify-between items-start gap-4 hover:border-slate-200 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <span className="font-semibold text-slate-800 block">{ven.name}</span>
                        <p className="text-xs text-slate-500 leading-relaxed">{ven.address}</p>
                        <a
                          href={ven.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium hover:underline"
                        >
                          <span>Buka Google Maps</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedVenueId(ven.id);
                            setVenueForm({
                              name: ven.name,
                              address: ven.address,
                              mapsUrl: ven.mapsUrl,
                            });
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          onClick={() => handleDeleteVenue(ven.id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 text-center py-8">Belum ada lokasi gedung terdaftar.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
