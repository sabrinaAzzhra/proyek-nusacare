import React from "react";
import { Navbar } from "@/components/layout/Navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-nc-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-nc-pink-500 focus:text-white focus:font-bold focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
      >
        Lewati ke konten utama
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">{children}</main>
      <footer className="border-t border-nc-border bg-nc-surface py-8 text-center text-caption text-nc-gray">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-semibold text-nc-navy">NusaCare — National Disaster Response Super App</p>
          <p className="mt-1">Stronger Communities through Coordinated Disaster Response</p>
        </div>
      </footer>
    </div>
  );
}
