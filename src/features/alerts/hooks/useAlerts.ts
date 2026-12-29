"use client";

import { useState, useEffect, useCallback } from "react";
import {
  EmergencyAlert,
  CreateEmergencyAlertDTO,
  EmergencyAlertStatus,
  AlertUrgency,
} from "@/types/alerts";
import { alertsRepository } from "../repositories";

export function useAlerts(filters?: {
  incidentId?: string;
  status?: EmergencyAlertStatus;
  urgency?: AlertUrgency;
}) {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterStatus = filters?.status;
  const filterIncidentId = filters?.incidentId;
  const filterUrgency = filters?.urgency;

  const fetchAlerts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. In browser runtime, fetch live official BMKG alerts from API (always uncached)
      if (typeof window !== "undefined" && !process.env.VITEST) {
        try {
          const res = await fetch("/api/alerts", { cache: "no-store" });
          if (res.ok) {
            const json = await res.json();
            if (json.data && Array.isArray(json.data) && json.data.length > 0) {
              let liveData = json.data as EmergencyAlert[];
              if (filterStatus) liveData = liveData.filter((a) => a.status === filterStatus);
              if (filterIncidentId) liveData = liveData.filter((a) => a.incidentId === filterIncidentId);
              if (filterUrgency) liveData = liveData.filter((a) => a.urgency === filterUrgency);
              setAlerts(liveData);
              setIsLoading(false);
              return;
            }
          }
        } catch {
          // Fallback to local repository
        }
      }

      const data = await alertsRepository.getAlerts({
        status: filterStatus,
        incidentId: filterIncidentId,
        urgency: filterUrgency,
      });
      setAlerts(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat peringatan darurat.");
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus, filterIncidentId, filterUrgency]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const createAlert = async (
    dto: CreateEmergencyAlertDTO,
    officer: { id: string; name: string }
  ) => {
    const res = await alertsRepository.createAlert(dto, officer);
    await fetchAlerts();
    return res;
  };

  const approveAlert = async (id: string, officer: { id: string; name: string }) => {
    const res = await alertsRepository.approveAlert(id, officer);
    await fetchAlerts();
    return res;
  };

  const sendAlert = async (id: string, officer: { id: string; name: string }) => {
    const res = await alertsRepository.sendAlert(id, officer);
    await fetchAlerts();
    return res;
  };

  const updateAlert = async (
    id: string,
    dto: Partial<CreateEmergencyAlertDTO>,
    officer: { id: string; name: string }
  ) => {
    const res = await alertsRepository.updateAlert(id, dto, officer);
    await fetchAlerts();
    return res;
  };

  const resolveAlert = async (
    id: string,
    resolutionNote?: string,
    officer?: { id: string; name: string }
  ) => {
    const res = await alertsRepository.resolveAlert(id, resolutionNote, officer);
    await fetchAlerts();
    return res;
  };

  const markSeen = async (id: string, userId: string) => {
    const res = await alertsRepository.markAlertSeen(id, userId);
    await fetchAlerts();
    return res;
  };

  return {
    alerts,
    isLoading,
    error,
    refresh: fetchAlerts,
    createAlert,
    approveAlert,
    sendAlert,
    updateAlert,
    resolveAlert,
    markSeen,
  };
}

export function useAlertDetail(id: string) {
  const [alert, setAlert] = useState<EmergencyAlert | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlert = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      if (typeof window !== "undefined" && !process.env.VITEST) {
        try {
          const res = await fetch("/api/alerts", { cache: "no-store" });
          if (res.ok) {
            const json = await res.json();
            const list = (json.data || []) as EmergencyAlert[];
            const found = list.find((a) => a.id === id);
            if (found) {
              setAlert(found);
              setIsLoading(false);
              return;
            }
          }
        } catch {
          // Fallback to local store
        }
      }
      const data = await alertsRepository.getAlertById(id);
      setAlert(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail peringatan.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAlert();
  }, [fetchAlert]);

  const markSeen = async (userId: string) => {
    if (!id) return false;
    const res = await alertsRepository.markAlertSeen(id, userId);
    await fetchAlert();
    return res;
  };

  return { alert, isLoading, error, refresh: fetchAlert, markSeen };
}
