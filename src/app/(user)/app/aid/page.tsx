"use client";

import React, { useMemo, useState } from "react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { useAidRequests } from "@/features/aid/hooks/useAid";
import { AidRequestCard } from "@/features/aid/components/AidRequestCard";
import { CreateAidRequestModal } from "@/features/aid/components/CreateAidRequestModal";
import { AidDetailModal } from "@/features/aid/components/AidDetailModal";
import { AidRequest } from "@/types/aid";
import { useAuth } from "@/lib/auth/AuthContext";
import { PlusCircle } from "lucide-react";

export default function UserAidDiscoveryPage() {
  const { user } = useAuth();
  const userId = user?.id || "";
  const aidFilters = useMemo(() => ({ requesterId: userId || "__pending__" }), [userId]);

  const {
    requests,
    isLoading,
    refresh,
    createRequest,
    confirmReceived,
    reportIssue,
  } = useAidRequests(aidFilters);

  const [search, setSearch] = useState("");
  const [selectedAidForDetail, setSelectedAidForDetail] = useState<AidRequest | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const myRequests = useMemo(
    () => (!userId ? [] : requests.filter((r) => r.requesterId === userId)),
    [requests, userId]
  );

  const filteredRequests = myRequests.filter((r) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.category.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <MobileShell title="Permohonan Bantuan Saya">
      <div className="mx-auto max-w-4xl space-y-5 pb-16 text-left">
        {/* Clean Minimalist Header Banner */}
        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-xl space-y-1">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-nc-navy">
                Permohonan Bantuan Saya
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Pantau pengajuan bantuan logistik Anda, status verifikasi, tindak lanjut pengiriman posko, serta konfirmasi penerimaan.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="shrink-0 h-10 px-4 rounded-xl bg-nc-pink-500 hover:bg-nc-pink-600 text-white font-semibold shadow-none border-0 text-xs sm:text-sm"
              leftIcon={<PlusCircle className="h-4 w-4" />}
            >
              Ajukan Bantuan
            </Button>
          </div>
        </div>

        {/* Clean Search Bar */}
        <SearchInput
          placeholder="Cari jenis bantuan, lokasi, atau posko..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch("")}
          className="border-slate-200/90 bg-white shadow-none focus:border-nc-navy"
        />

        {/* List of Aid Requests */}
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
            <div className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-10 text-center space-y-1">
            <h4 className="text-sm font-semibold text-nc-navy">
              Belum Ada Permohonan Bantuan
            </h4>
            <p className="text-xs text-slate-500">
              Tidak ada permohonan logistik aktif yang sesuai saat ini.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRequests.map((req) => (
              <AidRequestCard
                key={req.id}
                request={req}
                onOpenDetail={(r) => setSelectedAidForDetail(r)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal Aid Detail */}
      {selectedAidForDetail && (
        <AidDetailModal
          isOpen={!!selectedAidForDetail}
          onClose={() => setSelectedAidForDetail(null)}
          request={selectedAidForDetail}
          currentUserId={userId}
          onConfirmReceived={async (id, note) => {
            await confirmReceived(id, { id: userId, name: user?.name || "Pemohon" }, note);
            await refresh();
          }}
          onReportIssue={async (id, note) => {
            await reportIssue(id, note, { id: userId, name: user?.name || "Pemohon" });
            await refresh();
          }}
        />
      )}

      {/* Modal Create Aid Request */}
      {isCreateModalOpen && (
        <CreateAidRequestModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          incidentId="INC-2026-001"
          incidentTitle="Banjir Luapan Citarum Dayeuhkolot"
          onSubmit={async (dto) => {
            await createRequest(dto, {
              id: userId,
              name: user?.name || "Warga",
              role: "User",
            });
            await refresh();
          }}
        />
      )}
    </MobileShell>
  );
}
