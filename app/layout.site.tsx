import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/global.css";

// The showcase on GitHub Pages: fixed files, no server. The real app's layout is app/layout.tsx.
const baloo = Baloo_2({ subsets: ["latin"], display: "swap", variable: "--font-baloo" });

export const metadata: Metadata = {
  title: "Mohar: free stamp cards for cafes",
  description: "A stamp card on your guest’s own phone. Free and open source: run it on your own computer.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={baloo.variable}>
      <body>{children}</body>
    </html>
  );
}
