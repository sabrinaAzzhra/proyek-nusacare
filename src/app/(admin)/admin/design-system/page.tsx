"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import DesignSystemCatalog from "@/app/design-system/page";

export default function AdminDesignSystemPage() {
  return (
    <DashboardShell
      breadcrumbs={[
        { label: "Super Admin", href: "/admin" },
        { label: "Master Data", href: "/admin/master-data" },
        { label: "Design System Platform" },
      ]}
    >
      <div className="pb-16 text-left">
        <DesignSystemCatalog />
      </div>
    </DashboardShell>
  );
}
