"use client";

import { useEffect, useState, useTransition } from "react";
import { getRSVPs } from "@/lib/actions/rsvp";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Search, CheckCircle, XCircle, Users } from "lucide-react";

export default function RSVPAdminPage() {
  const [rsvps, setRsvps] = useState<any[]>([]);
  const [filteredRsvps, setFilteredRsvps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const loadData = async () => {
    setLoading(true);
    const res = await getRSVPs();
    setRsvps(res);
    setFilteredRsvps(res);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync Search
  useEffect(() => {
    if (searchTerm) {
      setFilteredRsvps(
        rsvps.filter(
          (r) =>
            r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (r.notes && r.notes.toLowerCase().includes(searchTerm.toLowerCase()))
        )
      );
    } else {
      setFilteredRsvps(rsvps);
    }
  }, [searchTerm, rsvps]);

  // Aggregates
  const totalHadir = rsvps.reduce((acc, curr) => (curr.status === "HADIR" ? acc + curr.guestsCount : acc), 0);
  const totalTidakHadir = rsvps.filter((r) => r.status === "TIDAK_HADIR").length;

  if (loading && rsvps.length === 0) {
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
          <Users className="h-5 w-5 text-indigo-600" />
          <span>Konfirmasi Kehadiran RSVP</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Daftar respon konfirmasi kehadiran tamu undangan beserta jumlah pax dan ucapan catatan kaki</p>
      </div>

      {/* Aggregate metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Card className="border-slate-200/80 shadow-sm bg-emerald-50/20 border-emerald-100/50">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Tamu Hadir</span>
              <div className="text-2xl font-bold text-emerald-950 mt-1">{totalHadir} Pax</div>
              <span className="text-xs text-slate-400 mt-0.5 block">Telah dikonfirmasi akan datang</span>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
              <CheckCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm bg-rose-50/20 border-rose-100/50">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Tidak Hadir</span>
              <div className="text-2xl font-bold text-rose-950 mt-1">{totalTidakHadir} Orang</div>
              <span className="text-xs text-slate-400 mt-0.5 block">Tamu berhalangan menghadiri</span>
            </div>
            <div className="h-12 w-12 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
              <XCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200/80 shadow-sm">
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-slate-800 text-base">Semua Log RSVP ({filteredRsvps.length})</CardTitle>
              <CardDescription>Respon kehadiran dari formulir publik</CardDescription>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama atau ucapan..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase">
                  <th className="pb-3 font-semibold">Tamu</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Jumlah Pax</th>
                  <th className="pb-3 font-semibold">Catatan / Pesan</th>
                  <th className="pb-3 font-semibold text-right">Tanggal Masuk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm text-slate-650">
                {filteredRsvps.length > 0 ? (
                  filteredRsvps.map((rsvp) => (
                    <tr key={rsvp.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="py-4 font-semibold text-slate-800">
                        {rsvp.name}
                        {rsvp.guest?.category && (
                          <span className="ml-2 inline-flex px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded text-[9px] uppercase font-bold">
                            {rsvp.guest.category}
                          </span>
                        )}
                      </td>
                      <td className="py-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                          rsvp.status === "HADIR"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}>
                          {rsvp.status === "HADIR" ? "Hadir" : "Tidak Hadir"}
                        </span>
                      </td>
                      <td className="py-4 font-medium">{rsvp.status === "HADIR" ? `${rsvp.guestsCount} Orang` : "-"}</td>
                      <td className="py-4 max-w-xs truncate text-xs text-slate-500" title={rsvp.notes || ""}>
                        {rsvp.notes || "-"}
                      </td>
                      <td className="py-4 text-right text-xs text-slate-400">
                        {new Date(rsvp.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 text-sm">
                      Belum ada log RSVP terdaftar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
