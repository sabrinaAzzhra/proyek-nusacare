import {
  OfficerAnalyticsReport,
  AnalyticsFilterDTO,
} from "@/types/analytics";
import { Scope } from "@/types/role";

export interface IAnalyticsRepository {
  getAnalyticsReport(
    filter?: AnalyticsFilterDTO,
    officerScope?: Scope
  ): Promise<OfficerAnalyticsReport>;

  getOperationalAnalytics(
    filter?: AnalyticsFilterDTO,
    officerScope?: Scope
  ): Promise<OfficerAnalyticsReport>;
}
