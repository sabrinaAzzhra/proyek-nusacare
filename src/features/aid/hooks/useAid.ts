"use client";

import { useState, useEffect, useCallback } from "react";
import { useAutoSync } from "@/lib/hooks/useAutoSync";
import {
  AidRequest,
  CreateAidRequestDTO,
  AidTrackingEvent,
  AddTrackingEventDTO,
  AidRequestStatus,
  AidUrgency,
  AidSummary,
} from "@/types/aid";
import { aidRepository } from "../repositories";

export function useAidRequests(filters?: {
  incidentId?: string;
  requesterId?: string;
  status?: AidRequestStatus;
  urgency?: AidUrgency;
}) {
  const [requests, setRequests] = useState<AidRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterIncidentId = filters?.incidentId;
  const filterRequesterId = filters?.requesterId;
  const filterStatus = filters?.status;
  const filterUrgency = filters?.urgency;

  const fetchRequests = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await aidRepository.getAidRequests({
        incidentId: filterIncidentId,
        requesterId: filterRequesterId,
        status: filterStatus,
        urgency: filterUrgency,
      });
      setRequests(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(err instanceof Error ? err.message : "Gagal memuat permohonan bantuan.");
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [filterIncidentId, filterRequesterId, filterStatus, filterUrgency]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useAutoSync(() => fetchRequests(true));

  const refreshRequests = useCallback(() => fetchRequests(false), [fetchRequests]);

  const createRequest = async (
    dto: CreateAidRequestDTO,
    user: { id: string; name: string; role?: string }
  ) => {
    const res = await aidRepository.createAidRequest(dto, user);
    await fetchRequests();
    return res;
  };

  const reviewRequest = async (id: string, officer: { id: string; name: string }) => {
    const res = await aidRepository.reviewAidRequest(id, officer);
    await fetchRequests();
    return res;
  };

  const verifyRequest = async (id: string, officer: { id: string; name: string }) => {
    const res = await aidRepository.verifyAidRequest(id, officer);
    await fetchRequests();
    return res;
  };

  const rejectRequest = async (
    id: string,
    reason: string,
    officer: { id: string; name: string }
  ) => {
    const res = await aidRepository.rejectAidRequest(id, reason, officer);
    await fetchRequests();
    return res;
  };

  const requestInfo = async (
    id: string,
    note: string,
    officer: { id: string; name: string }
  ) => {
    const res = await aidRepository.requestAidInfo(id, note, officer);
    await fetchRequests();
    return res;
  };

  const matchRequest = async (
    id: string,
    source: string,
    officer: { id: string; name: string }
  ) => {
    const res = await aidRepository.matchAidRequest(id, source, officer);
    await fetchRequests();
    return res;
  };

  const assignDelivery = async (
    id: string,
    courier: string,
    officer: { id: string; name: string }
  ) => {
    const res = await aidRepository.assignAidDelivery(id, courier, officer);
    await fetchRequests();
    return res;
  };

  const startDelivery = async (id: string, actor: { id: string; name: string }) => {
    const res = await aidRepository.startAidDelivery(id, actor);
    await fetchRequests();
    return res;
  };

  const deliver = async (
    id: string,
    proofUrl?: string,
    actor?: { id: string; name: string }
  ) => {
    const res = await aidRepository.deliverAid(id, proofUrl, actor);
    await fetchRequests();
    return res;
  };

  const confirmReceived = async (
    id: string,
    user: { id: string; name: string },
    note?: string
  ) => {
    const res = await aidRepository.confirmAidReceived(id, user, note);
    await fetchRequests();
    return res;
  };

  const reportIssue = async (
    id: string,
    note: string,
    actor: { id: string; name: string }
  ) => {
    const res = await aidRepository.reportAidIssue(id, note, actor);
    await fetchRequests();
    return res;
  };

  return {
    requests,
    isLoading,
    error,
    refresh: refreshRequests,
    createRequest,
    reviewRequest,
    verifyRequest,
    rejectRequest,
    requestInfo,
    matchRequest,
    assignDelivery,
    startDelivery,
    deliver,
    confirmReceived,
    reportIssue,
  };
}

export function useAidTracking(aidRequestId: string) {
  const [timeline, setTimeline] = useState<AidTrackingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTimeline = useCallback(async (silent = false) => {
    if (!aidRequestId) return;
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const data = await aidRepository.getTrackingTimeline(aidRequestId);
      setTimeline(data);
    } catch (err: unknown) {
      if (!silent) {
        setError(err instanceof Error ? err.message : "Gagal memuat riwayat pelacakan.");
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, [aidRequestId]);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  useAutoSync(() => fetchTimeline(true), { enabled: Boolean(aidRequestId) });

  const refreshTimeline = useCallback(() => fetchTimeline(false), [fetchTimeline]);

  const addEvent = async (
    dto: AddTrackingEventDTO,
    actor: { id: string; name: string }
  ) => {
    const res = await aidRepository.addTrackingEvent(dto, actor);
    await fetchTimeline();
    return res;
  };

  return {
    timeline,
    isLoading,
    error,
    refresh: refreshTimeline,
    addEvent,
  };
}

export function useAidSummary(incidentId?: string) {
  const [summary, setSummary] = useState<AidSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await aidRepository.getAidSummary(incidentId);
      setSummary(data);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [incidentId]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return { summary, isLoading, refresh: fetchSummary };
}
