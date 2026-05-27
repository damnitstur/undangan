import type { Metadata } from "next";
import "@/index.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Undangan Pernikahan Digital",
  description: "Undangan Pernikahan Digital Elegan dan Modern",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 selection:bg-purple-200 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
