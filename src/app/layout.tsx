import type { Metadata } from "next";
import "@/index.css";
import { Providers } from "@/components/providers";
import { DM_Sans } from "next/font/google";
import { cn } from "@/lib/utils";

const dmSans = DM_Sans({subsets:['latin'],variable:'--font-sans'});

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
    <html lang="id" className={cn("light font-sans", "font-sans", dmSans.variable)} style={{ colorScheme: "light" }}>
      <body className="min-h-screen bg-background relative text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
