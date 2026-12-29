"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCheck, Archive, ChevronRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { NotificationItem, NotificationPreference } from "@/types/notifications";
import { Role } from "@/types/role";

interface NotificationCenterViewProps {
  userId: string;
  role: Role;
  title?: string;
  subtitle?: string;
  defaultTab?: "inbox" | "preferences" | "logs";
}

type CategoryGroup =
  | "ALL"
  | "Citizen Report"
  | "BMKG Early Warning"
  | "BNPB/BPBD Information"
  | "Volunteer Activity"
  | "Volunteer Application"
  | "System Notification";

const CATEGORY_TABS: { key: CategoryGroup; label: string }[] = [
  { key: "ALL", label: "Semua" },
  { key: "Citizen Report", label: "Citizen Report" },
  { key: "BMKG Early Warning", label: "BMKG Early Warning" },
  { key: "BNPB/BPBD Information", label: "BNPB/BPBD Information" },
  { key: "Volunteer Activity", label: "Volunteer Activity" },
  { key: "Volunteer Application", label: "Volunteer Application" },
  { key: "System Notification", label: "System Notification" },
];

function matchesCategoryGroup(itemCategory: string, group: CategoryGroup): boolean {
  if (group === "ALL") return true;
  if (itemCategory === group) return true;
  if (group === "Citizen Report") {
    return itemCategory === "Report" || itemCategory === "Verification";
  }
  if (group === "BMKG Early Warning") {
    return itemCategory === "Emergency";
  }
  if (group === "BNPB/BPBD Information") {
    return itemCategory === "Incident" || itemCategory === "Aid";
  }
  if (group === "Volunteer Activity") {
    return itemCategory === "Volunteer" || itemCategory === "Assignment";
  }
  return false;
}

function getSemanticPriorityLabel(priority?: string) {
  if (priority === "CRITICAL") {
    return { text: "Prioritas Kritis", variant: "critical" as const };
  }
  if (priority === "HIGH") {
    return { text: "Penting", variant: "warning" as const };
  }
  return null;
}

function getMeaningfulCategoryTone(category: string): "critical" | "warning" | "blue" | "neutral" {
  if (category.includes("BMKG") || category === "Emergency") return "critical";
  if (category.includes("Citizen") || category === "Report" || category === "Verification") return "warning";
  if (category.includes("BNPB") || category.includes("BPBD") || category === "Incident") return "blue";
  return "neutral";
}

export function NotificationCenterView({
  userId,
  role,
  title = "Pusat Notifikasi",
  subtitle = "Pantau peringatan dini resmi, laporan masyarakat, aktivitas relawan, dan pembaruan layanan Anda.",
  defaultTab = "inbox",
}: NotificationCenterViewProps) {
  const {
    notifications,
    preferences,
    deliveryLogs,
    externalSourceLogs,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    archive,
    savePreferences,
  } = useNotifications(userId);

  const [sectionTab, setSectionTab] = useState<"inbox" | "preferences" | "logs">(defaultTab);
  const [statusTab, setStatusTab] = useState<"ACTIVE" | "UNREAD" | "ARCHIVED">("ACTIVE");
  const [categoryFilter, setCategoryFilter] = useState<CategoryGroup>("ALL");
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);
  const [prefMessage, setPrefMessage] = useState<string | null>(null);

  const canViewLogs = role === "admin" || role === "officer";

  const activeCount = useMemo(
    () => notifications.filter((n) => n.status !== "ARCHIVED").length,
    [notifications]
  );

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (statusTab === "UNREAD" && n.status !== "UNREAD") return false;
      if (statusTab === "ARCHIVED" && n.status !== "ARCHIVED") return false;
      if (statusTab === "ACTIVE" && n.status === "ARCHIVED") return false;
      return matchesCategoryGroup(n.category, categoryFilter);
    });
  }, [notifications, statusTab, categoryFilter]);

  const handleSelectNotif = (item: NotificationItem) => {
    setSelectedNotif(item);
    if (item.status === "UNREAD") {
      void markAsRead(item.id);
    }
  };

  const togglePref = async (key: keyof NotificationPreference) => {
    if (!preferences) return;
    const next: NotificationPreference = {
      ...preferences,
      [key]: !Boolean(preferences[key]),
    };
    await savePreferences(next);
    setPrefMessage("Preferensi saluran notifikasi berhasil disimpan.");
    setTimeout(() => setPrefMessage(null), 3000);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Editorial Page Header directly on background */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-nc-navy">
            {title}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        </div>

        {unreadCount > 0 && sectionTab === "inbox" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => void markAllAsRead()}
            leftIcon={<CheckCheck className="h-4 w-4 text-nc-navy" />}
            className="shrink-0 border-slate-200 bg-white text-nc-navy hover:bg-slate-50"
          >
            Tandai semua dibaca
          </Button>
        )}
      </div>

      {/* Primary Section Tabs (Clean Editorial Underline) */}
      <div className="border-b border-slate-200 flex flex-wrap gap-6">
        <button
          type="button"
          onClick={() => setSectionTab("inbox")}
          className={`pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px ${
            sectionTab === "inbox"
              ? "border-nc-pink-500 text-nc-navy"
              : "border-transparent text-slate-500 hover:text-nc-navy"
          }`}
        >
          Kotak Masuk
          <span className="ml-1.5 text-xs font-medium text-slate-400 tabular-nums">
            ({activeCount})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSectionTab("preferences")}
          className={`pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px ${
            sectionTab === "preferences"
              ? "border-nc-pink-500 text-nc-navy"
              : "border-transparent text-slate-500 hover:text-nc-navy"
          }`}
        >
          Preferensi Email & Web
        </button>

        {canViewLogs && (
          <button
            type="button"
            onClick={() => setSectionTab("logs")}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px ${
              sectionTab === "logs"
                ? "border-nc-pink-500 text-nc-navy"
                : "border-transparent text-slate-500 hover:text-nc-navy"
            }`}
          >
            Log Pengiriman & Integrasi
            <span className="ml-1.5 text-xs font-medium text-slate-400 tabular-nums">
              ({deliveryLogs.length + externalSourceLogs.length})
            </span>
          </button>
        )}
      </div>

      {/* Section 1: Unified Notification Workspace */}
      {sectionTab === "inbox" && (
        <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
          {/* Integrated Quiet Filter Toolbar */}
          <div className="border-b border-slate-200/80 px-4 sm:px-6 py-3.5 space-y-3 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Status Switch */}
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100/90 p-1">
                {(["ACTIVE", "UNREAD", "ARCHIVED"] as const).map((tab) => {
                  const isActive = statusTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusTab(tab)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-white text-nc-navy shadow-[0_1px_2px_rgba(23,37,84,0.06)]"
                          : "text-slate-600 hover:text-nc-navy"
                      }`}
                    >
                      {tab === "ACTIVE"
                        ? "Semua Aktif"
                        : tab === "UNREAD"
                        ? `Belum Dibaca (${unreadCount})`
                        : "Arsip"}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-slate-500 tabular-nums">
                {filtered.length} notifikasi ditampilkan
              </span>
            </div>

            {/* Clean Inline Category Filter Strip */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {CATEGORY_TABS.map((cat) => {
                const isSelected = categoryFilter === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategoryFilter(cat.key)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-nc-pink-50 text-nc-pink-700 font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-nc-navy"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unified Split Inbox (List Left, Reading Pane Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[340px]">
            {/* Notification List Column */}
            <div className="lg:col-span-7 divide-y divide-slate-100">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  <div className="h-14 w-full rounded-lg bg-slate-100 animate-pulse" />
                  <div className="h-14 w-full rounded-lg bg-slate-100 animate-pulse" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="px-6 py-12 text-left sm:text-center max-w-md mx-auto space-y-1.5">
                  <p className="text-sm font-semibold text-nc-navy">
                    Belum ada notifikasi pada filter ini
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Notifikasi baru akan muncul di sini saat ada laporan masyarakat, peringatan resmi BMKG/BNPB/BPBD, atau perkembangan kegiatan relawan.
                  </p>
                </div>
              ) : (
                filtered.map((item) => {
                  const isSelected = selectedNotif?.id === item.id;
                  const isUnread = item.status === "UNREAD";
                  const priorityMeta = getSemanticPriorityLabel(item.priority);

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectNotif(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSelectNotif(item);
                        }
                      }}
                      className={`px-5 py-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-slate-50 ${
                        isSelected
                          ? "bg-nc-pink-50/40"
                          : isUnread
                          ? "bg-slate-50/70 hover:bg-slate-50"
                          : "bg-white hover:bg-slate-50/70"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Minimal Unread Dot */}
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            isUnread ? "bg-nc-pink-500" : "bg-transparent"
                          }`}
                          aria-label={isUnread ? "Belum dibaca" : undefined}
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold text-slate-500">
                                {item.category}
                              </span>
                              {priorityMeta && (
                                <Badge variant={priorityMeta.variant} size="sm">
                                  {priorityMeta.text}
                                </Badge>
                              )}
                            </div>

                            <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                              {new Date(item.createdAt).toLocaleString("id-ID", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>

                          <h3
                            className={`text-sm leading-snug ${
                              isUnread ? "font-bold text-nc-navy" : "font-medium text-nc-navy"
                            }`}
                          >
                            {item.title}
                          </h3>

                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {item.message}
                          </p>

                          <div
                            className="pt-1.5 flex items-center justify-between gap-2 text-[11px]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-slate-400 truncate">
                              {item.source || "Sistem NusaCare"}
                            </span>

                            <div className="flex items-center gap-3 shrink-0">
                              {item.status !== "ARCHIVED" && (
                                <button
                                  type="button"
                                  onClick={() => void archive(item.id)}
                                  className="text-slate-500 hover:text-nc-navy font-medium transition-colors"
                                >
                                  Arsipkan
                                </button>
                              )}
                              <Link
                                href={item.deepLink}
                                className="inline-flex items-center gap-0.5 font-semibold text-nc-blue-600 hover:underline"
                              >
                                Buka <ChevronRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Editorial Detail Reading Pane */}
            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200/80 bg-slate-50/40 p-5 sm:p-6">
              {!selectedNotif ? (
                <div className="h-full flex flex-col justify-center py-6 text-left lg:px-2 space-y-1.5">
                  <p className="text-sm font-semibold text-nc-navy">Detail Notifikasi</p>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                    Pilih salah satu notifikasi dari daftar untuk membaca isi pesan lengkap, sumber informasi, dan tautan tindak lanjut.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-2 border-b border-slate-200/80 pb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={getMeaningfulCategoryTone(selectedNotif.category)} size="sm">
                        {selectedNotif.category}
                      </Badge>
                      {getSemanticPriorityLabel(selectedNotif.priority) && (
                        <Badge
                          variant={getSemanticPriorityLabel(selectedNotif.priority)!.variant}
                          size="sm"
                        >
                          {getSemanticPriorityLabel(selectedNotif.priority)!.text}
                        </Badge>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-nc-navy leading-snug">
                      {selectedNotif.title}
                    </h2>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {selectedNotif.message}
                  </p>

                  <dl className="divide-y divide-slate-200/70 border-y border-slate-200/70 text-xs">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Sumber</dt>
                      <dd className="font-semibold text-nc-navy text-right">
                        {selectedNotif.source || "Sistem NusaCare"}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Wilayah / Scope</dt>
                      <dd className="font-semibold text-nc-navy text-right">
                        {selectedNotif.scope?.name || "Nasional"}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Waktu Terkirim</dt>
                      <dd className="font-semibold text-nc-navy text-right tabular-nums">
                        {new Date(selectedNotif.createdAt).toLocaleString("id-ID")}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <Link href={selectedNotif.deepLink} className="flex-1">
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full bg-nc-navy hover:bg-nc-navy/90 text-white font-semibold"
                        rightIcon={<ChevronRight className="h-4 w-4" />}
                      >
                        Buka Halaman Terkait
                      </Button>
                    </Link>
                    {selectedNotif.status !== "ARCHIVED" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          void archive(selectedNotif.id);
                          setSelectedNotif(null);
                        }}
                        leftIcon={<Archive className="h-3.5 w-3.5" />}
                        className="border-slate-200 bg-white text-slate-700"
                      >
                        Arsipkan
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Clean Hairline Settings Sheet */}
      {sectionTab === "preferences" && preferences && (
        <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
          <div className="border-b border-slate-200/80 px-5 sm:px-6 py-4 space-y-1">
            <h2 className="text-base font-bold text-nc-navy">
              Preferensi Saluran & Kategori Notifikasi
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Atur channel pengiriman notifikasi web dan email sesuai kebutuhan Anda. Push notification aplikasi mobile disiapkan untuk integrasi tim mobile mendatang.
            </p>
            {prefMessage && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{prefMessage}</span>
              </div>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {[
              {
                key: "inAppEnabled" as const,
                title: "Notifikasi In-App Website",
                desc: "Tampilkan pemberitahuan pada Notification Center dan ikon lonceng header.",
              },
              {
                key: "emailEnabled" as const,
                title: "Notifikasi Email Resmi",
                desc: "Kirim ringkasan atau peringatan penting ke email akun Anda.",
              },
              {
                key: "citizenReportEnabled" as const,
                title: "Laporan Masyarakat (Citizen Report)",
                desc: "Pembaruan status laporan atau antrean verifikasi wilayah Anda.",
              },
              {
                key: "bmkgEnabled" as const,
                title: "Peringatan Dini BMKG",
                desc: "Peringatan cuaca ekstrem, gempabumi, dan nowcast resmi dari BMKG.",
              },
              {
                key: "bnpbBpbdEnabled" as const,
                title: "Informasi Resmi BNPB / BPBD",
                desc: "Informasi operasional dan buletin kebencanaan resmi dari BNPB/BPBD.",
              },
              {
                key: "volunteerEnabled" as const,
                title: "Aktivitas & Pendaftaran Relawan",
                desc: "Pembaruan kegiatan relawan dan status pendaftaran dari aplikasi mobile.",
              },
            ].map((item) => {
              const checked = Boolean(preferences[item.key]);
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-semibold text-nc-navy">{item.title}</p>
                    <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.title}
                    onClick={() => void togglePref(item.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 ${
                      checked ? "bg-nc-pink-500" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                        checked ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 3: Audit Logs (Officer / Admin only) */}
      {sectionTab === "logs" && canViewLogs && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
            <div className="border-b border-slate-200/80 px-5 py-3.5">
              <h2 className="text-sm font-bold text-nc-navy">
                Log Pengiriman Email & Notifikasi
              </h2>
            </div>
            {deliveryLogs.length === 0 ? (
              <p className="text-xs text-slate-500 px-5 py-6">Belum ada catatan pengiriman email.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200/80 bg-slate-50/80 text-slate-500">
                    <tr>
                      <th className="px-5 py-2.5 font-semibold">Penerima</th>
                      <th className="px-4 py-2.5 font-semibold">Channel</th>
                      <th className="px-4 py-2.5 font-semibold">Provider</th>
                      <th className="px-4 py-2.5 font-semibold">Status</th>
                      <th className="px-4 py-2.5 font-semibold">Catatan</th>
                      <th className="px-5 py-2.5 font-semibold">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {deliveryLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3 font-medium text-nc-navy">
                          {log.recipientEmail || log.recipientId}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{log.channel}</td>
                        <td className="px-4 py-3 uppercase text-slate-600">{log.provider}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              log.status === "SENT"
                                ? "green"
                                : log.status === "SKIPPED"
                                ? "warning"
                                : "critical"
                            }
                            size="sm"
                          >
                            {log.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-500">{log.errorMessage || "-"}</td>
                        <td className="px-5 py-3 text-slate-500 tabular-nums">
                          {new Date(log.createdAt).toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
            <div className="border-b border-slate-200/80 px-5 py-3.5">
              <h2 className="text-sm font-bold text-nc-navy">
                Log Sinkronisasi Sumber Resmi BMKG / BNPB / BPBD
              </h2>
            </div>
            {externalSourceLogs.length === 0 ? (
              <p className="text-xs text-slate-500 px-5 py-6">
                Belum ada log sinkronisasi sumber eksternal.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200/80 bg-slate-50/80 text-slate-500">
                    <tr>
                      <th className="px-5 py-2.5 font-semibold">Sumber</th>
                      <th className="px-4 py-2.5 font-semibold">Status</th>
                      <th className="px-4 py-2.5 font-semibold">Diambil / Masuk</th>
                      <th className="px-4 py-2.5 font-semibold">Notifikasi</th>
                      <th className="px-4 py-2.5 font-semibold">Keterangan</th>
                      <th className="px-5 py-2.5 font-semibold">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {externalSourceLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3 font-semibold text-nc-navy">{log.source}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              log.status === "SUCCESS"
                                ? "green"
                                : log.status === "PARTIAL" || log.status === "UNAVAILABLE"
                                ? "warning"
                                : "critical"
                            }
                            size="sm"
                          >
                            {log.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600 tabular-nums">
                          {log.recordsFetched} / {log.recordsInserted}
                        </td>
                        <td className="px-4 py-3 text-slate-600 tabular-nums">
                          {log.notificationsSent}
                        </td>
                        <td className="px-4 py-3 text-slate-500">{log.errorMessage || "-"}</td>
                        <td className="px-5 py-3 text-slate-500 tabular-nums">
                          {new Date(log.syncedAt).toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
