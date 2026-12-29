"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { DashboardHeader } from "./DashboardHeader";
import { BreadcrumbItem } from "@/components/ui/Breadcrumb";

export interface DashboardShellProps {
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
}

export function DashboardShell({ breadcrumbs, children }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-nc-bg text-nc-navy">
      <a
        href="#dashboard-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-nc-pink-500 focus:text-white focus:font-bold focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
      >
        Lewati ke konten utama
      </a>

      {/* Sidebar for LG+ screens & slide-out drawer for Tablet/Mobile */}
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main Panel */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader
          breadcrumbs={breadcrumbs}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main
          id="dashboard-main-content"
          className="flex-1 w-full max-w-[1360px] mx-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
