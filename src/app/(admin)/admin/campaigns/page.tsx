"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useDonationCampaigns, useDonationTransactions } from "@/features/donations/hooks/useDonations";
import { useVolunteerCampaigns } from "@/features/volunteers/hooks/useVolunteers";
import { DonationVerificationPanel } from "@/features/donations/components/DonationVerificationPanel";
import { useAuth } from "@/lib/auth/AuthContext";
import { Heart, Users, Search, AlertTriangle, ShieldCheck } from "lucide-react";

export default function AdminCampaignsPage() {
  const { user, role } = useAuth();
  const { campaigns: donationCampaigns, isLoading: loadingDonations, refresh: refreshCampaigns } = useDonationCampaigns();
  const { campaigns: volunteerCampaigns, isLoading: loadingVolunteers } = useVolunteerCampaigns();
  const {
    transactions,
    isLoading: loadingTransactions,
    refresh: refreshTransactions,
    verifyTransaction,
  } = useDonationTransactions();

  const [activeTab, setActiveTab] = useState<"DONATION" | "VERIFICATION" | "VOLUNTEER">("DONATION");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDonations = donationCampaigns.filter((d) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        d.title.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.incidentTitle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredVolunteers = volunteerCampaigns.filter((v) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        v.title.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q) ||
        v.incidentTitle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Pengawasan Kampanye" }]}>
      <div className="space-y-6 text-left pb-16">
        <div>
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-nc-pink-500" />
            <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
              Pengawasan Kampanye Bantuan Nasional
            </h1>
          </div>
          <p className="mt-1 text-sm text-nc-gray">
            Pengawasan platform-wide terhadap Penggalangan Dana Donasi dan Mobilisasi Relawan terhubung langsung dengan insiden bencana resmi.
          </p>
        </div>

        {/* Incident Linkage Invariant */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-nc-pink-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Keterikatan Wajib dengan Kasus Insiden (Incident Linkage)</p>
            <p className="text-nc-gray mt-0.5">
              Seluruh kampanye donasi maupun relawan wajib terkait langsung dengan Insiden Bencana yang telah diverifikasi valid. Kampanye tidak boleh berdiri sendiri tanpa dasar kejadian resmi (No Orphan Campaign).
            </p>
          </div>
        </div>

        {/* Tab & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex border-b border-nc-border">
            <button
              onClick={() => setActiveTab("DONATION")}
              className={`px-4 py-2 text-xs font-bold transition-colors border-b-2 -mb-[2px] flex items-center gap-1.5 ${
                activeTab === "DONATION"
                  ? "border-nc-pink-500 text-nc-pink-500"
                  : "border-transparent text-nc-gray hover:text-nc-navy"
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
              Kampanye Donasi ({donationCampaigns.length})
            </button>
            <button
              onClick={() => setActiveTab("VERIFICATION")}
              className={`px-4 py-2 text-xs font-bold transition-colors border-b-2 -mb-[2px] flex items-center gap-1.5 ${
                activeTab === "VERIFICATION"
                  ? "border-nc-pink-500 text-nc-pink-500"
                  : "border-transparent text-nc-gray hover:text-nc-navy"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Verifikasi Pembayaran ({transactions.filter((t) => t.status === "WAITING_VERIFICATION" || t.status === "PENDING").length})
            </button>
            <button
              onClick={() => setActiveTab("VOLUNTEER")}
              className={`px-4 py-2 text-xs font-bold transition-colors border-b-2 -mb-[2px] flex items-center gap-1.5 ${
                activeTab === "VOLUNTEER"
                  ? "border-nc-blue-500 text-nc-blue-500"
                  : "border-transparent text-nc-gray hover:text-nc-navy"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Mobilisasi Relawan ({volunteerCampaigns.length})
            </button>
          </div>

          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-nc-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kampanye atau kasus..."
              className="pl-9 pr-3 py-1.5 text-xs border border-nc-border rounded-lg bg-white text-nc-navy focus:outline-nc-pink-500 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Content based on tab */}
        {activeTab === "DONATION" ? (
          <Card className="border border-nc-border shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-nc-navy">
                <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Kampanye Donasi</th>
                    <th className="py-3 px-4">Kaitan Kasus Insiden</th>
                    <th className="py-3 px-4">Target Finansial</th>
                    <th className="py-3 px-4">Terkumpul</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Periode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nc-border">
                  {loadingDonations ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-nc-gray">
                        Memuat data donasi...
                      </td>
                    </tr>
                  ) : filteredDonations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-nc-gray">
                        Tidak ada kampanye donasi yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredDonations.map((don) => (
                      <tr key={don.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-nc-navy">
                          <span className="font-mono text-[10px] text-nc-pink-600 block">{don.id}</span>
                          <p className="mt-0.5">{don.title}</p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" />
                            <div>
                              <span className="font-mono text-[10px] font-bold text-nc-navy">{don.incidentId}</span>
                              <p className="text-[11px] text-nc-gray truncate max-w-[180px]">{don.incidentTitle}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-nc-navy">
                          Rp {don.targetAmount.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-green-600">
                            Rp {don.collectedAmount.toLocaleString("id-ID")}
                          </span>
                          <span className="text-[10px] text-nc-gray block">
                            ({Math.round((don.collectedAmount / (don.targetAmount || 1)) * 100)}%)
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={don.status === "ACTIVE" ? "green" : "default"} size="sm">
                            {don.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-nc-gray text-[11px]">
                          {new Date(don.startDate).toLocaleDateString("id-ID")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        ) : activeTab === "VERIFICATION" ? (
          <DonationVerificationPanel
            transactions={transactions.filter((t) => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return (
                t.reference.toLowerCase().includes(q) ||
                t.campaignTitle.toLowerCase().includes(q) ||
                t.donorName.toLowerCase().includes(q)
              );
            })}
            isLoading={loadingTransactions}
            canVerify={true}
            onVerify={async (txId, decision, note) => {
              await verifyTransaction(txId, decision, note, {
                id: user?.id || "admin-1",
                name: user?.name || "Administrator",
                role: role || "admin",
              });
              await refreshTransactions();
              await refreshCampaigns();
            }}
            onRefresh={refreshTransactions}
          />
        ) : (
          <Card className="border border-nc-border shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-nc-navy">
                <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Kampanye Relawan</th>
                    <th className="py-3 px-4">Kaitan Kasus Insiden</th>
                    <th className="py-3 px-4">Kebutuhan Formasi</th>
                    <th className="py-3 px-4">Pendaftar</th>
                    <th className="py-3 px-4">Disetujui</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nc-border">
                  {loadingVolunteers ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-nc-gray">
                        Memuat data relawan...
                      </td>
                    </tr>
                  ) : filteredVolunteers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-nc-gray">
                        Tidak ada kampanye relawan yang cocok.
                      </td>
                    </tr>
                  ) : (
                    filteredVolunteers.map((vol) => (
                      <tr key={vol.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-nc-navy">
                          <span className="font-mono text-[10px] text-nc-blue-600 block">{vol.id}</span>
                          <p className="mt-0.5">{vol.title}</p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-nc-blue-500 shrink-0" />
                            <div>
                              <span className="font-mono text-[10px] font-bold text-nc-navy">{vol.incidentId}</span>
                              <p className="text-[11px] text-nc-gray truncate max-w-[180px]">{vol.incidentTitle}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-bold text-nc-navy">
                          {vol.totalNeeded} personil
                        </td>
                        <td className="py-3 px-4 text-nc-gray">
                          {vol.totalApplied} warga
                        </td>
                        <td className="py-3 px-4 font-bold text-green-600">
                          {vol.totalApproved} disetujui
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={vol.status === "ACTIVE" ? "green" : "default"} size="sm">
                            {vol.status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
