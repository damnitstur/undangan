import { getAnalytics } from "@/lib/actions/analytics";
import { 
  Users, 
  MessageSquare, 
  Image as ImageIcon, 
  Eye, 
  CheckCircle2, 
  XCircle,
  HelpCircle,
  Clock,
  ShieldAlert
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const data = await getAnalytics();

  const kpis = [
    { title: "Total Tamu", value: data.totalGuests, description: "Tamu terdaftar", icon: Users, color: "text-blue-600 bg-blue-50" },
    { title: "Total Ucapan", value: data.totalWishes, description: "Ucapan terkirim", icon: MessageSquare, color: "text-purple-600 bg-purple-50" },
    { title: "Total Galeri", value: data.totalGallery, description: "Foto diunggah", icon: ImageIcon, color: "text-amber-600 bg-amber-50" },
    { title: "Total Kunjungan", value: data.totalVisits, description: "Kunjungan halaman", icon: Eye, color: "text-indigo-600 bg-indigo-50" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-3xl p-8 text-white shadow-lg shadow-indigo-600/10">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Selamat Datang di Panel Control Admin!</h2>
        <p className="text-violet-100 text-sm max-w-xl leading-relaxed">
          Kelola seluruh detail undangan pernikahan digital Anda di sini. Mulai dari data mempelai, jadwal acara, galeri foto, hingga melacak kunjungan tamu undangan secara real-time.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title} className="border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{kpi.title}</span>
                  <div className="text-2xl font-bold text-slate-800">{kpi.value}</div>
                  <span className="text-xs text-slate-400 block">{kpi.description}</span>
                </div>
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${kpi.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* RSVP Stats Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 border-slate-200/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-slate-800 text-base">Statistik RSVP Kehadiran</CardTitle>
            <CardDescription>Ringkasan konfirmasi dari tamu</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <div>
                  <span className="font-semibold text-emerald-950 text-sm block">Hadir</span>
                  <span className="text-xs text-emerald-600">{data.rsvpHadir} orang dikonfirmasi</span>
                </div>
              </div>
              <div className="text-xl font-bold text-emerald-950">{data.rsvpHadir}</div>
            </div>

            <div className="flex justify-between items-center p-3.5 bg-rose-50 rounded-2xl border border-rose-100">
              <div className="flex items-center gap-3">
                <XCircle className="h-5 w-5 text-rose-600" />
                <div>
                  <span className="font-semibold text-rose-950 text-sm block">Tidak Hadir</span>
                  <span className="text-xs text-rose-600">{data.rsvpTidakHadir} tamu berhalangan</span>
                </div>
              </div>
              <div className="text-xl font-bold text-rose-950">{data.rsvpTidakHadir}</div>
            </div>

            <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-3">
                <HelpCircle className="h-5 w-5 text-slate-500" />
                <div>
                  <span className="font-semibold text-slate-850 text-sm block">Pending / Belum Respon</span>
                  <span className="text-xs text-slate-500">{data.rsvpPending} tamu belum menjawab</span>
                </div>
              </div>
              <div className="text-xl font-bold text-slate-850">{data.rsvpPending}</div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Visits Log */}
        <Card className="lg:col-span-2 border-slate-200/80 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-slate-800 text-base">Kunjungan Terakhir Tamu</CardTitle>
              <CardDescription>Pelacakan kunjungan tamu secara real-time</CardDescription>
            </div>
            <Clock className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-450 uppercase">
                    <th className="pb-3 font-semibold">Tamu</th>
                    <th className="pb-3 font-semibold">Kategori</th>
                    <th className="pb-3 font-semibold">Waktu</th>
                    <th className="pb-3 font-semibold text-right">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm text-slate-600">
                  {data.recentLogs.length > 0 ? (
                    data.recentLogs.map((log: any) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 font-medium text-slate-800">{log.guestName}</td>
                        <td className="py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                            log.guestCategory === "VIP" 
                              ? "bg-amber-100 text-amber-700" 
                              : log.guestCategory === "KELUARGA"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-slate-100 text-slate-700"
                          }`}>
                            {log.guestCategory}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-slate-400">
                          {formatDistanceToNow(new Date(log.visitedAt), { addSuffix: true, locale: id })}
                        </td>
                        <td className="py-3 text-right text-xs font-mono text-slate-400">{log.ipAddress}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-400 text-sm">
                        Belum ada riwayat kunjungan tamu.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security logs */}
      <Card className="border-slate-200/80 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-slate-800 text-base">Aktivitas Sistem / Audit Log</CardTitle>
            <CardDescription>Pelacakan aktivitas admin terakhir demi keamanan</CardDescription>
          </div>
          <ShieldAlert className="h-4 w-4 text-slate-400" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.auditLogs.length > 0 ? (
              data.auditLogs.map((log: any) => (
                <div key={log.id} className="flex justify-between items-start text-sm border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                  <div className="space-y-1">
                    <span className="font-semibold text-slate-700 block">{log.action}</span>
                    <span className="text-slate-500 text-xs">{log.description}</span>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <span className="block font-medium text-slate-500">{log.userName}</span>
                    <span>{formatDistanceToNow(new Date(log.createdAt), { addSuffix: true, locale: id })}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">Belum ada aktivitas audit log.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
