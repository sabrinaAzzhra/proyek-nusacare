"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/AuthContext";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { Map, MapPin, Layers, Filter } from "lucide-react";

export default function PartnerMapPage() {
  const { isInScope } = useAuth();
  const { allIncidents } = useIncidents();
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const scopedIncidents = allIncidents.filter((i) => {
    if (!isInScope(i.scope)) return false;
    if (selectedType !== "ALL" && i.disasterType !== selectedType) return false;
    return true;
  });

  return (
    <DashboardShell breadcrumbs={[{ label: "Portal Mitra", href: "/partner" }, { label: "Peta Wilayah Tugas" }]}>
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Map className="h-6 w-6 text-nc-blue-500" />
              <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
                Peta Operasional Wilayah Tugas
              </h1>
            </div>
            <p className="mt-1 text-sm text-nc-gray">
              Visualisasi sebaran bencana dan posko penanganan dalam lingkup mandat kemitraan Anda.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-nc-gray" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="text-xs border border-nc-border rounded-lg px-2.5 py-1.5 bg-white text-nc-navy focus:outline-nc-blue-500"
            >
              <option value="ALL">Semua Jenis Bencana</option>
              <option value="Banjir">Banjir</option>
              <option value="Gempa Bumi">Gempa Bumi</option>
              <option value="Tanah Longsor">Tanah Longsor</option>
            </select>
          </div>
        </div>

        {/* Mock Map Canvas */}
        <div className="relative w-full h-[380px] bg-slate-100 rounded-2xl border border-nc-border overflow-hidden flex flex-col items-center justify-center p-4">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 to-purple-50/40 pointer-events-none" />

          {/* Interactive Pointers */}
          <div className="relative z-10 text-center space-y-3">
            <div className="inline-flex p-3 bg-white/90 backdrop-blur rounded-2xl shadow-sm border border-nc-border items-center gap-2 text-nc-navy">
              <Layers className="h-5 w-5 text-nc-blue-500" />
              <span className="text-xs font-bold">
                {scopedIncidents.length} Titik Insiden Terpantau di Wilayah Tugas
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-3 max-w-xl">
              {scopedIncidents.map((inc) => (
                <Link
                  key={inc.id}
                  href={`/partner/incidents/${inc.id}`}
                  className="bg-white/95 backdrop-blur px-3 py-2 rounded-xl border border-nc-border shadow-xs hover:border-nc-pink-500 transition-all flex items-center gap-2 text-left"
                >
                  <MapPin className="h-4 w-4 text-nc-pink-500 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-nc-navy truncate max-w-[160px]">{inc.title}</p>
                    <p className="text-[10px] text-nc-gray">{inc.disasterType} • {inc.scope.name}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* List of incidents under map */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scopedIncidents.map((inc) => (
            <Card key={inc.id} className="border border-nc-border shadow-xs">
              <CardContent className="pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-nc-navy">{inc.id}</span>
                  <Badge variant="blue" size="sm">{inc.disasterType}</Badge>
                </div>
                <h4 className="text-sm font-bold text-nc-navy">{inc.title}</h4>
                <p className="text-xs text-nc-gray truncate">{inc.address}</p>
                <div className="pt-2 flex items-center justify-between border-t border-nc-border/60">
                  <Badge variant={inc.priority === "Critical" ? "pink" : "purple"} size="sm">
                    {inc.priority}
                  </Badge>
                  <Link href={`/partner/incidents/${inc.id}`}>
                    <Button size="sm" variant="outline" className="text-xs">
                      Buka Lembar Kasus
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
