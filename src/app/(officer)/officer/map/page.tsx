"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { MapContainer } from "@/components/maps/MapContainer";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/lib/auth/AuthContext";
import { MapPin, Info } from "lucide-react";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";

export default function OfficerDisasterMapPage() {
  const { activeScope } = useAuth();

  return (
    <DashboardShell>
      <div className="space-y-4 text-left">
        <div>
          <h1 className="text-xl font-bold text-nc-navy">Peta Operasional Bencana (Disaster Map)</h1>
          <p className="text-sm text-nc-gray mt-1">Pemantauan sebaran spasial bencana, konsentrasi posko pengungsian, dan status respon berbasis wilayah otoritas</p>
        </div>
        {/* Scope Indicator Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nc-border bg-nc-surface p-4 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-nc-blue-50 text-nc-blue-600">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-nc-gray font-medium">Cakupan Wilayah Otoritas Operasi:</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-bold text-sm text-nc-navy">{activeScope?.name || "Nasional (Seluruh Indonesia)"}</span>
                <Badge variant="purple" size="sm">{activeScope?.type || "national"}</Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-nc-gray bg-nc-bg px-3 py-2 rounded-xl border border-nc-border">
            <Info className="h-4 w-4 text-nc-blue-500 shrink-0" />
            <span>Peta menyaring insiden berdasarkan yurisdiksi cakupan akun petugas.</span>
          </div>
        </div>

        {/* Map Viewport with List Fallback & Scope Filtering */}
        <div className="overflow-hidden rounded-2xl border border-nc-border shadow-xs">
          <ErrorBoundary moduleName="Peta Operasional Bencana" category="map">
            <MapContainer isDashboard={true} scopeFilter={activeScope} />
          </ErrorBoundary>
        </div>
      </div>
    </DashboardShell>
  );
}
