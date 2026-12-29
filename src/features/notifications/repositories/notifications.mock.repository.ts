import { INotificationsRepository } from "./notifications.repository";
import {
  NotificationItem,
  CreateNotificationDTO,
  NotificationPreference,
  NotificationDeliveryLog,
  ExternalSourceSyncLog,
} from "@/types/notifications";
import { mockStore } from "@/lib/data/mockStore";

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("nusacare:notifications-changed"));
  }
}

export class NotificationsMockRepository implements INotificationsRepository {
  async getNotifications(userId: string): Promise<NotificationItem[]> {
    return mockStore.getNotifications(userId);
  }

  async createNotification(
    dto: CreateNotificationDTO
  ): Promise<NotificationItem> {
    const created = mockStore.createNotification(dto);
    notifyUpdate();
    return created;
  }

  async markAsRead(id: string, userId?: string): Promise<void> {
    mockStore.markNotificationAsRead(id, userId);
    notifyUpdate();
  }

  async markAllAsRead(userId: string): Promise<void> {
    mockStore.markAllNotificationsAsRead(userId);
    notifyUpdate();
  }

  async archiveNotification(id: string, userId?: string): Promise<void> {
    mockStore.archiveNotification(id, userId);
    notifyUpdate();
  }

  async getPreferences(userId: string): Promise<NotificationPreference> {
    return mockStore.getNotificationPreference(userId);
  }

  async savePreferences(
    pref: NotificationPreference
  ): Promise<NotificationPreference> {
    return mockStore.saveNotificationPreference(pref);
  }

  async getDeliveryLogs(): Promise<NotificationDeliveryLog[]> {
    return mockStore.getNotificationLogs();
  }

  async getExternalSourceLogs(): Promise<ExternalSourceSyncLog[]> {
    return mockStore.getExternalSourceLogs();
  }
}
