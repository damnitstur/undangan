import { getAnalytics } from "@/lib/actions/analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Clock, Users, Laptop, Phone, HelpCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const data = await getAnalytics();

  // Simple analytics logic for mock metrics
  const totalVisits = data.totalVisits;
  const totalGuests = data.totalGuests;
  const visitRatio = totalGuests > 0 ? ((totalVisits / totalGuests) * 100).toFixed(1) : "0";

  // Parse User Agents to devices (simplified)
  let mobileCount = 0;
  let desktopCount = 0;
  let otherCount = 0;

  data.recentLogs.forEach((log: any) => {
    const ua = log.userAgent.toLowerCase();
    if (ua.includes("mobi") || ua.includes("iphone") || ua.includes("android")) {
      mobileCount++;
    } else if (ua.includes("windows") || ua.includes("macintosh") || ua.includes("linux")) {
      desktopCount++;
    } else {
      otherCount++;
    }
  });

  const totalLogs = data.recentLogs.length || 1;
  const mobilePct = ((mobileCount / totalLogs) * 100).toFixed(0);
  const desktopPct = ((desktopCount / totalLogs) * 100).toFixed(0);
  const otherPct = ((otherCount / totalLogs) * 100).toFixed(0);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Eye className="h-5 w-5 text-indigo-650" />
          <span>Analisis Kunjungan & Undangan</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Pantau statistik kunjungan tamu secara berkala serta identifikasi perangkat browser yang digunakan</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="border-slate-200/80 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Rasio Kunjungan</span>
              <div className="text-2xl font-bold text-slate-800">{visitRatio}%</div>
              <span className="text-xs text-slate-400 block">Kunjungan vs Total Tamu</span>
            </div>
            <div className="h-12 w-12 rounded-xl flex items-center justify-center text-blue-650 bg-blue-50">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kunjungan Perangkat Mobile</span>
              <div className="text-2xl font-bold text-slate-800">{mobilePct}%</div>
              <span className="text-xs text-slate-400 block">Mayoritas menggunakan smartphone</span>
            </div>
            <div className="h-12 w-12 rounded-xl flex items-center justify-center text-indigo-600 bg-indigo-50">
              <Phone className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 shadow-sm">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kunjungan Perangkat PC</span>
              <div className="text-2xl font-bold text-slate-800">{desktopPct}%</div>
              <span className="text-xs text-slate-400 block">Melalui desktop browser</span>
            </div>
            <div className="h-12 w-12 rounded-xl flex items-center justify-center text-violet-600 bg-violet-50">
              <Laptop className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device breakdown */}
        <Card className="lg:col-span-1 border-slate-200/80 shadow-sm h-fit">
          <CardHeader>
            <CardTitle className="text-slate-850 text-base">Breakdown Perangkat</CardTitle>
            <CardDescription>Estimasi sebaran gawai pengunjung</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-500" /> Mobile / Smartphone</span>
                <span>{mobilePct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-indigo-650 h-2 rounded-full" style={{ width: `${mobilePct}%` }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5"><Laptop className="h-3.5 w-3.5 text-slate-500" /> Desktop / Laptop</span>
                <span>{desktopPct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-violet-600 h-2 rounded-full" style={{ width: `${desktopPct}%` }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5"><HelpCircle className="h-3.5 w-3.5 text-slate-500" /> Perangkat Lainnya</span>
                <span>{otherPct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div className="bg-slate-400 h-2 rounded-full" style={{ width: `${otherPct}%` }} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Logs Trail */}
        <Card className="lg:col-span-2 border-slate-200/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-slate-800 text-base">Riwayat Kunjungan Pengunjung</CardTitle>
            <CardDescription>Detail user-agent dan IP pelacakan logs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recentLogs.length > 0 ? (
                data.recentLogs.map((log: any) => (
                  <div key={log.id} className="flex justify-between items-start text-xs border-b border-slate-50 pb-3.5 last:border-0 last:pb-0">
                    <div className="space-y-1">
                      <span className="font-semibold text-slate-700 block">{log.guestName}</span>
                      <span className="text-slate-400 block font-mono text-[10px] max-w-sm truncate" title={log.userAgent}>
                        {log.userAgent}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block font-semibold text-slate-700 font-mono">{log.ipAddress}</span>
                      <span className="text-slate-400">{formatDistanceToNow(new Date(log.visitedAt), { addSuffix: true, locale: id })}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 text-center py-6">Belum ada data kunjungan.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
