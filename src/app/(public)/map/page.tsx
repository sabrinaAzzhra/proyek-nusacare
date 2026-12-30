"use client";

import React from "react";
import { MapContainer } from "@/components/maps/MapContainer";
import { MapPin } from "lucide-react";

import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";

export default function PublicMapPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-nc-border pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-nc-navy tracking-tight flex items-center gap-2.5">
            <MapPin className="h-6 w-6 text-nc-blue-500 shrink-0" aria-hidden="true" />
            <span>Peta Sebaran Bencana &amp; Tanggap Darurat</span>
          </h1>
          <p className="text-body-sm text-nc-gray max-w-2xl leading-relaxed">
            Pantau sebaran titik bencana terverifikasi, status tanggap darurat, dan kebutuhan logistik terkini di seluruh Indonesia.
          </p>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="w-full">
        <ErrorBoundary moduleName="Peta Bencana" category="map">
          <MapContainer />
        </ErrorBoundary>
      </div>
    </div>
  );
}
