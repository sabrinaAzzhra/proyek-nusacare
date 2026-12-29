import { IReportsRepository } from "./reports.repository";
import { ReportsMockRepository } from "./reports.mock.repository";
import { ReportsApiRepository } from "./reports.api.repository";

export const reportsRepository: IReportsRepository =
  process.env.NODE_ENV === "test"
    ? new ReportsMockRepository()
    : new ReportsApiRepository();

export function getReportsRepository(): IReportsRepository {
  return reportsRepository;
}

export * from "./reports.repository";
export * from "./reports.mock.repository";
export * from "./reports.api.repository";
