"use client";

import { useState, useEffect, useCallback } from "react";
import { Incident, IncidentStatus } from "@/types/incidents";
import { incidentsRepository } from "../repositories";

export function useIncidents(filterStatus?: IncidentStatus | "ALL") {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIncidents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await incidentsRepository.getIncidents();
      setIncidents(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat daftar kasus bencana");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const filteredIncidents = incidents.filter((incident) => {
    if (!filterStatus || filterStatus === "ALL") return true;
    return incident.status === filterStatus;
  });

  return {
    incidents: filteredIncidents,
    allIncidents: incidents,
    isLoading,
    error,
    refresh: fetchIncidents,
  };
}

export function useIncidentDetail(id: string) {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await incidentsRepository.getIncidentById(id);
      if (!data) {
        setError("Kasus bencana tidak ditemukan");
      }
      setIncident(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail kasus bencana");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const updateStatus = async (status: IncidentStatus) => {
    const updated = await incidentsRepository.updateIncidentStatus(id, status);
    setIncident(updated);
    return updated;
  };

  return {
    incident,
    isLoading,
    error,
    refresh: fetchDetail,
    updateStatus,
  };
}
