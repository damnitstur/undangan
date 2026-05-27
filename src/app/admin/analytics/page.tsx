import { getAnalytics } from "@/lib/actions/analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Users, Laptop, Phone, HelpCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const data = await getAnalytics();

  const totalVisits = data.totalVisits;
  const totalGuests = data.totalGuests;
  const visitRatio = totalGuests > 0 ? ((totalVisits / totalGuests) * 100).toFixed(1) : "0";

  let mobileCount = 0, desktopCount = 0, otherCount = 0;
  data.recentLogs.forEach((log: any) => {
    const ua = log.userAgent.toLowerCase();
    if (ua.includes("mobi") || ua.includes("iphone") || ua.includes("android")) mobileCount++;
    else if (ua.includes("windows") || ua.includes("macintosh") || ua.includes("linux")) desktopCount++;
    else otherCount++;
  });

  const totalLogs = data.recentLogs.length || 1;
  const mobilePct = ((mobileCount / totalLogs) * 100).toFixed(0);
  const desktopPct = ((desktopCount / totalLogs) * 100).toFixed(0);
  const otherPct = ((otherCount / totalLogs) * 100).toFixed(0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Eye className="h-5 w-5 text-primary" />
          <span>Analisis Kunjungan & Undangan</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">Pantau statistik kunjungan tamu secara berkala serta identifikasi perangkat browser yang digunakan</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: "Rasio Kunjungan", value: `${visitRatio}%`, sub: "Kunjungan vs Total Tamu", icon: Users },
          { label: "Kunjungan Mobile", value: `${mobilePct}%`, sub: "Mayoritas menggunakan smartphone", icon: Phone },
          { label: "Kunjungan Desktop", value: `${desktopPct}%`, sub: "Melalui desktop browser", icon: Laptop },
        ].map(({ label, value, sub, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
                <div className="text-2xl font-bold text-foreground">{value}</div>
                <span className="text-xs text-muted-foreground block">{sub}</span>
              </div>
              <div className="h-12 w-12 rounded-xl flex items-center justify-center text-primary bg-primary/10 shrink-0">
                <Icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device breakdown */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-base">Breakdown Perangkat</CardTitle>
            <CardDescription>Estimasi sebaran gawai pengunjung</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {[
              { label: "Mobile / Smartphone", icon: Phone, pct: mobilePct, color: "bg-primary" },
              { label: "Desktop / Laptop", icon: Laptop, pct: desktopPct, color: "bg-chart-2" },
              { label: "Perangkat Lainnya", icon: HelpCircle, pct: otherPct, color: "bg-muted-foreground" },
            ].map(({ label, icon: Icon, pct, color }) => (
              <div key={label} className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-foreground">
                  <span className="flex items-center gap-1.5"><Icon className="h-3.5 w-3.5 text-muted-foreground" />{label}</span>
                  <span>{pct}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className={`${color} h-2 rounded-full`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Detailed Logs — responsive */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Riwayat Kunjungan Pengunjung</CardTitle>
            <CardDescription>Detail user-agent dan IP pelacakan logs</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {data.recentLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6 px-6">Belum ada data kunjungan.</p>
            ) : (
              <>
                {/* Desktop: full log with user agent */}
                <div className="hidden sm:block">
                  <div className="divide-y divide-border">
                    {data.recentLogs.map((log: any) => (
                      <div key={log.id} className="flex justify-between items-start text-xs p-4 gap-4">
                        <div className="space-y-1 min-w-0">
                          <span className="font-semibold text-foreground block">{log.guestName}</span>
                          <span className="text-muted-foreground block font-mono text-[10px] max-w-sm truncate" title={log.userAgent}>{log.userAgent}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="block font-semibold text-foreground font-mono">{log.ipAddress}</span>
                          <span className="text-muted-foreground">{formatDistanceToNow(new Date(log.visitedAt), { addSuffix: true, locale: id })}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mobile: simplified card */}
                <div className="flex flex-col divide-y divide-border sm:hidden">
                  {data.recentLogs.map((log: any) => (
                    <div key={log.id} className="p-4 flex justify-between items-start gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <span className="font-semibold text-foreground text-sm block truncate">{log.guestName}</span>
                        <span className="text-[10px] text-muted-foreground block font-mono truncate max-w-[160px]">{log.ipAddress}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0 text-right">
                        {formatDistanceToNow(new Date(log.visitedAt), { addSuffix: true, locale: id })}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
