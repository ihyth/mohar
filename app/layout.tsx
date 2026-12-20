import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/global.css";

// Served from our own host. Baloo has matching Tamil, Kannada, Telugu and Devanagari
// families for when guest pages are translated.
const baloo = Baloo_2({ subsets: ["latin"], display: "swap", variable: "--font-baloo" });

export const metadata: Metadata = {
  title: "Mohar, stamp cards for cafes",
  description: "A stamp card on your guest's own phone. No app for them, no machine for you.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={baloo.variable}>
      <body>{children}</body>
    </html>
  );
}
