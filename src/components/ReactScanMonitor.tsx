"use client";

import { useEffect } from "react";

/**
 * Integrates react-scan for browser visual debugging.
 * The server-side scan-log (POST /api/dev/scan-log) is disabled to keep terminal clean.
 */
export function ReactScanMonitor() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    import("react-scan").then(({ scan }) => {
      scan({
        enabled: true,
        log: false,
      });
    });
  }, []);

  return null;
}
