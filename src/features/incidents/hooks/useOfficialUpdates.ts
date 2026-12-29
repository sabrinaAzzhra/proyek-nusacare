"use client";

import { useState, useEffect, useCallback } from "react";
import {
  OfficialIncidentUpdate,
  CreateOfficialUpdateDTO,
  OfficialUpdateStatus,
} from "@/types/updates";
import { updatesRepository } from "../repositories";

export function useOfficialUpdates(filters?: {
  incidentId?: string;
  status?: OfficialUpdateStatus;
}) {
  const [updates, setUpdates] = useState<OfficialIncidentUpdate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterIncidentId = filters?.incidentId;
  const filterStatus = filters?.status;

  const fetchUpdates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await updatesRepository.getUpdates({
        incidentId: filterIncidentId,
        status: filterStatus,
      });
      setUpdates(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat update resmi.");
    } finally {
      setIsLoading(false);
    }
  }, [filterIncidentId, filterStatus]);

  useEffect(() => {
    fetchUpdates();
  }, [fetchUpdates]);

  const createUpdate = async (
    dto: CreateOfficialUpdateDTO,
    officer: { id: string; name: string; role?: string }
  ) => {
    const res = await updatesRepository.createUpdate(dto, officer);
    await fetchUpdates();
    return res;
  };

  const publishUpdate = async (
    id: string,
    officer: { id: string; name: string; role?: string }
  ) => {
    const res = await updatesRepository.publishUpdate(id, officer);
    await fetchUpdates();
    return res;
  };

  return {
    updates,
    isLoading,
    error,
    refresh: fetchUpdates,
    createUpdate,
    publishUpdate,
  };
}
