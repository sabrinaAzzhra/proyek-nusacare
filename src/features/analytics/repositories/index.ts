import { IAnalyticsRepository } from "./analytics.repository";
import { AnalyticsMockRepository } from "./analytics.mock.repository";

export * from "./analytics.repository";
export * from "./analytics.mock.repository";

export const analyticsRepository: IAnalyticsRepository = new AnalyticsMockRepository();
export function getAnalyticsRepository(): IAnalyticsRepository {
  return analyticsRepository;
}
