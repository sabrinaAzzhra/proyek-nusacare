import { mockStore } from "@/lib/data/mockStore";
import {
  AdminUser,
  AdminOfficer,
  MasterDataItem,
  MasterDataCategory,
  AuditLogEntry,
  SystemSettings,
  SecurityPolicy,
  GlobalAnalytics,
} from "@/types/administration";

export interface IAdministrationRepository {
  // Users
  getUsers(): Promise<AdminUser[]>;
  getUserById(id: string): Promise<AdminUser | null>;
  setUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED", reason?: string): Promise<AdminUser>;
  deleteUser(userId: string): Promise<boolean>;
  deleteUserByEmail(email: string, reason?: string): Promise<boolean>;
  purgeExpiredPendingUsers(): Promise<number>;

  // Officers
  getOfficers(): Promise<AdminOfficer[]>;
  getOfficerById(id: string): Promise<AdminOfficer | null>;
  createOfficer(data: Omit<AdminOfficer, "joinedAt" | "updatedAt">): Promise<AdminOfficer>;
  updateOfficer(id: string, updates: Partial<AdminOfficer>): Promise<AdminOfficer>;
  setOfficerStatus(officerId: string, status: "ACTIVE" | "SUSPENDED"): Promise<AdminOfficer>;

  // Master Data
  getMasterData(category?: MasterDataCategory): Promise<MasterDataItem[]>;
  addMasterDataItem(item: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">): Promise<MasterDataItem>;
  updateMasterDataItem(id: string, updates: Partial<MasterDataItem>): Promise<MasterDataItem>;
  toggleMasterDataItemActive(id: string): Promise<MasterDataItem>;

  // Audit Logs
  getAuditLogs(): Promise<AuditLogEntry[]>;
  logAudit(entry: Omit<AuditLogEntry, "id" | "timestamp">): Promise<AuditLogEntry>;

  // Settings
  getSystemSettings(): Promise<SystemSettings>;
  updateSystemSettings(updates: Partial<SystemSettings>): Promise<SystemSettings>;

  // Security
  getSecurityPolicy(): Promise<SecurityPolicy>;
  updateSecurityPolicy(updates: Partial<SecurityPolicy>): Promise<SecurityPolicy>;
  unlockAccount(userId: string): Promise<void>;

  // Analytics
  getGlobalAnalytics(filter?: { timeRange?: "7d" | "30d" | "90d" | "all"; region?: string }): Promise<GlobalAnalytics>;
}

export class MockAdministrationRepository implements IAdministrationRepository {
  async getUsers(): Promise<AdminUser[]> {
    return mockStore.getAdminUsers();
  }

  async getUserById(id: string): Promise<AdminUser | null> {
    return mockStore.getAdminUserById(id);
  }

  async setUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED", reason?: string): Promise<AdminUser> {
    return mockStore.setAdminUserStatus(userId, status, reason);
  }

  async deleteUser(userId: string): Promise<boolean> {
    return mockStore.deleteAdminUser(userId);
  }

  async deleteUserByEmail(email: string, reason?: string): Promise<boolean> {
    return mockStore.deleteUserByEmail(email, reason);
  }

  async purgeExpiredPendingUsers(): Promise<number> {
    return mockStore.purgeExpiredPendingUsers();
  }

  async getOfficers(): Promise<AdminOfficer[]> {
    return mockStore.getAdminOfficers();
  }

  async getOfficerById(id: string): Promise<AdminOfficer | null> {
    return mockStore.getAdminOfficerById(id);
  }

  async createOfficer(data: Omit<AdminOfficer, "joinedAt" | "updatedAt">): Promise<AdminOfficer> {
    return mockStore.createAdminOfficer(data);
  }

  async updateOfficer(id: string, updates: Partial<AdminOfficer>): Promise<AdminOfficer> {
    return mockStore.updateAdminOfficer(id, updates);
  }

  async setOfficerStatus(officerId: string, status: "ACTIVE" | "SUSPENDED"): Promise<AdminOfficer> {
    return mockStore.setAdminOfficerStatus(officerId, status);
  }

  async getMasterData(category?: MasterDataCategory): Promise<MasterDataItem[]> {
    return mockStore.getMasterData(category);
  }

  async addMasterDataItem(item: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">): Promise<MasterDataItem> {
    return mockStore.addMasterDataItem(item);
  }

  async updateMasterDataItem(id: string, updates: Partial<MasterDataItem>): Promise<MasterDataItem> {
    return mockStore.updateMasterDataItem(id, updates);
  }

  async toggleMasterDataItemActive(id: string): Promise<MasterDataItem> {
    return mockStore.toggleMasterDataItemActive(id);
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    return mockStore.getAuditLogs();
  }

  async logAudit(entry: Omit<AuditLogEntry, "id" | "timestamp">): Promise<AuditLogEntry> {
    return mockStore.logAudit(entry);
  }

  async getSystemSettings(): Promise<SystemSettings> {
    return mockStore.getSystemSettings();
  }

  async updateSystemSettings(updates: Partial<SystemSettings>): Promise<SystemSettings> {
    return mockStore.updateSystemSettings(updates);
  }

  async getSecurityPolicy(): Promise<SecurityPolicy> {
    return mockStore.getSecurityPolicy();
  }

  async updateSecurityPolicy(updates: Partial<SecurityPolicy>): Promise<SecurityPolicy> {
    return mockStore.updateSecurityPolicy(updates);
  }

  async unlockAccount(userId: string): Promise<void> {
    mockStore.unlockAccount(userId);
  }

  async getGlobalAnalytics(filter?: { timeRange?: "7d" | "30d" | "90d" | "all"; region?: string }): Promise<GlobalAnalytics> {
    return mockStore.getGlobalAnalytics(filter);
  }
}

export const administrationRepository = new MockAdministrationRepository();
