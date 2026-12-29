"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ExternalSourceSyncLog,
  NotificationDeliveryLog,
  NotificationItem,
  NotificationPreference,
} from "@/types/notifications";
import { notificationsRepository } from "../repositories";

export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreference | null>(null);
  const [deliveryLogs, setDeliveryLogs] = useState<NotificationDeliveryLog[]>([]);
  const [externalSourceLogs, setExternalSourceLogs] = useState<ExternalSourceSyncLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [data, pref, dLogs, extLogs] = await Promise.all([
        notificationsRepository.getNotifications(userId),
        notificationsRepository.getPreferences(userId),
        notificationsRepository.getDeliveryLogs(),
        notificationsRepository.getExternalSourceLogs(),
      ]);
      setNotifications(data);
      setPreferences(pref);
      setDeliveryLogs(dLogs);
      setExternalSourceLogs(extLogs);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat daftar notifikasi"
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchNotifications();
    if (typeof window === "undefined") return;
    const handler = () => {
      void fetchNotifications();
    };
    window.addEventListener("nusacare:notifications-changed", handler);
    return () => window.removeEventListener("nusacare:notifications-changed", handler);
  }, [fetchNotifications]);

  const markAsRead = async (id: string) => {
    try {
      await notificationsRepository.markAsRead(id, userId);
      await fetchNotifications();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal menandai notifikasi"
      );
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsRepository.markAllAsRead(userId);
      await fetchNotifications();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal menandai semua notifikasi"
      );
    }
  };

  const archive = async (id: string) => {
    try {
      await notificationsRepository.archiveNotification(id, userId);
      await fetchNotifications();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal mengarsipkan notifikasi"
      );
    }
  };

  const savePreferences = async (nextPref: NotificationPreference) => {
    const saved = await notificationsRepository.savePreferences(nextPref);
    setPreferences(saved);
    return saved;
  };

  const unreadCount = notifications.filter(
    (n) => n.status === "UNREAD"
  ).length;

  return {
    notifications,
    preferences,
    deliveryLogs,
    externalSourceLogs,
    unreadCount,
    isLoading,
    error,
    refresh: fetchNotifications,
    markAsRead,
    markAllAsRead,
    archive,
    savePreferences,
  };
}
