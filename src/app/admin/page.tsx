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
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title} className="hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
              <CardContent className="p-4 sm:p-6 flex items-center justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider block">{kpi.title}</span>
                  <div className="text-xl sm:text-3xl font-bold tracking-tight text-foreground">{kpi.value}</div>
                  <span className="text-[10px] sm:text-xs text-muted-foreground block truncate">{kpi.description}</span>
                </div>
                <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl flex items-center justify-center bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors shrink-0">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* RSVP Stats & Recent Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RSVP Stats */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Statistik RSVP Kehadiran</CardTitle>
            <CardDescription>Ringkasan konfirmasi dari tamu</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { icon: CheckCircle2, label: "Hadir", sub: "orang dikonfirmasi", count: data.rsvpHadir, color: "text-green-600", bg: "bg-green-500/5", border: "border-green-500/10" },
              { icon: XCircle, label: "Tidak Hadir", sub: "tamu berhalangan", count: data.rsvpTidakHadir, color: "text-destructive", bg: "bg-destructive/5", border: "border-destructive/10" },
              { icon: HelpCircle, label: "Belum Respon", sub: "tamu belum menjawab", count: data.rsvpPending, color: "text-muted-foreground", bg: "bg-muted/50", border: "border-border" },
            ].map(({ icon: Icon, label, sub, count, color, bg, border }) => (
              <div key={label} className={`flex justify-between items-center p-3.5 ${bg} rounded-xl border ${border}`}>
                <div className="flex items-center gap-3">
                  <Icon className={`h-5 w-5 ${color} shrink-0`} />
                  <div>
                    <span className="font-semibold text-foreground text-sm block">{label}</span>
                    <span className="text-[11px] text-muted-foreground block leading-tight">{count} {sub}</span>
                  </div>
                </div>
                <div className={`text-lg font-bold ${color}`}>{count}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Visits — responsive: table on desktop, cards on mobile */}
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div>
              <CardTitle className="text-base">Kunjungan Terakhir Tamu</CardTitle>
              <CardDescription>Pelacakan kunjungan tamu secara real-time</CardDescription>
            </div>
            <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="p-0">
            {data.recentLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada riwayat kunjungan tamu.</p>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden sm:block">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase hover:bg-transparent">
                        <th className="py-3 px-6 font-semibold">Tamu</th>
                        <th className="py-3 font-semibold">Kategori</th>
                        <th className="py-3 font-semibold">Waktu</th>
                        <th className="py-3 pr-6 font-semibold text-right">IP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-sm">
                      {data.recentLogs.map((log: any) => (
                        <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                          <td className="py-3 pl-6 font-medium text-foreground">{log.guestName}</td>
                          <td className="py-3">
                            <Badge variant="secondary" className="text-[10px] uppercase font-bold">{log.guestCategory}</Badge>
                          </td>
                          <td className="py-3 text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(log.visitedAt), { addSuffix: true, locale: id })}
                          </td>
                          <td className="py-3 pr-6 text-right text-xs font-mono text-muted-foreground">{log.ipAddress}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile card list */}
                <div className="flex flex-col divide-y divide-border sm:hidden">
                  {data.recentLogs.map((log: any) => (
                    <div key={log.id} className="p-4 flex justify-between items-start gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <span className="font-semibold text-foreground text-sm block truncate">{log.guestName}</span>
                        <Badge variant="secondary" className="text-[9px] uppercase font-bold">{log.guestCategory}</Badge>
                      </div>
                      <div className="text-right shrink-0 space-y-0.5">
                        <span className="block text-xs font-mono text-muted-foreground">{log.ipAddress}</span>
                        <span className="block text-[10px] text-muted-foreground">
                          {formatDistanceToNow(new Date(log.visitedAt), { addSuffix: true, locale: id })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Audit Logs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
          <div>
            <CardTitle className="text-base">Aktivitas Sistem / Audit Log</CardTitle>
            <CardDescription>Pelacakan aktivitas admin terakhir demi keamanan</CardDescription>
          </div>
          <ShieldAlert className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {data.auditLogs.length > 0 ? (
              data.auditLogs.map((log: any) => (
                <div key={log.id} className="flex flex-col sm:flex-row justify-between sm:items-start text-sm border-b border-border pb-3.5 last:border-0 last:pb-0 gap-1.5 sm:gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="font-semibold text-foreground block">{log.action}</span>
                    <span className="text-muted-foreground text-xs block leading-relaxed">{log.description}</span>
                  </div>
                  <div className="text-left sm:text-right text-xs text-muted-foreground shrink-0">
                    <span className="block font-semibold text-foreground mb-0.5">{log.userName}</span>
                    <span className="flex items-center sm:justify-end gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true, locale: id })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">Belum ada aktivitas audit log.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
