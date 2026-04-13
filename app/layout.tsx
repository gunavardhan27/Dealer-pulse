import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { getDealershipData } from "@/lib/data";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "DealerPulse - Dealership Dashboard",
  description: "Real-time dealership performance dashboard for Toyota group.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const data = getDealershipData();

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col md:flex-row text-slate-800 bg-slate-50 font-sans">
        <Sidebar branches={data.branches} />
        <main className="flex-1 flex flex-col h-full md:h-screen overflow-y-auto w-full">
          {children}
        </main>
      </body>
    </html>
  );
}
