"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AdminUser,
  AdminOfficer,
  MasterDataItem,
  AuditLogEntry,
  SystemSettings,
  SecurityPolicy,
  GlobalAnalytics,
} from "@/types/administration";
import { administrationRepository } from "../repositories/administrationRepository";

export function useAdministration() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [officers, setOfficers] = useState<AdminOfficer[]>([]);
  const [masterData, setMasterData] = useState<MasterDataItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [securityPolicy, setSecurityPolicy] = useState<SecurityPolicy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [u, o, md, al, st, sp] = await Promise.all([
        administrationRepository.getUsers(),
        administrationRepository.getOfficers(),
        administrationRepository.getMasterData(),
        administrationRepository.getAuditLogs(),
        administrationRepository.getSystemSettings(),
        administrationRepository.getSecurityPolicy(),
      ]);
      setUsers(u);
      setOfficers(o);
      setMasterData(md);
      setAuditLogs(al);
      setSettings(st);
      setSecurityPolicy(sp);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data administrasi");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setUserStatus = useCallback(
    async (userId: string, status: "ACTIVE" | "SUSPENDED", reason?: string) => {
      const updated = await administrationRepository.setUserStatus(userId, status, reason);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const deleteUser = useCallback(
    async (userId: string) => {
      const res = await administrationRepository.deleteUser(userId);
      await refresh();
      return res;
    },
    [refresh]
  );

  const purgeExpiredUsers = useCallback(
    async () => {
      const count = await administrationRepository.purgeExpiredPendingUsers();
      await refresh();
      return count;
    },
    [refresh]
  );

  const createOfficer = useCallback(
    async (data: Omit<AdminOfficer, "joinedAt" | "updatedAt">) => {
      const created = await administrationRepository.createOfficer(data);
      await refresh();
      return created;
    },
    [refresh]
  );

  const updateOfficer = useCallback(
    async (id: string, updates: Partial<AdminOfficer>) => {
      const updated = await administrationRepository.updateOfficer(id, updates);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const setOfficerStatus = useCallback(
    async (officerId: string, status: "ACTIVE" | "SUSPENDED") => {
      const updated = await administrationRepository.setOfficerStatus(officerId, status);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const addMasterDataItem = useCallback(
    async (item: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">) => {
      const added = await administrationRepository.addMasterDataItem(item);
      await refresh();
      return added;
    },
    [refresh]
  );

  const updateMasterDataItem = useCallback(
    async (id: string, updates: Partial<MasterDataItem>) => {
      const updated = await administrationRepository.updateMasterDataItem(id, updates);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const toggleMasterDataItemActive = useCallback(
    async (id: string) => {
      const toggled = await administrationRepository.toggleMasterDataItemActive(id);
      await refresh();
      return toggled;
    },
    [refresh]
  );

  const updateSettings = useCallback(
    async (updates: Partial<SystemSettings>) => {
      const updated = await administrationRepository.updateSystemSettings(updates);
      setSettings(updated);
      return updated;
    },
    []
  );

  const updateSecurity = useCallback(
    async (updates: Partial<SecurityPolicy>) => {
      const updated = await administrationRepository.updateSecurityPolicy(updates);
      setSecurityPolicy(updated);
      return updated;
    },
    []
  );

  const unlockAccount = useCallback(
    async (userId: string) => {
      await administrationRepository.unlockAccount(userId);
      await refresh();
    },
    [refresh]
  );

  const getAnalytics = useCallback(
    async (filter?: { timeRange?: "7d" | "30d" | "90d" | "all"; region?: string }): Promise<GlobalAnalytics> => {
      return administrationRepository.getGlobalAnalytics(filter);
    },
    []
  );

  const logAudit = useCallback(
    async (entry: Omit<AuditLogEntry, "id" | "timestamp">) => {
      const logged = await administrationRepository.logAudit(entry);
      await refresh();
      return logged;
    },
    [refresh]
  );

  return {
    users,
    officers,
    masterData,
    auditLogs,
    settings,
    securityPolicy,
    isLoading,
    error,
    refresh,
    setUserStatus,
    deleteUser,
    purgeExpiredUsers,
    createOfficer,
    updateOfficer,
    setOfficerStatus,
    addMasterDataItem,
    updateMasterDataItem,
    toggleMasterDataItemActive,
    updateSettings,
    updateSecurity,
    unlockAccount,
    getAnalytics,
    logAudit,
  };
}
