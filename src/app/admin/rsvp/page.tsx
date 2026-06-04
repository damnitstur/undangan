"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { getRSVPs } from "@/lib/actions/rsvp";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, CheckCircle, XCircle, Users } from "lucide-react";

export default function RSVPAdminPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: rsvps = [], isLoading } = useQuery({
    queryKey: ["admin-rsvps"],
    queryFn: getRSVPs,
  });

  const filteredRsvps = rsvps.filter((r: any) =>
    !searchTerm ||
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.notes && r.notes.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalHadir = rsvps.reduce((acc: number, curr: any) => (curr.status === "HADIR" ? acc + curr.guestsCount : acc), 0);
  const totalTidakHadir = rsvps.filter((r: any) => r.status === "TIDAK_HADIR").length;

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
          <Users className="h-5 w-5 text-primary" />
          <span>Konfirmasi Kehadiran RSVP</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Daftar respon konfirmasi kehadiran tamu undangan beserta jumlah pax dan catatan kaki</p>
      </div>

      {/* Aggregate metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Total Tamu Hadir</span>
              <div className="text-2xl font-bold text-foreground mt-1">{totalHadir} Pax</div>
              <span className="text-xs text-muted-foreground mt-0.5 block">Telah dikonfirmasi akan datang</span>
            </div>
            <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600 shrink-0">
              <CheckCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Total Tidak Hadir</span>
              <div className="text-2xl font-bold text-foreground mt-1">{totalTidakHadir} Orang</div>
              <span className="text-xs text-muted-foreground mt-0.5 block">Tamu berhalangan menghadiri</span>
            </div>
            <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive shrink-0">
              <XCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-base">Semua Log RSVP ({filteredRsvps.length})</CardTitle>
              <CardDescription>Respon kehadiran dari formulir publik</CardDescription>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Cari nama atau ucapan..." className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredRsvps.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Belum ada log RSVP terdaftar.</p>
          ) : (
            <>
              {/* Desktop Table — hidden on mobile */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                      <th className="pb-3 font-semibold">Tamu</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Jumlah Pax</th>
                      <th className="pb-3 font-semibold">Catatan</th>
                      <th className="pb-3 font-semibold text-right">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-sm text-foreground">
                    {filteredRsvps.map((rsvp: any) => (
                      <tr key={rsvp.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3 font-semibold text-foreground">
                          {rsvp.name}
                          {rsvp.guest?.category && (
                            <Badge variant="secondary" className="ml-2 text-[9px]">{rsvp.guest.category}</Badge>
                          )}
                        </td>
                        <td className="py-3">
                          <Badge
                            variant="outline"
                            className={rsvp.status === "HADIR"
                              ? "text-green-700 border-green-200 bg-green-50"
                              : "text-destructive border-destructive/20 bg-destructive/5"}
                          >
                            {rsvp.status === "HADIR" ? "Hadir" : "Tidak Hadir"}
                          </Badge>
                        </td>
                        <td className="py-3 text-muted-foreground">{rsvp.status === "HADIR" ? `${rsvp.guestsCount} Orang` : "—"}</td>
                        <td className="py-3 max-w-[200px] truncate text-xs text-muted-foreground" title={rsvp.notes || ""}>{rsvp.notes || "—"}</td>
                        <td className="py-3 text-right text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(rsvp.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List — shown only on mobile */}
              <div className="flex flex-col gap-3 md:hidden">
                {filteredRsvps.map((rsvp: any) => (
                  <div key={rsvp.id} className="p-4 border border-border rounded-xl bg-muted/30 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-semibold text-foreground text-sm">{rsvp.name}</span>
                        {rsvp.guest?.category && (
                          <Badge variant="secondary" className="ml-2 text-[9px]">{rsvp.guest.category}</Badge>
                        )}
                      </div>
                      <Badge
                        variant="outline"
                        className={`shrink-0 ${rsvp.status === "HADIR"
                          ? "text-green-700 border-green-200 bg-green-50"
                          : "text-destructive border-destructive/20 bg-destructive/5"}`}
                      >
                        {rsvp.status === "HADIR" ? "Hadir" : "Tidak Hadir"}
                      </Badge>
                    </div>
                    {rsvp.status === "HADIR" && (
                      <p className="text-xs text-muted-foreground">Jumlah: <span className="font-semibold text-foreground">{rsvp.guestsCount} Orang</span></p>
                    )}
                    {rsvp.notes && (
                      <p className="text-xs text-muted-foreground italic">"{rsvp.notes}"</p>
                    )}
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(rsvp.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
