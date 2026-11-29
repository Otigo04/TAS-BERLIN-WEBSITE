import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TAS BERLIN · Ladekabel mit Live-Watt-Anzeige",
  description:
    "Hochwertige USB-C- und Lightning-Ladekabel aus Berlin. Bis 240 W, Live-Watt-Anzeige, magnetisch, 100 % Kupferkern.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SmoothScroll />
        <Header />
        {children}
      </body>
    </html>
  );
}
