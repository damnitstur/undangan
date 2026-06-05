"use client";

import { useEffect } from "react";

interface Fiber {
  type?: { displayName?: string; name?: string } | string;
}
interface Render {
  count?: number;
}

/**
 * Integrates react-scan dan batch-kirim data re-render ke /api/dev/scan-log setiap 5 detik.
 * Hanya aktif di development. Output muncul di terminal sebagai snapshot ter-sort.
 */
export function ReactScanMonitor() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    // Akumulasi render count per nama komponen
    const counts: Record<string, number> = {};
    let flushTimer: ReturnType<typeof setTimeout> | null = null;

    const flush = () => {
      const components = Object.entries(counts).map(([name, count]) => ({
        name,
        count,
        time: new Date().toISOString(),
      }));
      if (!components.length) return;

      // Reset sebelum fetch agar render baru saat request tidak hilang
      for (const key of Object.keys(counts)) delete counts[key];

      fetch("/api/dev/scan-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ components }),
      }).catch(() => {/* swallow */});
    };

    const scheduleFlush = () => {
      if (flushTimer) return;
      flushTimer = setTimeout(() => {
        flushTimer = null;
        flush();
      }, 5000);
    };

    import("react-scan").then(({ scan }) => {
      scan({
        enabled: true,
        log: false,
        onRender(fiber: Fiber, renders: Render[]) {
          // Ambil nama komponen dari fiber.type
          const type = fiber.type;
          const name =
            typeof type === "function"
              ? ((type as { displayName?: string; name?: string }).displayName ?? (type as { name?: string }).name ?? "Anonymous")
              : typeof type === "string"
                ? type
                : "Unknown";

          // Jumlahkan count dari semua render dalam batch ini
          const renderCount = renders.reduce((sum, r) => sum + (r.count ?? 1), 0);
          counts[name] = (counts[name] ?? 0) + renderCount;
          scheduleFlush();
        },
      });
    });

    return () => {
      if (flushTimer) clearTimeout(flushTimer);
      flush(); // kirim sisa data saat unmount
    };
  }, []);

  return null;
}
