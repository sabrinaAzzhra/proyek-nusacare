"use client";

import { useState, useEffect, useCallback } from "react";
import { GlobalAnalytics } from "@/types/administration";
import { administrationRepository } from "@/features/administration/repositories/administrationRepository";

export function useGlobalAnalytics(initialFilter?: { timeRange?: "7d" | "30d" | "90d" | "all"; region?: string }) {
  const [filter, setFilter] = useState({
    timeRange: initialFilter?.timeRange || "30d",
    region: initialFilter?.region || "all",
  });
  const [data, setData] = useState<GlobalAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await administrationRepository.getGlobalAnalytics({
        timeRange: filter.timeRange as "7d" | "30d" | "90d" | "all",
        region: filter.region,
      });
      setData(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat analitik platform global");
    } finally {
      setIsLoading(false);
    }
  }, [filter.timeRange, filter.region]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateFilter = useCallback((newFilter: Partial<typeof filter>) => {
    setFilter((prev) => ({ ...prev, ...newFilter }));
  }, []);

  return {
    filter,
    setFilter: updateFilter,
    data,
    isLoading,
    error,
    refresh: fetchData,
  };
}
