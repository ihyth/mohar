import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, IBM_Plex_Mono, Young_Serif } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/global.css";

// next/font downloads these at build time and serves them from our own host.
const display = Young_Serif({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-young-serif" });
const ui = Hanken_Grotesk({ weight: ["400", "500", "700"], subsets: ["latin"], display: "swap", variable: "--font-hanken" });
const mono = IBM_Plex_Mono({ weight: "400", subsets: ["latin"], display: "swap", preload: false, variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "Mohar",
  description: "Stamp cards for cafes, in Apple Wallet and Google Wallet.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" data-theme="light" className={`${display.variable} ${ui.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
