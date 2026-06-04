"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { getWeddingSettings, saveVenue, deleteVenue, saveEvent, deleteEvent } from "@/lib/actions/settings";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Calendar, MapPin, Trash, Loader2, Save, ExternalLink } from "lucide-react";

const BLANK_EVENT = { type: "AKAD" as any, title: "", date: "", startTime: "", endTime: "", timezone: "Asia/Jakarta", description: "", venueId: "" };
const BLANK_VENUE = { name: "", address: "", mapsUrl: "" };

export default function SchedulePage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("events");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({ ...BLANK_EVENT });
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [venueForm, setVenueForm] = useState({ ...BLANK_VENUE });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: getWeddingSettings,
  });

  const saveVenueMutation = useMutation({
    mutationFn: (v: any) => saveVenue(selectedVenueId, v),
    onSuccess: (res) => {
      if (res.success) { toast.success("Lokasi berhasil disimpan!"); setVenueForm({ ...BLANK_VENUE }); setSelectedVenueId(null); queryClient.invalidateQueries({ queryKey: ["admin-settings"] }); }
      else toast.error("Gagal menyimpan lokasi");
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const deleteVenueMutation = useMutation({
    mutationFn: deleteVenue,
    onSuccess: (res) => {
      if (res.success) { toast.success("Lokasi berhasil dihapus!"); queryClient.invalidateQueries({ queryKey: ["admin-settings"] }); }
      else toast.error("Gagal menghapus lokasi");
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const saveEventMutation = useMutation({
    mutationFn: (ev: any) => saveEvent(selectedEventId, ev),
    onSuccess: (res) => {
      if (res.success) { toast.success("Acara berhasil disimpan!"); setEventForm({ ...BLANK_EVENT }); setSelectedEventId(null); queryClient.invalidateQueries({ queryKey: ["admin-settings"] }); }
      else toast.error("Gagal menyimpan acara");
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const deleteEventMutation = useMutation({
    mutationFn: deleteEvent,
    onSuccess: (res) => {
      if (res.success) { toast.success("Acara berhasil dihapus!"); queryClient.invalidateQueries({ queryKey: ["admin-settings"] }); }
      else toast.error("Gagal menghapus acara");
    },
    onError: (err: any) => toast.error(`Kesalahan sistem: ${err.message}`),
  });

  const isPending = saveVenueMutation.isPending || deleteVenueMutation.isPending || saveEventMutation.isPending || deleteEventMutation.isPending;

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
          <Calendar className="h-5 w-5 text-primary" />
          <span>Informasi Acara & Lokasi</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Kelola jadwal prosesi pernikahan dan titik Google Maps lokasi acara</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 max-w-md">
          <TabsTrigger value="events">Jadwal Acara</TabsTrigger>
          <TabsTrigger value="venues">Lokasi Gedung / Tempat</TabsTrigger>
        </TabsList>

        {/* EVENTS TAB */}
        <TabsContent value="events" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 h-fit">
              <CardHeader className="border-b">
                <CardTitle className="text-sm">{selectedEventId ? "Edit Acara" : "Tambah Acara Baru"}</CardTitle>
                <CardDescription>Masukkan jadwal detail acara pernikahan</CardDescription>
              </CardHeader>
              <form onSubmit={(e) => { e.preventDefault(); saveEventMutation.mutate(eventForm); }}>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Tipe Acara</label>
                    <Select value={eventForm.type} onValueChange={(val) => setEventForm({ ...eventForm, type: val })}>
                      <SelectTrigger className='w-full'><SelectValue placeholder="Pilih tipe acara" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AKAD">Akad Nikah</SelectItem>
                        <SelectItem value="RESEPSI">Resepsi Pernikahan</SelectItem>
                        <SelectItem value="NGUNDUH_MANTU">Ngunduh Mantu</SelectItem>
                        <SelectItem value="OTHER">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Nama/Judul Acara</label>
                    <Input value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} placeholder="e.g. Resepsi Pernikahan Jakarta" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Tanggal Acara</label>
                    <Input type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground">Jam Mulai</label>
                      <Input type="time" value={eventForm.startTime} onChange={(e) => setEventForm({ ...eventForm, startTime: e.target.value })} required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground">Jam Selesai (Opsional)</label>
                      <Input type="time" value={eventForm.endTime} onChange={(e) => setEventForm({ ...eventForm, endTime: e.target.value })} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Zona Waktu</label>
                    <Select value={eventForm.timezone} onValueChange={(val) => setEventForm({ ...eventForm, timezone: val })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Asia/Jakarta">WIB (Asia/Jakarta)</SelectItem>
                        <SelectItem value="Asia/Makassar">WITA (Asia/Makassar)</SelectItem>
                        <SelectItem value="Asia/Jayapura">WIT (Asia/Jayapura)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Lokasi / Gedung</label>
                    <Select value={eventForm.venueId} onValueChange={(val) => setEventForm({ ...eventForm, venueId: val })}>
                      <SelectTrigger><SelectValue placeholder="Hubungkan dengan lokasi" /></SelectTrigger>
                      <SelectContent>
                        {data?.venues?.map((v: any) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Deskripsi / Catatan Tambahan</label>
                    <Textarea value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} placeholder="e.g. Diharapkan hadir menggunakan busana batik/nasional" />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button type="submit" disabled={isPending} className="flex-1">
                      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      <span>{selectedEventId ? "Update" : "Simpan"} Acara</span>
                    </Button>
                    {selectedEventId && (
                      <Button type="button" variant="ghost" onClick={() => { setSelectedEventId(null); setEventForm({ ...BLANK_EVENT }); }}>Batal</Button>
                    )}
                  </div>
                </CardContent>
              </form>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-base">Jadwal Terdaftar</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {data?.events && data.events.length > 0 ? (
                  data.events.map((evt: any) => (
                    <div key={evt.id} className="p-4 border border-border rounded-xl bg-muted/30 flex justify-between items-start gap-4 hover:bg-muted/50 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{evt.title}</span>
                          <Badge variant="secondary" className="text-[10px]">{evt.type}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium">
                          {new Date(evt.date).toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Pukul {evt.startTime} — {evt.endTime || "Selesai"} {evt.timezone === "Asia/Jakarta" ? "WIB" : evt.timezone}
                        </p>
                        {evt.venue && (
                          <div className="flex items-center gap-1 text-xs text-primary mt-1 font-medium">
                            <MapPin className="h-3 w-3 shrink-0" /><span>{evt.venue.name}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedEventId(evt.id); setEventForm({ type: evt.type, title: evt.title, date: new Date(evt.date).toISOString().split("T")[0], startTime: evt.startTime, endTime: evt.endTime || "", timezone: evt.timezone, description: evt.description || "", venueId: evt.venueId || "" }); }}>Edit</Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { if (confirm("Hapus acara ini?")) deleteEventMutation.mutate(evt.id); }}>
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">Belum ada acara pernikahan terdaftar.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* VENUES TAB */}
        <TabsContent value="venues" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 h-fit">
              <CardHeader className="border-b">
                <CardTitle className="text-sm">{selectedVenueId ? "Edit Gedung / Tempat" : "Tambah Gedung Baru"}</CardTitle>
                <CardDescription>Masukkan detail lokasi koordinat Maps</CardDescription>
              </CardHeader>
              <form onSubmit={(e) => { e.preventDefault(); saveVenueMutation.mutate(venueForm); }}>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Nama Gedung / Tempat</label>
                    <Input value={venueForm.name} onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })} placeholder="e.g. Ballroom Hotel Mulia" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Alamat Lengkap</label>
                    <Textarea value={venueForm.address} onChange={(e) => setVenueForm({ ...venueForm, address: e.target.value })} placeholder="e.g. Jl. Asia Afrika, Senayan, Jakarta Selatan" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Google Maps URL</label>
                    <Input value={venueForm.mapsUrl} onChange={(e) => setVenueForm({ ...venueForm, mapsUrl: e.target.value })} placeholder="e.g. https://maps.app.goo.gl/xyz" required />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button type="submit" disabled={isPending} className="flex-1">
                      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      <span>{selectedVenueId ? "Update" : "Simpan"} Lokasi</span>
                    </Button>
                    {selectedVenueId && (
                      <Button type="button" variant="ghost" onClick={() => { setSelectedVenueId(null); setVenueForm({ ...BLANK_VENUE }); }}>Batal</Button>
                    )}
                  </div>
                </CardContent>
              </form>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-base">Lokasi Terdaftar</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {data?.venues && data.venues.length > 0 ? (
                  data.venues.map((ven: any) => (
                    <div key={ven.id} className="p-4 border border-border rounded-xl bg-muted/30 flex justify-between items-start gap-4 hover:bg-muted/50 transition-colors">
                      <div className="space-y-1.5">
                        <span className="font-semibold text-foreground block">{ven.name}</span>
                        <p className="text-xs text-muted-foreground leading-relaxed">{ven.address}</p>
                        <a href={ven.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline">
                          <span>Buka Google Maps</span><ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedVenueId(ven.id); setVenueForm({ name: ven.name, address: ven.address, mapsUrl: ven.mapsUrl }); }}>Edit</Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { if (confirm("Hapus lokasi ini?")) deleteVenueMutation.mutate(ven.id); }}>
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">Belum ada lokasi gedung terdaftar.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
