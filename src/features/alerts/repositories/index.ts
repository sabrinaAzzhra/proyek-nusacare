import { IAlertsRepository } from "./alerts.repository";
import { AlertsMockRepository } from "./alerts.mock.repository";
import { AlertsApiRepository } from "./alerts.api.repository";

const useMock = process.env.NODE_ENV === "test";

export const alertsRepository: IAlertsRepository = useMock
  ? new AlertsMockRepository()
  : new AlertsApiRepository();

export const getAlertsRepository = (): IAlertsRepository => alertsRepository;

export * from "./alerts.repository";
export * from "./alerts.mock.repository";
export * from "./alerts.api.repository";
