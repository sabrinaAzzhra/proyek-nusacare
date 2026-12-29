"use client";

import React from "react";
import { MapContainer } from "@/components/maps/MapContainer";
import { MapPin } from "lucide-react";

import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";

export default function PublicMapPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-nc-border pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-nc-blue-50 px-3 py-1 text-caption font-bold text-nc-blue-600 mb-2">
            <MapPin className="h-3.5 w-3.5" />
            <span>Peta Bencana Nasional</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-nc-navy">
            Peta Sebaran Bencana & Tanggap Darurat
          </h1>
          <p className="text-xs sm:text-body-sm text-nc-gray mt-1 max-w-2xl">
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
