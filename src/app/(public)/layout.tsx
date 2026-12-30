import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Logo } from "@/components/ui/Logo";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-nc-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-nc-navy focus:text-white focus:font-bold focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
      >
        Lewati ke konten utama
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">{children}</main>
      <footer className="border-t border-nc-border bg-nc-surface py-10 text-body-sm text-nc-gray">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-md text-left">
              <Logo size="sm" showText={true} />
              <p className="text-xs text-nc-gray leading-relaxed">
                Platform layanan tanggap bencana terpadu Indonesia untuk pemantauan insiden, transparansi bantuan donasi, pengerahan relawan, dan koordinasi komunitas warga.
              </p>
            </div>
            <nav aria-label="Tautan Footer Publik" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-nc-slate">
              <Link href="/" className="hover:text-nc-navy transition-colors">Home</Link>
              <Link href="/map" className="hover:text-nc-navy transition-colors">Disaster Map</Link>
              <Link href="/campaigns" className="hover:text-nc-navy transition-colors">Campaign</Link>
              <Link href="/volunteers" className="hover:text-nc-navy transition-colors">Relawan</Link>
              <Link href="/forum" className="hover:text-nc-navy transition-colors">Forum</Link>
              <Link href="/login" className="text-nc-blue-600 hover:text-nc-navy transition-colors">Masuk</Link>
            </nav>
          </div>
          <div className="mt-6 pt-5 border-t border-nc-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-nc-gray">
            <span>© {new Date().getFullYear()} NusaCare — Stronger Communities</span>
            <span>Terintegrasi dengan data lapangan &amp; verifikasi petugas resmi</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
