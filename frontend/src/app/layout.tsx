import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CareerPath DSS - Sistem Pendukung Keputusan Peminatan & Karier S1 SI",
  description: "Executive Decision Support System (DSS) memadukan metode AHP dan NLP untuk rekomendasi peminatan laboratorium dan jalur karier mahasiswa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
