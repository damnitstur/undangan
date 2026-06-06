import type { Metadata, Viewport } from "next";
import "@/index.css";
import { Providers } from "@/components/providers";
import { DM_Sans, Geist, Raleway } from "next/font/google";
import { cn } from "@/lib/utils";
import { ReactScanMonitor } from "@/components/ReactScanMonitor";

const raleway = Raleway({ subsets: ['latin'], variable: '--font-sans' });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f4f6" },
    { media: "(prefers-color-scheme: dark)", color: "#222222" },
  ],
};

export const metadata: Metadata = {
  title: "Undangan Pernikahan Digital",
  description: "Undangan Pernikahan Digital Elegan dan Modern",
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={cn("font-sans", raleway.variable)} suppressHydrationWarning>
      <body className="min-h-screen bg-background relative text-foreground antialiased">
        <ReactScanMonitor />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
