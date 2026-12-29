import { INotificationsRepository } from "./notifications.repository";
import { NotificationsMockRepository } from "./notifications.mock.repository";
import { NotificationsApiRepository } from "./notifications.api.repository";

const useMock = process.env.NODE_ENV === "test";

export const notificationsRepository: INotificationsRepository = useMock
  ? new NotificationsMockRepository()
  : new NotificationsApiRepository();

export const getNotificationRepository = (): INotificationsRepository => notificationsRepository;

export * from "./notifications.repository";
export * from "./notifications.mock.repository";
export * from "./notifications.api.repository";
