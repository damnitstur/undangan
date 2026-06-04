import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buka di Perangkat Mobile",
  robots: { index: false },
};

export default function MobileOnlyPage() {
  return (
    <main
      style={{
        minHeight: "100svh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.5rem",
        padding: "2rem",
        background: "#0a0a0a",
        color: "#fff",
        textAlign: "center",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* QR / Phone icon */}
      <svg
        width="72"
        height="72"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: 0.4 }}
      >
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2" />
      </svg>

      <div style={{ maxWidth: "360px" }}>
        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: 700,
            marginBottom: "0.75rem",
            letterSpacing: "-0.02em",
          }}
        >
          Buka di HP kamu
        </h1>
        <p style={{ color: "rgba(255,255,255,0.5)", lineHeight: 1.6, fontSize: "0.95rem" }}>
          Halaman undangan ini dirancang khusus untuk perangkat mobile.
        </p>
      </div>
    </main>
  );
}
