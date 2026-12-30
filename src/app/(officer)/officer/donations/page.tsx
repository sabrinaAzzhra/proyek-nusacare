"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Progress } from "@/components/ui/Progress";
import { useDonationCampaigns, useDonationTransactions } from "@/features/donations/hooks/useDonations";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { FundManagementPanel } from "@/features/donations/components/FundManagementPanel";
import { DonationVerificationPanel } from "@/features/donations/components/DonationVerificationPanel";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  CampaignNeedItem,
  DonationCampaign,
  DonationCampaignStatus,
} from "@/types/donations";
import {
  HeartHandshake,
  PlusCircle,
  Search,
  Wallet,
  Receipt,
  AlertCircle,
  Pencil,
  Radio,
  ShieldCheck,
  FilePlus2,
  Trash2,
} from "lucide-react";

export default function OfficerDonationsPage() {
  const { user, role, hasPermission, isInScope } = useAuth();
  const {
    campaigns,
    isLoading: isCampaignsLoading,
    refresh: refreshCampaigns,
    createCampaign,
    updateCampaign,
    addCampaignUpdate,
    updateStatus,
    recordVerifiedFundReceipt,
  } = useDonationCampaigns();

  const {
    transactions: verifiedLedger,
    isLoading: isLedgerLoading,
    refresh: refreshLedger,
    verifyTransaction,
  } = useDonationTransactions();

  const { incidents } = useIncidents();
  const officerActor = {
    id: user?.id || "officer-1",
    name: user?.name || "Petugas Lapangan",
    role: role || "officer",
  };

  // Permission Checks
  const hasCampaignCreate =
    hasPermission("donation_campaign.create") || hasPermission("donation_campaign.manage");
  const hasDonationManage = hasPermission("donation_campaign.manage");
  const hasFinanceManage = hasPermission("donation_finance.manage");

  const canManageCampaignScope = (incidentId: string) => {
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return hasDonationManage;
    return isInScope(inc.scope);
  };

  const verifiedIncidents = useMemo(
    () =>
      incidents.filter(
        (inc) =>
          ["VERIFIED", "ASSESSMENT", "RESPONSE_READY", "ACTIVE_RESPONSE", "RECOVERY"].includes(
            inc.status
          ) && isInScope(inc.scope)
      ),
    [incidents, isInScope]
  );

  const [activeTab, setActiveTab] = useState<"campaigns" | "verification" | "ledger" | "funds">("campaigns");
  const [campaignFilter, setCampaignFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");

  // Selected Campaign for Fund Management
  const [selectedFundCampaign, setSelectedFundCampaign] = useState<DonationCampaign | null>(null);

  // Create Campaign Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [incidentId, setIncidentId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [disasterType, setDisasterType] = useState("");
  const [location, setLocation] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [needsDraft, setNeedsDraft] = useState<CampaignNeedItem[]>([]);
  const [newNeedItem, setNewNeedItem] = useState("");
  const [newNeedQty, setNewNeedQty] = useState("");
  const [newNeedCost, setNewNeedCost] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Campaign Modal State
  const [editingCampaign, setEditingCampaign] = useState<DonationCampaign | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editDisasterType, setEditDisasterType] = useState("");
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [editPurpose, setEditPurpose] = useState("");
  const [editBeneficiary, setEditBeneficiary] = useState("");
  const [editNeeds, setEditNeeds] = useState<CampaignNeedItem[]>([]);
  const [editNeedItem, setEditNeedItem] = useState("");
  const [editNeedQty, setEditNeedQty] = useState("");
  const [editNeedCost, setEditNeedCost] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  // Post Campaign Update Modal State
  const [updateCampaignTarget, setUpdateCampaignTarget] = useState<DonationCampaign | null>(null);
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateContent, setUpdateContent] = useState("");
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Record Verified Fund Receipt Modal State
  const [receiptCampaign, setReceiptCampaign] = useState<DonationCampaign | null>(null);
  const [receiptSourceName, setReceiptSourceName] = useState("");
  const [receiptReferenceNumber, setReceiptReferenceNumber] = useState("");
  const [receiptAmount, setReceiptAmount] = useState("");
  const [receiptDonors, setReceiptDonors] = useState("1");
  const [receiptNotes, setReceiptNotes] = useState("");
  const [receiptError, setReceiptError] = useState<string | null>(null);

  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const openCreateModal = () => {
    const firstInc = verifiedIncidents[0];
    setIncidentId(firstInc?.id || "");
    setDisasterType(firstInc?.disasterType || "");
    setLocation(firstInc?.address || "");
    setNeedsDraft([]);
    setModalError(null);
    setShowCreateModal(true);
  };

  const openEditModal = (camp: DonationCampaign) => {
    setEditingCampaign(camp);
    setEditTitle(camp.title);
    setEditDescription(camp.description);
    setEditLocation(camp.location || "");
    setEditDisasterType(camp.disasterType || "");
    setEditTargetAmount(camp.targetAmount.toLocaleString("id-ID"));
    setEditPurpose(camp.purpose);
    setEditBeneficiary(camp.beneficiaryDescription);
    setEditNeeds(camp.needsBreakdown ? [...camp.needsBreakdown] : []);
    setEditError(null);
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasCampaignCreate) {
      setModalError("Akses ditolak: Anda tidak memiliki izin membuka kampanye donasi.");
      return;
    }
    const activeIncidentId = incidentId || verifiedIncidents[0]?.id || "";
    if (!activeIncidentId) {
      setModalError("Kampanye donasi wajib dikaitkan dengan kasus bencana terverifikasi dalam scope Anda.");
      return;
    }
    if (!canManageCampaignScope(activeIncidentId)) {
      setModalError("Akses ditolak: Kasus bencana berada di luar wilayah/scope tugas Anda.");
      return;
    }
    const targetNum = parseInt(targetAmount.replace(/\D/g, ""), 10);
    if (!targetNum || targetNum < 1000000) {
      setModalError("Target donasi minimal adalah Rp 1.000.000");
      return;
    }

    try {
      setIsSubmitting(true);
      setModalError(null);
      await createCampaign(
        {
          incidentId: activeIncidentId,
          title: title.trim(),
          description: description.trim(),
          disasterType: disasterType.trim() || undefined,
          location: location.trim() || undefined,
          targetAmount: targetNum,
          purpose: purpose.trim(),
          beneficiaryDescription: beneficiary.trim(),
          startDate,
          endDate,
          needsBreakdown: needsDraft,
        },
        officerActor
      );
      setShowCreateModal(false);
      setTitle("");
      setDescription("");
      setTargetAmount("");
      setPurpose("");
      setBeneficiary("");
      setNeedsDraft([]);
      setActionBanner("Kampanye donasi baru berhasil dibuat sebagai DRAFT.");
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : "Gagal membuat kampanye");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;
    if (!hasDonationManage || !canManageCampaignScope(editingCampaign.incidentId)) {
      setEditError("Akses ditolak: Izin atau wilayah scope tidak memenuhi syarat.");
      return;
    }
    const targetNum = parseInt(editTargetAmount.replace(/\D/g, ""), 10);
    if (!targetNum || targetNum < 1000000) {
      setEditError("Target donasi minimal Rp 1.000.000");
      return;
    }
    try {
      setIsSubmitting(true);
      setEditError(null);
      await updateCampaign(
        editingCampaign.id,
        {
          title: editTitle.trim(),
          description: editDescription.trim(),
          location: editLocation.trim() || undefined,
          disasterType: editDisasterType.trim() || undefined,
          targetAmount: targetNum,
          purpose: editPurpose.trim(),
          beneficiaryDescription: editBeneficiary.trim(),
          needsBreakdown: editNeeds,
        },
        officerActor
      );
      setEditingCampaign(null);
      setActionBanner("Informasi kampanye donasi berhasil diperbarui & dicatat dalam audit trail.");
    } catch (err: unknown) {
      setEditError(err instanceof Error ? err.message : "Gagal memperbarui kampanye");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateCampaignTarget) return;
    if (!hasDonationManage || !canManageCampaignScope(updateCampaignTarget.incidentId)) {
      setUpdateError("Akses ditolak: Anda tidak berwenang menerbitkan pembaruan kampanye ini.");
      return;
    }
    try {
      setIsSubmitting(true);
      setUpdateError(null);
      await addCampaignUpdate(
        updateCampaignTarget.id,
        { title: updateTitle, content: updateContent },
        officerActor
      );
      setUpdateCampaignTarget(null);
      setUpdateTitle("");
      setUpdateContent("");
      setActionBanner("Pembaruan kampanye berhasil dipublikasikan ke halaman transparansi.");
    } catch (err: unknown) {
      setUpdateError(err instanceof Error ? err.message : "Gagal menambahkan pembaruan");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecordVerifiedReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptCampaign) return;
    if (!hasFinanceManage || !canManageCampaignScope(receiptCampaign.incidentId)) {
      setReceiptError("Akses ditolak: Anda tidak memiliki izin donation_finance.manage atau scope wilayah.");
      return;
    }
    const amt = parseInt(receiptAmount.replace(/\D/g, ""), 10);
    const donors = parseInt(receiptDonors.replace(/\D/g, ""), 10);
    if (!amt || amt < 1000) {
      setReceiptError("Nominal terverifikasi minimal Rp 1.000.");
      return;
    }
    if (!donors || donors < 1) {
      setReceiptError("Penambahan jumlah donatur minimal 1.");
      return;
    }
    try {
      setIsSubmitting(true);
      setReceiptError(null);
      await recordVerifiedFundReceipt(
        {
          campaignId: receiptCampaign.id,
          sourceName: receiptSourceName,
          referenceNumber: receiptReferenceNumber,
          amount: amt,
          donorCountIncrement: donors,
          notes: receiptNotes,
        },
        officerActor
      );
      await refreshLedger();
      setReceiptCampaign(null);
      setReceiptSourceName("");
      setReceiptReferenceNumber("");
      setReceiptAmount("");
      setReceiptDonors("1");
      setReceiptNotes("");
      setActionBanner("Catatan dana masuk terverifikasi berhasil ditambahkan beserta jejak audit.");
    } catch (err: unknown) {
      setReceiptError(err instanceof Error ? err.message : "Gagal mencatat dana masuk");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (camp: DonationCampaign, nextStatus: DonationCampaignStatus) => {
    if (!hasDonationManage || !canManageCampaignScope(camp.incidentId)) {
      setActionBanner("Akses ditolak: Anda tidak berwenang mengubah status kampanye di luar scope.");
      return;
    }
    try {
      await updateStatus(camp.id, nextStatus, officerActor);
      setActionBanner(`Status kampanye '${camp.title}' diubah ke ${nextStatus}.`);
    } catch (err: unknown) {
      setActionBanner(err instanceof Error ? err.message : "Gagal mengubah status kampanye.");
    }
  };

  const filteredCampaigns = campaigns.filter((c) => {
    if (campaignFilter !== "ALL" && c.status !== campaignFilter) return false;
    if (
      search &&
      !c.title.toLowerCase().includes(search.toLowerCase()) &&
      !c.incidentTitle.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredLedger = verifiedLedger.filter((t) => {
    if (
      search &&
      !t.reference.toLowerCase().includes(search.toLowerCase()) &&
      !t.campaignTitle.toLowerCase().includes(search.toLowerCase()) &&
      !t.donorName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const activeFundCampaign = selectedFundCampaign || campaigns[0] || null;
  const canEditSelectedFund = activeFundCampaign
    ? hasFinanceManage && canManageCampaignScope(activeFundCampaign.incidentId)
    : false;

  return (
    <div className="space-y-6 text-left p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-nc-border pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-nc-pink-100 p-2.5 text-nc-pink-600">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-nc-navy">
              Manajemen Kampanye & Transparansi Donasi
            </h1>
            <p className="text-xs text-nc-gray mt-0.5">
              Kelola informasi kampanye, kebutuhan lapangan, pencatatan sumber dana teraudit, alokasi, dan laporan penggunaan dana.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasCampaignCreate && (
            <Button
              variant="primary"
              onClick={openCreateModal}
              className="text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="h-4 w-4" /> Buka Kampanye Donasi
            </Button>
          )}
        </div>
      </div>

      {!hasDonationManage && !hasFinanceManage && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Mode Baca Saja: Akun Anda belum memiliki permission <code>donation_campaign.manage</code> atau <code>donation_finance.manage</code>.
          </span>
        </div>
      )}

      {actionBanner && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            {actionBanner}
          </span>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-[11px] font-bold text-emerald-700 hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Main Tabs */}
      <div className="flex border-b border-nc-border overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("campaigns")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === "campaigns"
              ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/20"
              : "border-transparent text-nc-gray hover:text-nc-navy"
          }`}
        >
          <HeartHandshake className="h-4 w-4" />
          Kampanye Donasi ({campaigns.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("funds")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === "funds"
              ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/20"
              : "border-transparent text-nc-gray hover:text-nc-navy"
          }`}
        >
          <Wallet className="h-4 w-4" />
          Alokasi & Laporan Penggunaan Dana
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("verification")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === "verification"
              ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/20"
              : "border-transparent text-nc-gray hover:text-nc-navy"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Verifikasi Pembayaran ({verifiedLedger.filter((t) => t.status === "WAITING_VERIFICATION" || t.status === "PENDING").length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("ledger")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === "ledger"
              ? "border-nc-pink-500 text-nc-pink-600 bg-nc-pink-50/20"
              : "border-transparent text-nc-gray hover:text-nc-navy"
          }`}
        >
          <Receipt className="h-4 w-4" />
          Catatan Sumber Dana & Audit ({verifiedLedger.length})
        </button>
      </div>

      {/* Search & Status Filters */}
      {activeTab !== "funds" && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-nc-gray" />
            <Input
              placeholder={
                activeTab === "campaigns"
                  ? "Cari kampanye atau bencana..."
                  : "Cari referensi dokumen audit atau kampanye..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          {activeTab === "campaigns" && (
            <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
              {["ALL", "DRAFT", "PENDING_APPROVAL", "ACTIVE", "CLOSING", "CLOSED"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setCampaignFilter(st)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    campaignFilter === st
                      ? "bg-nc-pink-500 text-white font-bold"
                      : "bg-nc-surface border border-nc-border text-nc-gray hover:text-nc-navy"
                  }`}
                >
                  {st === "ALL" ? "Semua Status" : st}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: CAMPAIGNS LIST */}
      {activeTab === "campaigns" && (
        <div className="space-y-4">
          {isCampaignsLoading ? (
            <Card className="p-8 text-center text-xs text-nc-gray">Memuat daftar kampanye...</Card>
          ) : filteredCampaigns.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-nc-border text-xs text-nc-gray">
              <HeartHandshake className="h-8 w-8 text-nc-gray/40 mx-auto mb-2" />
              <p className="font-bold text-nc-navy">Tidak ada kampanye donasi ditemukan</p>
              <p className="mt-1">Buat kampanye baru untuk kasus bencana terverifikasi.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCampaigns.map((camp) => {
                const rawPct =
                  camp.targetAmount > 0 ? (camp.collectedAmount / camp.targetAmount) * 100 : 0;
                const percent = Math.min(100, Math.max(0, Math.round(rawPct)));
                const inScope = canManageCampaignScope(camp.incidentId);

                return (
                  <Card
                    key={camp.id}
                    className="rounded-[20px] p-4 border border-nc-border bg-white text-left space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant="neutral" size="sm" className="text-[10px]">
                              {camp.incidentTitle}
                            </Badge>
                            <StatusBadge status={camp.status} />
                          </div>
                          <h3 className="font-bold text-nc-navy text-sm leading-snug">
                            {camp.title}
                          </h3>
                        </div>
                      </div>

                      <p className="text-xs text-nc-gray line-clamp-2">{camp.description}</p>

                      <div className="space-y-1.5 pt-1 rounded-xl bg-nc-surface p-3 border border-nc-border/70">
                        <div className="flex justify-between text-xs">
                          <span className="text-nc-gray">Terkumpul</span>
                          <span className="font-extrabold text-nc-navy tabular-nums">
                            Rp {camp.collectedAmount.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <Progress value={percent} className="h-2" />
                        <div className="flex justify-between text-[11px] text-nc-gray tabular-nums">
                          <span>
                            {percent}% dari Rp {camp.targetAmount.toLocaleString("id-ID")}
                          </span>
                          <span>{camp.donorCount} donatur</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-nc-border/60 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedFundCampaign(camp);
                            setActiveTab("funds");
                          }}
                          className="text-xs font-semibold flex-1"
                        >
                          Kelola Dana
                        </Button>

                        {hasDonationManage && inScope && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(camp)}
                              className="text-xs"
                              title="Edit Informasi & Kebutuhan"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setUpdateCampaignTarget(camp);
                                setUpdateError(null);
                              }}
                              className="text-xs"
                              title="Tambah Pembaruan Kampanye"
                            >
                              <Radio className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}
                      </div>

                      {hasFinanceManage && inScope && camp.status !== "CLOSED" && (
                        <Button
                          size="sm"
                          variant="secondary"
                          fullWidth
                          onClick={() => {
                            setReceiptCampaign(camp);
                            setReceiptError(null);
                          }}
                          className="text-[11px] font-bold"
                        >
                          <FilePlus2 className="mr-1.5 h-3.5 w-3.5" />
                          Catat Pemasukan Terverifikasi (Audit)
                        </Button>
                      )}

                      {/* Valid Lifecycle Controls */}
                      {hasDonationManage && inScope && (
                        <div className="flex flex-wrap gap-1.5">
                          {camp.status === "DRAFT" && (
                            <Button
                              size="sm"
                              variant="primary"
                              fullWidth
                              onClick={() => handleStatusChange(camp, "PENDING_APPROVAL")}
                              className="text-[11px]"
                            >
                              Ajukan Persetujuan
                            </Button>
                          )}
                          {camp.status === "PENDING_APPROVAL" && (
                            <Button
                              size="sm"
                              variant="primary"
                              fullWidth
                              onClick={() => handleStatusChange(camp, "ACTIVE")}
                              className="text-[11px]"
                            >
                              Aktifkan Kampanye
                            </Button>
                          )}
                          {camp.status === "ACTIVE" && (
                            <>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleStatusChange(camp, "CLOSING")}
                                className="text-[11px] flex-1"
                              >
                                Mulai Penutupan
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleStatusChange(camp, "CLOSED")}
                                className="text-[11px] text-amber-700 flex-1"
                              >
                                Tutup Kampanye
                              </Button>
                            </>
                          )}
                          {camp.status === "CLOSING" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              fullWidth
                              onClick={() => handleStatusChange(camp, "CLOSED")}
                              className="text-[11px] text-amber-700"
                            >
                              Finalisasi Tutup
                            </Button>
                          )}
                        </div>
                      )}

                      {!inScope && (
                        <p className="text-[10px] text-amber-700 font-medium">
                          Di luar cakupan wilayah (scope) Anda — hanya baca.
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FUND MANAGEMENT */}
      {activeTab === "funds" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-nc-surface p-4 rounded-[20px] border border-nc-border">
            <div>
              <span className="text-xs font-bold text-nc-navy block">Pilih Kampanye Donasi:</span>
              <p className="text-[11px] text-nc-gray">
                Kelola alokasi pos anggaran, laporan penggunaan dana, dan unggah bukti dokumentasi penyaluran.
              </p>
            </div>

            <select
              value={activeFundCampaign?.id || ""}
              onChange={(e) => {
                const found = campaigns.find((c) => c.id === e.target.value);
                setSelectedFundCampaign(found || null);
              }}
              className="rounded-lg border border-nc-border bg-white px-3 py-2 text-xs font-bold text-nc-navy focus:border-nc-pink-500 focus:outline-none"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.id})
                </option>
              ))}
            </select>
          </div>

          {activeFundCampaign ? (
            <FundManagementPanel
              campaignId={activeFundCampaign.id}
              hasPermission={canEditSelectedFund}
            />
          ) : (
            <Card className="p-8 text-center border-dashed border-nc-border text-xs text-nc-gray">
              Belum ada kampanye donasi untuk dikelola keuangannya.
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: VERIFIKASI PEMBAYARAN DONATUR */}
      {activeTab === "verification" && (
        <DonationVerificationPanel
          transactions={filteredLedger}
          isLoading={isLedgerLoading}
          canVerify={hasFinanceManage || role === "admin"}
          onVerify={async (txId, decision, note) => {
            await verifyTransaction(txId, decision, note, officerActor);
            await refreshLedger();
            await refreshCampaigns();
          }}
          onRefresh={async () => {
            await Promise.all([refreshLedger(), refreshCampaigns()]);
          }}
        />
      )}

      {/* TAB 4: AUDIT LEDGER (READ-ONLY HISTORICAL & VERIFIED SOURCE RECORDS) */}
      {activeTab === "ledger" && (
        <div className="space-y-3">
          <Card className="rounded-[20px] border border-nc-border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-extrabold text-nc-navy">
                  Arsip Catatan Sumber Dana Terverifikasi
                </h2>
                <p className="text-[11px] text-nc-gray">
                  Daftar pencatatan historis dan pemasukan resmi teraudit yang mendasari angka dana terkumpul.
                </p>
              </div>
              <Badge variant="neutral" size="sm" className="text-[11px]">
                {filteredLedger.length} Catatan
              </Badge>
            </div>

            {isLedgerLoading ? (
              <p className="py-6 text-center text-xs text-nc-gray">Memuat catatan audit...</p>
            ) : filteredLedger.length === 0 ? (
              <p className="py-6 text-center text-xs text-nc-gray">Tidak ada catatan sumber dana ditemukan.</p>
            ) : (
              <div className="divide-y divide-nc-border/70">
                {filteredLedger.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[11px] text-nc-navy">
                          {item.reference}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="font-bold text-nc-navy">{item.campaignTitle}</p>
                      <p className="text-[11px] text-nc-gray">
                        Sumber: {item.isAnonymous ? "Donatur Publik (Anonim)" : item.donorName}
                        {item.notes ? ` · ${item.notes}` : ""}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-sm font-extrabold text-nc-navy tabular-nums block">
                        Rp {item.amount.toLocaleString("id-ID")}
                      </span>
                      <span className="text-[10px] text-nc-gray">
                        {new Date(item.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* MODAL: CREATE CAMPAIGN */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Buka Kampanye Donasi Baru"
        size="lg"
      >
        <form onSubmit={handleCreateCampaign} className="space-y-4 py-1 text-left text-xs">
          {modalError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700 flex items-start gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{modalError}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-nc-navy mb-1">
              Kasus Bencana Terkait (Wajib Terverifikasi & Dalam Scope)
            </label>
            <select
              value={incidentId}
              onChange={(e) => {
                setIncidentId(e.target.value);
                const inc = verifiedIncidents.find((i) => i.id === e.target.value);
                if (inc) {
                  setDisasterType(inc.disasterType);
                  setLocation(inc.address);
                }
              }}
              className="w-full rounded-lg border border-nc-border bg-white px-3 py-2 text-xs text-nc-navy focus:border-nc-pink-500 focus:outline-none"
              required
            >
              {verifiedIncidents.length === 0 ? (
                <option value="">Tidak ada kasus terverifikasi dalam scope</option>
              ) : (
                verifiedIncidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.id} - {inc.title} ({inc.disasterType})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Jenis Bencana</label>
              <Input
                value={disasterType}
                onChange={(e) => setDisasterType(e.target.value)}
                placeholder="Banjir / Gempa Bumi / Longsor"
              />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Lokasi Wilayah Terdampak</label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Kecamatan, Kabupaten/Kota"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Nama / Judul Kampanye</label>
            <Input
              placeholder="Cth: Bantuan Darurat Tanggap Banjir Dayeuhkolot"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Target Dana (Rp)</label>
            <Input
              type="text"
              placeholder="0"
              value={targetAmount}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setTargetAmount(val ? parseInt(val, 10).toLocaleString("id-ID") : "");
              }}
              required
            />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Tujuan Penggalangan Dana</label>
            <Input
              placeholder="Cth: Pengadaan sembako, tenda darurat, dan obat-obatan"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Penerima Manfaat</label>
            <Input
              placeholder="Cth: 450 jiwa warga terdampak di Posko Terpadu"
              value={beneficiary}
              onChange={(e) => setBeneficiary(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Tanggal Mulai</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Tanggal Berakhir</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Deskripsi Kondisi & Kebutuhan</label>
            <Textarea
              placeholder="Jelaskan kondisi lapangan dan kebutuhan mendesak masyarakat terdampak..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
            />
          </div>

          {/* Rincian Kebutuhan Builder */}
          <div className="rounded-xl border border-nc-border bg-nc-surface p-3 space-y-2">
            <span className="font-bold text-nc-navy block">Rincian Kebutuhan (Opsional)</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Input
                placeholder="Item kebutuhan"
                value={newNeedItem}
                onChange={(e) => setNewNeedItem(e.target.value)}
              />
              <Input
                placeholder="Jumlah (cth: 200 paket)"
                value={newNeedQty}
                onChange={(e) => setNewNeedQty(e.target.value)}
              />
              <div className="flex gap-1.5">
                <Input
                  placeholder="Estimasi Rp"
                  value={newNeedCost}
                  onChange={(e) => setNewNeedCost(e.target.value.replace(/\D/g, ""))}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!newNeedItem.trim()) return;
                    setNeedsDraft((prev) => [
                      ...prev,
                      {
                        id: `need-${Date.now()}`,
                        item: newNeedItem.trim(),
                        quantity: newNeedQty.trim() || undefined,
                        estimatedCost: newNeedCost ? parseInt(newNeedCost, 10) : undefined,
                        status: "NEEDED",
                      },
                    ]);
                    setNewNeedItem("");
                    setNewNeedQty("");
                    setNewNeedCost("");
                  }}
                >
                  Tambah
                </Button>
              </div>
            </div>
            {needsDraft.map((n) => (
              <div key={n.id} className="flex items-center justify-between text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-nc-border/70">
                <span>
                  <strong>{n.item}</strong> {n.quantity ? `(${n.quantity})` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => setNeedsDraft((prev) => prev.filter((x) => x.id !== n.id))}
                  className="text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              disabled={verifiedIncidents.length === 0}
              className="font-bold"
            >
              Simpan Kampanye (Draft)
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: EDIT CAMPAIGN INFO & NEEDS */}
      <Modal
        isOpen={Boolean(editingCampaign)}
        onClose={() => setEditingCampaign(null)}
        title="Ubah Informasi & Kebutuhan Kampanye"
        size="lg"
      >
        <form onSubmit={handleEditCampaign} className="space-y-3.5 py-1 text-left text-xs">
          {editError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
              {editError}
            </div>
          )}

          <div>
            <label className="block font-bold text-nc-navy mb-1">Judul Kampanye</label>
            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Jenis Bencana</label>
              <Input value={editDisasterType} onChange={(e) => setEditDisasterType(e.target.value)} />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Lokasi Terdampak</label>
              <Input value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Target Dana (Rp)</label>
            <Input
              value={editTargetAmount}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setEditTargetAmount(val ? parseInt(val, 10).toLocaleString("id-ID") : "");
              }}
              required
            />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Tujuan Penggalangan Dana</label>
            <Input value={editPurpose} onChange={(e) => setEditPurpose(e.target.value)} required />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Penerima Manfaat</label>
            <Input value={editBeneficiary} onChange={(e) => setEditBeneficiary(e.target.value)} required />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Deskripsi Kondisi & Kebutuhan</label>
            <Textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div className="rounded-xl border border-nc-border bg-nc-surface p-3 space-y-2">
            <span className="font-bold text-nc-navy block">Rincian Kebutuhan Kampanye</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Input
                placeholder="Nama item kebutuhan"
                value={editNeedItem}
                onChange={(e) => setEditNeedItem(e.target.value)}
              />
              <Input
                placeholder="Jumlah / satuan"
                value={editNeedQty}
                onChange={(e) => setEditNeedQty(e.target.value)}
              />
              <div className="flex gap-1.5">
                <Input
                  placeholder="Estimasi Rp"
                  value={editNeedCost}
                  onChange={(e) => setEditNeedCost(e.target.value.replace(/\D/g, ""))}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!editNeedItem.trim()) return;
                    setEditNeeds((prev) => [
                      ...prev,
                      {
                        id: `need-${Date.now()}`,
                        item: editNeedItem.trim(),
                        quantity: editNeedQty.trim() || undefined,
                        estimatedCost: editNeedCost ? parseInt(editNeedCost, 10) : undefined,
                        status: "NEEDED",
                      },
                    ]);
                    setEditNeedItem("");
                    setEditNeedQty("");
                    setEditNeedCost("");
                  }}
                >
                  Tambah
                </Button>
              </div>
            </div>
            {editNeeds.map((n) => (
              <div key={n.id} className="flex items-center justify-between text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-nc-border/70">
                <span>
                  <strong>{n.item}</strong> {n.quantity ? `(${n.quantity})` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => setEditNeeds((prev) => prev.filter((x) => x.id !== n.id))}
                  className="text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditingCampaign(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: ADD CAMPAIGN UPDATE */}
      <Modal
        isOpen={Boolean(updateCampaignTarget)}
        onClose={() => setUpdateCampaignTarget(null)}
        title="Terbitkan Pembaruan Kampanye"
        size="md"
      >
        <form onSubmit={handleAddUpdate} className="space-y-3.5 py-1 text-left text-xs">
          {updateError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
              {updateError}
            </div>
          )}
          <div>
            <label className="block font-bold text-nc-navy mb-1">Judul Pembaruan</label>
            <Input
              placeholder="Cth: Penyaluran Tahap 2 Logistik Posko"
              value={updateTitle}
              onChange={(e) => setUpdateTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block font-bold text-nc-navy mb-1">Isi Pembaruan</label>
            <Textarea
              placeholder="Jelaskan perkembangan terkini penyaluran atau kondisi di lokasi..."
              value={updateContent}
              onChange={(e) => setUpdateContent(e.target.value)}
              rows={4}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setUpdateCampaignTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Publikasikan Pembaruan
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: RECORD VERIFIED FUND RECEIPT (AUDIT-TRAIL ENFORCED) */}
      <Modal
        isOpen={Boolean(receiptCampaign)}
        onClose={() => setReceiptCampaign(null)}
        title="Catat Pemasukan Dana Terverifikasi"
        size="md"
      >
        <form onSubmit={handleRecordVerifiedReceipt} className="space-y-3.5 py-1 text-left text-xs">
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-blue-800 text-[11px] leading-relaxed">
            Perubahan progres dana terkumpul hanya dapat dilakukan melalui pencatatan dokumen sumber sah disertai nomor referensi resmi dan audit trail otomatis.
          </div>

          {receiptError && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-red-700">
              {receiptError}
            </div>
          )}

          <div>
            <label className="block font-bold text-nc-navy mb-1">Sumber Dana / Lembaga Penyalur</label>
            <Input
              placeholder="Cth: Rekapitulasi BPBD / Mitra Resmi NusaCare"
              value={receiptSourceName}
              onChange={(e) => setReceiptSourceName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Nomor Referensi / Dokumen Sah</label>
            <Input
              placeholder="Cth: BA-TERIMA-2026-014"
              value={receiptReferenceNumber}
              onChange={(e) => setReceiptReferenceNumber(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-nc-navy mb-1">Nominal Terverifikasi (Rp)</label>
              <Input
                placeholder="0"
                value={receiptAmount}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "");
                  setReceiptAmount(v ? parseInt(v, 10).toLocaleString("id-ID") : "");
                }}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-nc-navy mb-1">Penambahan Donatur</label>
              <Input
                type="number"
                min={1}
                value={receiptDonors}
                onChange={(e) => setReceiptDonors(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-nc-navy mb-1">Catatan Verifikasi</label>
            <Textarea
              placeholder="Keterangan tambahan sumber data atau dokumen pendukung..."
              value={receiptNotes}
              onChange={(e) => setReceiptNotes(e.target.value)}
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setReceiptCampaign(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Simpan & Catat Audit
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
