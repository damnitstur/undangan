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
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const data = await getAnalytics();

  const kpis = [
    { title: "Total Tamu", value: data.totalGuests, description: "Tamu terdaftar", icon: Users },
    { title: "Total Ucapan", value: data.totalWishes, description: "Ucapan terkirim", icon: MessageSquare },
    { title: "Total Galeri", value: data.totalGallery, description: "Foto diunggah", icon: ImageIcon },
    { title: "Total Kunjungan", value: data.totalVisits, description: "Kunjungan halaman", icon: Eye },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-violet-600 via-violet-650 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-indigo-600/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
        <h2 className="text-xl sm:text-3xl font-bold tracking-tight mb-2 relative z-10">Selamat Datang di Panel Control Admin!</h2>
        <p className="text-violet-100 text-xs sm:text-sm max-w-xl leading-relaxed relative z-10">
          Kelola seluruh detail undangan pernikahan digital Anda di sini. Mulai dari data mempelai, jadwal acara, galeri foto, hingga melacak kunjungan tamu undangan secara real-time.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title} className="overflow-hidden border-slate-200 bg-white hover:border-violet-500/20 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 rounded-2xl group">
              <CardContent className="p-5 sm:p-6 flex items-center justify-between">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-450 uppercase tracking-wider block">{kpi.title}</span>
                  <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{kpi.value}</div>
                  <span className="text-xs text-slate-400 block">{kpi.description}</span>
                </div>
                <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl flex items-center justify-center bg-slate-50 border border-slate-100 text-slate-650 group-hover:bg-violet-50 group-hover:text-violet-600 transition-colors shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* RSVP Stats Chart & Recent Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RSVP Stats Card */}
        <Card className="lg:col-span-1 border-slate-200 shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle className="text-slate-800 text-base">Statistik RSVP Kehadiran</CardTitle>
            <CardDescription>Ringkasan konfirmasi dari tamu</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="flex justify-between items-center p-3.5 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-800 text-sm block">Hadir</span>
                  <span className="text-[11px] text-slate-500 block leading-tight">{data.rsvpHadir} orang dikonfirmasi</span>
                </div>
              </div>
              <div className="text-lg font-bold text-slate-900">{data.rsvpHadir}</div>
            </div>

            <div className="flex justify-between items-center p-3.5 bg-rose-500/5 rounded-2xl border border-rose-500/10">
              <div className="flex items-center gap-3">
                <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-800 text-sm block">Tidak Hadir</span>
                  <span className="text-[11px] text-slate-500 block leading-tight">{data.rsvpTidakHadir} tamu berhalangan</span>
                </div>
              </div>
              <div className="text-lg font-bold text-slate-900">{data.rsvpTidakHadir}</div>
            </div>

            <div className="flex justify-between items-center p-3.5 bg-slate-500/5 rounded-2xl border border-slate-500/10">
              <div className="flex items-center gap-3">
                <HelpCircle className="h-5 w-5 text-slate-550 shrink-0" />
                <div>
                  <span className="font-semibold text-slate-800 text-sm block">Belum Respon</span>
                  <span className="text-[11px] text-slate-500 block leading-tight">{data.rsvpPending} tamu belum menjawab</span>
                </div>
              </div>
              <div className="text-lg font-bold text-slate-900">{data.rsvpPending}</div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Visits Log */}
        <Card className="lg:col-span-2 border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <CardTitle className="text-slate-800 text-base">Kunjungan Terakhir Tamu</CardTitle>
              <CardDescription>Pelacakan kunjungan tamu secara real-time</CardDescription>
            </div>
            <Clock className="h-4 w-4 text-slate-400 shrink-0" />
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 border-b border-slate-100">
                  <TableHead className="font-semibold text-xs text-slate-450 uppercase h-11 pl-6">Tamu</TableHead>
                  <TableHead className="font-semibold text-xs text-slate-450 uppercase h-11">Kategori</TableHead>
                  <TableHead className="font-semibold text-xs text-slate-450 uppercase h-11">Waktu</TableHead>
                  <TableHead className="font-semibold text-xs text-slate-450 uppercase h-11 text-right pr-6">IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentLogs.length > 0 ? (
                  data.recentLogs.map((log: any) => (
                    <TableRow key={log.id} className="hover:bg-slate-50/40 border-b border-slate-100 last:border-b-0">
                      <TableCell className="font-medium text-slate-800 py-3 pl-6">{log.guestName}</TableCell>
                      <TableCell className="py-3">
                        <Badge 
                          className={`h-5 text-[10px] uppercase font-bold rounded-full ${
                            log.guestCategory === "VIP" 
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500/15" 
                              : log.guestCategory === "KELUARGA"
                              ? "bg-blue-500/10 text-blue-600 border-blue-500/20 hover:bg-blue-500/15"
                              : "bg-slate-500/10 text-slate-600 border-slate-500/20 hover:bg-slate-500/15"
                          }`}
                        >
                          {log.guestCategory}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-3 text-xs text-slate-450">
                        {formatDistanceToNow(new Date(log.visitedAt), { addSuffix: true, locale: id })}
                      </TableCell>
                      <TableCell className="py-3 text-right text-xs font-mono text-slate-450 pr-6">{log.ipAddress}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-slate-400 text-sm">
                      Belum ada riwayat kunjungan tamu.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Security Logs */}
      <Card className="border-slate-200 shadow-sm rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <CardTitle className="text-slate-800 text-base">Aktivitas Sistem / Audit Log</CardTitle>
            <CardDescription>Pelacakan aktivitas admin terakhir demi keamanan</CardDescription>
          </div>
          <ShieldAlert className="h-4 w-4 text-slate-450 shrink-0" />
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {data.auditLogs.length > 0 ? (
              data.auditLogs.map((log: any) => (
                <div key={log.id} className="flex flex-col sm:flex-row justify-between sm:items-start text-sm border-b border-slate-100 pb-3.5 last:border-0 last:pb-0 gap-1.5 sm:gap-4">
                  <div className="space-y-1">
                    <span className="font-semibold text-slate-700 block">{log.action}</span>
                    <span className="text-slate-500 text-xs block leading-relaxed">{log.description}</span>
                  </div>
                  <div className="text-left sm:text-right text-xs text-slate-400 shrink-0">
                    <span className="block font-semibold text-slate-650 mb-0.5">{log.userName}</span>
                    <span className="flex items-center sm:justify-end gap-1 text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true, locale: id })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-450 text-center py-6">Belum ada aktivitas audit log.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
