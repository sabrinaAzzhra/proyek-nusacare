import { apiRequest } from "@/lib/api/client";
import {
  CreateNotificationDTO,
  ExternalSourceSyncLog,
  NotificationDeliveryLog,
  NotificationItem,
  NotificationPreference,
} from "@/types/notifications";
import { INotificationsRepository } from "./notifications.repository";

export class NotificationsApiRepository implements INotificationsRepository {
  async getNotifications(): Promise<NotificationItem[]> {
    try {
      const res = await apiRequest<{ items?: NotificationItem[] } | NotificationItem[]>(
        "/api/notifications"
      );
      if (Array.isArray(res)) return res;
      return Array.isArray(res?.items) ? res.items : [];
    } catch {
      return [];
    }
  }

  async createNotification(dto: CreateNotificationDTO): Promise<NotificationItem> {
    return apiRequest<NotificationItem>("/api/notifications", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async markAsRead(id: string): Promise<void> {
    await apiRequest(`/api/notifications/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "READ" }),
    });
  }

  async markAllAsRead(): Promise<void> {
    await apiRequest("/api/notifications/read-all", {
      method: "POST",
    });
  }

  async archiveNotification(id: string): Promise<void> {
    await apiRequest(`/api/notifications/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "ARCHIVED" }),
    });
  }

  async getPreferences(userId: string): Promise<NotificationPreference> {
    try {
      return await apiRequest<NotificationPreference>("/api/notifications/preferences");
    } catch {
      return {
        userId,
        inAppEnabled: true,
        emailEnabled: true,
        citizenReportEnabled: true,
        bmkgEnabled: true,
        bnpbBpbdEnabled: true,
        volunteerEnabled: true,
        systemEnabled: true,
      };
    }
  }

  async savePreferences(pref: NotificationPreference): Promise<NotificationPreference> {
    return apiRequest<NotificationPreference>("/api/notifications/preferences", {
      method: "PUT",
      body: JSON.stringify(pref),
    });
  }

  async getDeliveryLogs(): Promise<NotificationDeliveryLog[]> {
    try {
      const res = await apiRequest<{ deliveryLogs?: NotificationDeliveryLog[] }>(
        "/api/notifications/logs"
      );
      return Array.isArray(res?.deliveryLogs) ? res.deliveryLogs : [];
    } catch {
      return [];
    }
  }

  async getExternalSourceLogs(): Promise<ExternalSourceSyncLog[]> {
    try {
      const res = await apiRequest<{ externalSourceLogs?: ExternalSourceSyncLog[] }>(
        "/api/notifications/logs"
      );
      return Array.isArray(res?.externalSourceLogs) ? res.externalSourceLogs : [];
    } catch {
      return [];
    }
  }
}
