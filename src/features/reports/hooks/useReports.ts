"use client";

import { useState, useEffect, useCallback } from "react";
import { useAutoSync } from "@/lib/hooks/useAutoSync";
import { DisasterReport, CreateReportDTO, ReportStatus } from "@/types/reports";
import { reportsRepository } from "../repositories";
import { useAuth } from "@/lib/auth/AuthContext";

export function useReports(filterStatus?: ReportStatus | "ALL" | "PENDING") {
  const [reports, setReports] = useState<DisasterReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await reportsRepository.getAllReports();
      setReports(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(err instanceof Error ? err.message : "Gagal memuat daftar laporan");
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useAutoSync(() => fetchReports(true));

  const refreshReports = useCallback(() => fetchReports(false), [fetchReports]);

  const filteredReports = reports.filter((report) => {
    if (!filterStatus || filterStatus === "ALL") return true;
    if (filterStatus === "PENDING") {
      return report.status === "UNDER_VERIFICATION" || report.status === "SCREENING";
    }
    return report.status === filterStatus;
  });

  return {
    reports: filteredReports,
    allReports: reports,
    isLoading,
    error,
    refresh: refreshReports,
  };
}

export function useReportDetail(id: string) {
  const [report, setReport] = useState<DisasterReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async (silent = false) => {
    if (!id) return;
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await reportsRepository.getReportById(id);
      if (!data) {
        setError("Laporan tidak ditemukan");
      }
      setReport(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(err instanceof Error ? err.message : "Gagal memuat detail laporan");
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  useAutoSync(() => fetchDetail(true), { enabled: Boolean(id) });

  const refreshDetail = useCallback(() => fetchDetail(false), [fetchDetail]);

  return {
    report,
    isLoading,
    error,
    refresh: refreshDetail,
  };
}

export function useCreateReport() {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitReport = async (dto: CreateReportDTO) => {
    if (!user) {
      throw new Error("Anda harus login untuk membuat laporan bencana.");
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Masuk ke sistem dengan status SUBMITTED untuk diverifikasi oleh Officer
      const created = await reportsRepository.createReport(dto, {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      });

      return created;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengirim laporan bencana";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    submitReport,
    isSubmitting,
    error,
  };
}

export interface VerifyReportPayload {
  level?: "RENDAH" | "TINGGI" | "WASPADA";
  reason?: string;
  evacuationInstruction?: string;
  targetArea?: string;
}

export function useVerificationActions() {
  const { user, hasPermission, isInScope } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const verify = async (
    report: DisasterReport,
    reasonOrPayload?: string | VerifyReportPayload
  ) => {
    if (!hasPermission("report.verify")) {
      throw new Error("Akses ditolak: Anda tidak memiliki permission verifikasi laporan.");
    }
    if (!isInScope(report.scope)) {
      throw new Error(`Akses ditolak: Wilayah laporan (${report.scope.name}) di luar wewenang scope Anda.`);
    }

    setIsProcessing(true);
    setActionError(null);
    try {
      const result = await reportsRepository.verifyReport(
        report.id,
        { id: user?.id || "officer-1", name: user?.name || "Officer" },
        reasonOrPayload
      );
      return result;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal memverifikasi laporan";
      setActionError(msg);
      throw new Error(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const requestMoreInformation = async (
    report: DisasterReport,
    requestedEvidence: string,
    deadline?: string
  ) => {
    if (!hasPermission("evidence.request")) {
      throw new Error("Akses ditolak: Anda tidak memiliki permission meminta bukti tambahan.");
    }
    if (!isInScope(report.scope)) {
      throw new Error(`Akses ditolak: Wilayah laporan (${report.scope.name}) di luar wewenang scope Anda.`);
    }

    setIsProcessing(true);
    setActionError(null);
    try {
      const result = await reportsRepository.requestMoreInformation(
        report.id,
        requestedEvidence,
        deadline,
        user?.name || "Officer"
      );
      return result;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal meminta bukti tambahan";
      setActionError(msg);
      throw new Error(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const reject = async (report: DisasterReport, reason: string) => {
    if (!hasPermission("report.verify")) {
      throw new Error("Akses ditolak: Anda tidak memiliki permission menolak laporan.");
    }
    if (!isInScope(report.scope)) {
      throw new Error(`Akses ditolak: Wilayah laporan (${report.scope.name}) di luar wewenang scope Anda.`);
    }

    setIsProcessing(true);
    setActionError(null);
    try {
      const result = await reportsRepository.rejectReport(
        report.id,
        reason,
        user?.name || "Officer"
      );
      return result;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menolak laporan";
      setActionError(msg);
      throw new Error(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const submitAdditionalEvidence = async (
    reportId: string,
    files: { fileName: string; fileSize: number; mimeType: string; mediaUrl: string; notes?: string }[]
  ) => {
    setIsProcessing(true);
    setActionError(null);
    try {
      const result = await reportsRepository.submitAdditionalEvidence(
        reportId,
        files,
        user?.name || "Warga Pelapor"
      );
      return result;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengirim bukti tambahan";
      setActionError(msg);
      throw new Error(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    verify,
    requestMoreInformation,
    reject,
    submitAdditionalEvidence,
    isProcessing,
    actionError,
  };
}
