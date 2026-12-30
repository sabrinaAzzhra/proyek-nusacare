"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useVolunteerApplications,
  useVolunteerAssignments,
} from "@/features/volunteers/hooks/useVolunteers";
import { VolunteerAssignmentCard } from "@/features/volunteers/components/VolunteerAssignmentCard";
import { useAuth } from "@/lib/auth/AuthContext";
import { VolunteerApplicationStatus } from "@/types/volunteers";
import {
  Calendar,
  Compass,
  FileCheck2,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";

type AppStatusFilter = "ALL" | VolunteerApplicationStatus;

export default function UserVolunteerIndexPage() {
  const { user } = useAuth();
  const userId = user?.id || "";

  const appFilters = useMemo(() => ({ userId: userId || "__pending__" }), [userId]);
  const { applications, isLoading: isAppsLoading } = useVolunteerApplications(appFilters);

  const asgFilters = useMemo(() => ({ volunteerId: userId || "__pending__" }), [userId]);
  const {
    assignments,
    isLoading: isAsgLoading,
    refresh: refreshAssignments,
  } = useVolunteerAssignments(asgFilters);

  const myApplications = useMemo(
    () => (!userId ? [] : applications.filter((a) => !a.userId || a.userId === userId)),
    [applications, userId]
  );

  const myAssignments = useMemo(
    () => (!userId ? [] : assignments.filter((a) => !a.volunteerId || a.volunteerId === userId)),
    [assignments, userId]
  );

  const [statusFilter, setStatusFilter] = useState<AppStatusFilter>("ALL");

  const filteredApplications = useMemo(() => {
    if (statusFilter === "ALL") return myApplications;
    return myApplications.filter((a) => a.status === statusFilter);
  }, [myApplications, statusFilter]);

  return (
    <MobileShell title="Relawan Saya">
      <div className="mx-auto max-w-4xl space-y-6 pb-16 text-left">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-nc-navy">
              Aktivitas Relawan Saya
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Pantau status pendaftaran relawan dan penugasan lapangan resmi akun Anda.
            </p>
          </div>

          <Link href="/volunteers">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-xs font-semibold"
              leftIcon={<Compass className="h-4 w-4 text-nc-blue-500" />}
            >
              Program Relawan Publik
            </Button>
          </Link>
        </div>

        {/* Summary KPI */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Card className="rounded-2xl border border-nc-border bg-white p-4">
            <span className="text-xs font-semibold text-nc-gray">Total Pendaftaran</span>
            <p className="mt-1.5 text-2xl font-black text-nc-navy tabular-nums">
              {myApplications.length}
            </p>
            <span className="text-[11px] text-nc-gray">Lamaran relawan dikirim</span>
          </Card>
          <Card className="rounded-2xl border border-nc-border bg-white p-4">
            <span className="text-xs font-semibold text-nc-gray">Disetujui (Approved)</span>
            <p className="mt-1.5 text-2xl font-black text-emerald-600 tabular-nums">
              {myApplications.filter((a) => a.status === "APPROVED").length}
            </p>
            <span className="text-[11px] text-nc-gray">Lolos seleksi petugas</span>
          </Card>
          <Card className="rounded-2xl border border-nc-border bg-white p-4">
            <span className="text-xs font-semibold text-nc-gray">Penugasan Lapangan</span>
            <p className="mt-1.5 text-2xl font-black text-nc-purple-600 tabular-nums">
              {myAssignments.length}
            </p>
            <span className="text-[11px] text-nc-gray">Surat tugas aktif/selesai</span>
          </Card>
        </div>

        {/* Active Assignments Section */}
        <section aria-label="Penugasan Lapangan Saya" className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-nc-blue-600" />
            <h2 className="text-sm sm:text-base font-bold text-nc-navy">
              Detail Penugasan Resmi ({myAssignments.length})
            </h2>
          </div>

          {isAsgLoading ? (
            <div className="h-32 rounded-2xl bg-slate-200/60 animate-pulse" />
          ) : myAssignments.length === 0 ? (
            <Card className="rounded-2xl border border-dashed border-nc-border bg-white p-6 text-xs text-nc-gray">
              Belum ada surat penugasan resmi yang diterbitkan. Penugasan akan muncul di sini setelah pendaftaran Anda berstatus <strong className="text-nc-navy">APPROVED</strong> dan dijadwalkan oleh Officer.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myAssignments.map((asg) => (
                <VolunteerAssignmentCard
                  key={asg.id}
                  assignment={asg}
                  onStatusUpdated={() => refreshAssignments()}
                />
              ))}
            </div>
          )}
        </section>

        {/* Applications List Section */}
        <section aria-label="Pendaftaran Relawan Saya" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-nc-purple-600" />
              <h2 className="text-sm sm:text-base font-bold text-nc-navy">
                Riwayat Pendaftaran Relawan
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { value: "ALL", label: "Semua" },
                { value: "PENDING", label: "PENDING" },
                { value: "APPROVED", label: "APPROVED" },
                { value: "WAITLISTED", label: "WAITLISTED" },
                { value: "REJECTED", label: "REJECTED" },
              ].map((st) => (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => setStatusFilter(st.value as AppStatusFilter)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    statusFilter === st.value
                      ? "bg-nc-blue-500 text-white"
                      : "bg-white border border-nc-border text-nc-gray hover:text-nc-navy"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {isAppsLoading ? (
            <div className="space-y-3">
              <div className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
            </div>
          ) : myApplications.length === 0 ? (
            <Card className="rounded-2xl border border-dashed border-nc-border bg-white p-10 text-center space-y-3">
              <Users className="mx-auto h-9 w-9 text-slate-300" />
              <div className="space-y-1 max-w-md mx-auto">
                <p className="text-sm font-bold text-nc-navy">Belum Ada Pendaftaran Relawan</p>
                <p className="text-xs text-nc-gray">
                  Anda belum mendaftar pada kegiatan relawan. Status seleksi (PENDING, APPROVED, WAITLISTED, atau REJECTED) akan muncul di sini.
                </p>
              </div>
              <div className="pt-1">
                <Link href="/volunteers">
                  <Button size="sm" variant="outline">
                    Jelajahi Program Relawan Publik
                  </Button>
                </Link>
              </div>
            </Card>
          ) : filteredApplications.length === 0 ? (
            <Card className="rounded-2xl border border-nc-border bg-white p-8 text-center text-xs text-nc-gray">
              Tidak ada pendaftaran relawan pada status {statusFilter}.
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredApplications.map((app) => {
                const linkedAssignment = myAssignments.find(
                  (a) => a.applicationId === app.id
                );
                return (
                  <Card
                    key={app.id}
                    className="rounded-2xl border border-nc-border bg-white p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-nc-gray">
                            {app.id}
                          </span>
                          <StatusBadge status={app.status} />
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-nc-navy">
                          {app.opportunityTitle}
                        </h3>
                        <p className="text-xs text-nc-blue-600 font-semibold">
                          {app.incidentTitle}
                        </p>
                      </div>

                      <Badge variant="neutral" size="sm" className="text-[11px]">
                        {app.profileSnapshot.availability}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {app.profileSnapshot.skills.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-lg bg-slate-100 px-2.5 py-0.5 font-medium text-nc-navy"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>

                    {app.reviewNotes && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                        <strong className="text-nc-navy">Catatan Seleksi: </strong>
                        {app.reviewNotes}
                      </div>
                    )}

                    {linkedAssignment && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 space-y-1">
                        <p className="font-bold flex items-center gap-1.5">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                          Penugasan Diterbitkan: {linkedAssignment.teamName || "Regu Lapangan"} ({linkedAssignment.status})
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span>{linkedAssignment.location}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {linkedAssignment.startDate} – {linkedAssignment.endDate}
                          </span>
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-nc-gray">
                      <span>
                        Diajukan: {new Date(app.submittedAt).toLocaleDateString("id-ID")}
                      </span>
                      {app.campaignId && (
                        <Link
                          href={`/app/volunteer/${app.campaignId}`}
                          className="font-bold text-nc-blue-600 hover:underline"
                        >
                          Lihat Info Kegiatan →
                        </Link>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </MobileShell>
  );
}
