"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FieldTask,
  FieldTaskStatus,
  CreateFieldTaskDTO,
  SubmitFieldTaskDTO,
  ReviewFieldTaskDTO,
} from "@/types/fieldOperations";
import { fieldOperationsRepository } from "../repositories/fieldOperationsRepository";

export function useFieldOperations(filter?: { incidentId?: string; actorId?: string; status?: FieldTaskStatus }) {
  const [tasks, setTasks] = useState<FieldTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const incidentId = filter?.incidentId;
  const actorId = filter?.actorId;
  const status = filter?.status;

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fieldOperationsRepository.getFieldTasks({ incidentId, actorId, status });
      setTasks(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat tugas lapangan");
    } finally {
      setIsLoading(false);
    }
  }, [incidentId, actorId, status]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createTask = useCallback(
    async (dto: CreateFieldTaskDTO) => {
      const created = await fieldOperationsRepository.createFieldTask(dto);
      await refresh();
      return created;
    },
    [refresh]
  );

  const acceptTask = useCallback(
    async (taskId: string) => {
      const accepted = await fieldOperationsRepository.acceptFieldTask({ taskId });
      await refresh();
      return accepted;
    },
    [refresh]
  );

  const submitReport = useCallback(
    async (dto: SubmitFieldTaskDTO) => {
      const submitted = await fieldOperationsRepository.submitFieldTaskReport(dto);
      await refresh();
      return submitted;
    },
    [refresh]
  );

  const reviewTask = useCallback(
    async (dto: ReviewFieldTaskDTO) => {
      const reviewed = await fieldOperationsRepository.reviewFieldTask(dto);
      await refresh();
      return reviewed;
    },
    [refresh]
  );

  return {
    tasks,
    isLoading,
    error,
    refresh,
    createTask,
    acceptTask,
    submitReport,
    reviewTask,
  };
}
