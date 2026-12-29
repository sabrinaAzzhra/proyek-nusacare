import { IAnalyticsRepository } from "./analytics.repository";
import { mockStore } from "@/lib/data/mockStore";
import {
  OfficerAnalyticsReport,
  AnalyticsFilterDTO,
} from "@/types/analytics";
import { Scope } from "@/types/role";

export class AnalyticsMockRepository implements IAnalyticsRepository {
  async getAnalyticsReport(
    filter?: AnalyticsFilterDTO,
    officerScope?: Scope
  ): Promise<OfficerAnalyticsReport> {
    return mockStore.getOperationalAnalytics(filter, officerScope);
  }

  async getOperationalAnalytics(
    filter?: AnalyticsFilterDTO,
    officerScope?: Scope
  ): Promise<OfficerAnalyticsReport> {
    return mockStore.getOperationalAnalytics(filter, officerScope);
  }
}
