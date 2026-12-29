"use client";

import { useState, useEffect, useCallback } from "react";
import { analyticsRepository } from "../repositories";
import {
  OfficerAnalyticsReport,
  AnalyticsFilterDTO,
} from "@/types/analytics";
import { useAuth } from "@/hooks/useAuth";

export function useAnalytics(initialFilter?: AnalyticsFilterDTO) {
  const [filter, setFilterState] = useState<AnalyticsFilterDTO>(initialFilter || {
    dateRange: "30d",
    region: "ALL",
    disasterType: "ALL",
    status: "ALL",
  });
  const [data, setData] = useState<OfficerAnalyticsReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const scopeKey = user?.scopes?.map((s) => s.name).join(",") || "all";

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Find officer's active scope if restricted
      const officerScope = user?.scopes && user.scopes.length > 0 ? user.scopes[0] : undefined;
      const report = await analyticsRepository.getAnalyticsReport(filter, officerScope);
      setData(report);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat analitik operasional.");
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, scopeKey]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const setFilter = (updated: Partial<AnalyticsFilterDTO>) => {
    setFilterState((prev) => ({ ...prev, ...updated }));
  };

  return {
    data,
    isLoading,
    error,
    filter,
    setFilter,
    refresh: fetchAnalytics,
  };
}
