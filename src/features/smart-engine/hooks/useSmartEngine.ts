"use client";

import { useState, useEffect, useCallback } from "react";
import { smartEngineRepository } from "../repositories";
import {
  ReportMatchCandidate,
  ConfidenceAssessment,
  PriorityRecommendation,
  VolunteerMatchResult,
  CandidateAlertInsight,
  UserRecommendation,
  PriorityLevel,
} from "@/types/smartEngine";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";

export function useSmartReportMatches(reportId: string) {
  const [matches, setMatches] = useState<ReportMatchCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    if (!reportId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await smartEngineRepository.getReportMatches(reportId);
      setMatches(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memproses pencocokan laporan.");
    } finally {
      setIsLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  return { matches, isLoading, error, refresh: fetchMatches };
}

export function useSmartConfidence(reportId: string) {
  const [assessment, setAssessment] = useState<ConfidenceAssessment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfidence = useCallback(async () => {
    if (!reportId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await smartEngineRepository.getConfidenceAssessment(reportId);
      setAssessment(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat analisis keyakinan laporan.");
    } finally {
      setIsLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    fetchConfidence();
  }, [fetchConfidence]);

  return { assessment, isLoading, error, refresh: fetchConfidence };
}

export function useSmartPriority(incidentId: string) {
  const [recommendation, setRecommendation] = useState<PriorityRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchPriority = useCallback(async () => {
    if (!incidentId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await smartEngineRepository.getPriorityRecommendation(incidentId);
      setRecommendation(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menghitung rekomendasi prioritas.");
    } finally {
      setIsLoading(false);
    }
  }, [incidentId]);

  useEffect(() => {
    fetchPriority();
  }, [fetchPriority]);

  const overridePriority = async (priority: PriorityLevel, reason: string) => {
    if (!user) {
      showToast({ title: "Akses Ditolak", message: "Hanya petugas yang dapat menyesuaikan prioritas.", type: "error" });
      throw new Error("Pengguna belum login.");
    }

    try {
      const updated = await smartEngineRepository.overridePriority(
        incidentId,
        priority,
        reason,
        { id: user.id, name: user.name }
      );
      setRecommendation(updated);
      showToast({
        title: "Penyesuaian Disimpan",
        message: `Prioritas berhasil disesuaikan secara manual menjadi ${priority}.`,
        type: "success",
      });
      return updated;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan penyesuaian prioritas.";
      showToast({ title: "Gagal", message: msg, type: "error" });
      throw err;
    }
  };

  return { recommendation, isLoading, error, overridePriority, refresh: fetchPriority };
}

export function useSmartVolunteerMatching(opportunityId: string) {
  const [matchResults, setMatchResults] = useState<VolunteerMatchResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    if (!opportunityId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await smartEngineRepository.getVolunteerMatches(opportunityId);
      setMatchResults(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memproses pencocokan relawan.");
    } finally {
      setIsLoading(false);
    }
  }, [opportunityId]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  return { matchResults, isLoading, error, refresh: fetchMatches };
}

export function useSmartAlertInsight(incidentId: string) {
  const [insight, setInsight] = useState<CandidateAlertInsight | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInsight = useCallback(async () => {
    if (!incidentId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await smartEngineRepository.getAlertInsight(incidentId);
      setInsight(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat kandidat peringatan dini.");
    } finally {
      setIsLoading(false);
    }
  }, [incidentId]);

  useEffect(() => {
    fetchInsight();
  }, [fetchInsight]);

  return { insight, isLoading, error, refresh: fetchInsight };
}

const DEFAULT_SKILLS = ["Logistik", "P3K"];

export function useUserRecommendations(userRegion = "Jawa Barat", userSkills: string[] = DEFAULT_SKILLS) {
  const [recommendations, setRecommendations] = useState<UserRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const userId = user?.id;
  const skillsKey = Array.isArray(userSkills) ? userSkills.join(",") : "";

  const fetchRecommendations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await smartEngineRepository.getUserRecommendations(userId, userRegion, userSkills);
      setRecommendations(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat rekomendasi cerdas.");
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, userRegion, skillsKey]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return { recommendations, isLoading, error, refresh: fetchRecommendations };
}
