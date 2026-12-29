import {
  NotificationItem,
  CreateNotificationDTO,
  NotificationPreference,
  NotificationDeliveryLog,
  ExternalSourceSyncLog,
} from "@/types/notifications";

export interface INotificationsRepository {
  getNotifications(userId: string): Promise<NotificationItem[]>;
  createNotification(dto: CreateNotificationDTO): Promise<NotificationItem>;
  markAsRead(id: string, userId?: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
  archiveNotification(id: string, userId?: string): Promise<void>;
  getPreferences(userId: string): Promise<NotificationPreference>;
  savePreferences(pref: NotificationPreference): Promise<NotificationPreference>;
  getDeliveryLogs(): Promise<NotificationDeliveryLog[]>;
  getExternalSourceLogs(): Promise<ExternalSourceSyncLog[]>;
}
