"use client";

import { useState, useEffect, useCallback } from "react";
import { NeedsAssessment, NeedItem, ResponseFlags, AssessmentImpact, AssessmentPriority } from "@/types/assessments";
import { assessmentsRepository } from "../repositories";
import { incidentsRepository } from "@/features/incidents/repositories";
import { useAuth } from "@/lib/auth/AuthContext";

export function useAssessment(incidentId: string) {
  const { user, hasPermission, isInScope } = useAuth();
  const [assessment, setAssessment] = useState<NeedsAssessment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAssessment = useCallback(async () => {
    if (!incidentId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await assessmentsRepository.getAssessmentByIncidentId(incidentId);
      setAssessment(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat asesmen kebutuhan");
    } finally {
      setIsLoading(false);
    }
  }, [incidentId]);

  useEffect(() => {
    fetchAssessment();
  }, [fetchAssessment]);

  const saveAssessment = async (data: {
    impact: AssessmentImpact;
    needs: NeedItem[];
    priority: AssessmentPriority;
    responseFlags: ResponseFlags;
    isCompleted?: boolean;
  }) => {
    if (!hasPermission("assessment.manage") && !hasPermission("partner.assessment")) {
      throw new Error("Akses ditolak: Anda tidak memiliki permission mengelola asesmen kebutuhan.");
    }

    const inc = await incidentsRepository.getIncidentById(incidentId);
    if (inc && !isInScope(inc.scope)) {
      throw new Error(`Akses ditolak: Insiden '${inc.title}' (${inc.scope.name}) di luar wewenang scope Anda.`);
    }

    setIsSaving(true);
    setError(null);

    try {
      const saved = await assessmentsRepository.saveAssessment({
        incidentId,
        impact: data.impact,
        needs: data.needs,
        priority: data.priority,
        responseFlags: data.responseFlags,
        officer: {
          id: user?.id || "officer-1",
          name: user?.name || "Petugas Asesmen",
          role: user?.role || "officer",
        },
        isCompleted: data.isCompleted,
      });
      setAssessment(saved);
      return saved;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan asesmen";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    assessment,
    isLoading,
    isSaving,
    error,
    saveAssessment,
    refresh: fetchAssessment,
  };
}
