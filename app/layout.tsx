import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/global.css";

// Served from our own host. Anek has matching Tamil, Kannada and Devanagari
// families for when guest pages are translated.
const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--font-anek" });

export const metadata: Metadata = {
  title: "Mohar, stamp cards for cafes",
  description: "A stamp card that lives in your guest's phone wallet. No app for them, no machine for you.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" data-theme="light" className={anek.variable}>
      <body>{children}</body>
    </html>
  );
}
